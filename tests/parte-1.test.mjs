import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'

const origin = new URL(process.env.PART1_BASE_URL ?? 'http://localhost:8080')
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname), 'Use um ambiente descartável local')

const password = '123456'
const uniqueName = `Teste ${randomUUID()}`

const send = (path, { method = 'GET', body, cookie } = {}) => {
    const headers = new Headers()
    if (cookie) headers.set('Cookie', cookie)
    if (!body || body instanceof URLSearchParams || body instanceof FormData) {
        return fetch(new URL(path, origin), { method, headers, body, signal: AbortSignal.timeout(5000) })
    }
    headers.set('Content-Type', 'application/json')
    return fetch(new URL(path, origin), {
        method,
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(5000),
    })
}

const api = (path, options) => send(`/api${path}`, options)

const assertNoPassword = (value) => {
    if (!value || typeof value !== 'object') return
    for (const [key, nested] of Object.entries(value)) {
        assert.doesNotMatch(key, /^password(?:_?hash)?$/i)
        assertNoPassword(nested)
    }
}

const readJson = async (response) => {
    const body = await response.text()
    assert.ok(response.ok, `HTTP ${response.status} em ${new URL(response.url).pathname}`)
    assert.match(response.headers.get('content-type') ?? '', /application\/json/)
    const data = JSON.parse(body)
    assertNoPassword(data)
    return data
}

const login = async (email) => {
    const response = await api('/login', {
        method: 'POST',
        body: new URLSearchParams({ email, password }),
    })
    assert.ok(response.ok, `Login de teste retornou HTTP ${response.status}`)

    const header = response.headers.getSetCookie().find((cookie) => cookie.startsWith('auth_token='))
    assert.ok(header, 'Login precisa emitir auth_token')
    assert.match(header, /;\s*Path=\/(?:;|$)/i)
    assert.match(header, /;\s*SameSite=Strict(?:;|$)/i)
    assert.match(header, /;\s*HttpOnly(?:;|$)/i)
    const maxAge = Number(header.match(/;\s*Max-Age=(\d+)/i)?.[1])
    const cookie = header.split(';', 1)[0]
    const payload = cookie.split('.')[1]
    assert.ok(payload, 'O cookie precisa conter um JWT')
    const { exp, iat } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    assert.ok(maxAge > 0)
    assert.equal(maxAge, exp - iat)
    return cookie
}

const assertStatus = (response, statuses) => {
    const path = new URL(response.url).pathname
    assert.ok(statuses.includes(response.status), `HTTP ${response.status} em ${path}; esperado ${statuses.join(' ou ')}`)
}

test('autenticação e métricas no Nginx', async () => {
    const responses = await Promise.all([
        api('/me'),
        api('/me', { cookie: 'auth_token=invalido' }),
        api('/users'),
        api('/courses'),
        api('/login', { method: 'POST', body: new URLSearchParams({ email: 'teste@teste.com', password: 'incorreta' }) }),
    ])
    responses.forEach((response) => assertStatus(response, [401]))
    assert.equal((await responses[0].json()).error, 'Token ausente.')
    assert.equal((await responses[1].json()).error, 'Token inválido.')
    assert.match(responses[1].headers.get('set-cookie'), /Max-Age=0/)

    const cookie = await login('teste@teste.com')
    const metrics = await Promise.all([send('/metrics', { cookie }), api('/metrics', { cookie })])
    metrics.forEach((response) => assertStatus(response, [403, 404]))
    const profile = await readJson(await api('/me', { cookie }))
    assert.equal(profile.email, 'teste@teste.com')
    const logout = await api('/logout', { method: 'POST', cookie })
    assertStatus(logout, [200, 204])
    const cleared = logout.headers.getSetCookie().find((header) => header.startsWith('auth_token='))
    assert.match(cleared ?? '', /;\s*Max-Age=0(?:;|$)/i)
    assert.match(cleared ?? '', /;\s*Path=\/(?:;|$)/i)
})

test('listagens paginam e permitem identificar a última página', async () => {
    const cookie = await login('teste@teste.com')
    await Promise.all(['/users', '/courses'].map(async (route) => {
        const first = await readJson(await api(`${route}?page=1&limit=1`, { cookie }))
        assert.equal(first.page, 1)
        assert.equal(first.limit, 1)
        assert.ok(Number.isInteger(first.total) && first.total > 0)
        assert.equal(first.data.length, 1)
        assert.equal(first.next, first.total > 1 ? 2 : null)

        const last = await readJson(await api(`${route}?page=${first.total}&limit=1`, { cookie }))
        assert.equal(last.page, first.total)
        assert.equal(last.next, null)
        assert.equal(last.data.length, 1)
        if (first.total > 1) assert.notEqual(first.data[0].id, last.data[0].id)
    }))
})

test('seed disponibiliza os mesmos cursos para as duas contas', async () => {
    const emails = ['teste@teste.com', 'teste2@teste.com']
    const memberships = await Promise.all(emails.map(async (email) => {
        const cookie = await login(email)
        const data = await readJson(await api('/me/enrollments', { cookie }))
        return data.map(({ courseId, course_id, id }) => courseId ?? course_id ?? id).sort((a, b) => a - b)
    }))
    assert.ok(memberships[0].length > 0)
    assert.deepEqual(memberships[0], memberships[1])
})

test('cadastro, perfil contextual, endereços, cursos, matrícula e foto', async (context) => {
    const email = `prova2-${randomUUID()}@example.test`
    const created = await readJson(await api('/users', {
        method: 'POST',
        body: { name: uniqueName, email, password },
    }))
    assert.ok(Number.isInteger(created.id))
    const id = created.id
    const [cookie, otherCookie] = await Promise.all([login(email), login('teste2@teste.com')])
    const cleanup = []
    context.after(async () => {
        try {
            for (const action of cleanup.reverse()) await action()
        } finally {
            assertStatus(await api(`/users/${id}`, { method: 'DELETE', cookie }), [200, 204])
        }
    })

    await context.test('usuário só edita seu perfil, mesmo enviando outro id', async () => {
        const other = await readJson(await api('/me', { cookie: otherCookie }))
        const name = `${uniqueName} editado`
        const mutation = await api('/me', { method: 'PUT', cookie, body: { id: other.id, name } })
        assertStatus(mutation, [200, 204, 400, 422])
        if (!mutation.ok) assertStatus(await api('/me', { method: 'PUT', cookie, body: { name } }), [200, 204])
        const [current, unchanged, direct] = await Promise.all([
            readJson(await api('/me', { cookie })),
            readJson(await api('/me', { cookie: otherCookie })),
            readJson(await api(`/users/${id}`, { cookie })),
        ])
        assert.equal(current.id, id)
        assert.equal(current.name, name)
        assert.equal(direct.name, name)
        assert.equal(unchanged.name, other.name)
        assertStatus(await api(`/users/${id}`, { cookie: otherCookie }), [403, 404])
        assertStatus(await api(`/users/${id}`, { method: 'PUT', cookie: otherCookie, body: { name: 'Outro nome' } }), [403, 404])
        const generalUpdate = await readJson(await api(`/users/${id}`, { method: 'PUT', cookie, body: { name: uniqueName } }))
        assert.equal(generalUpdate.name, uniqueName)
    })

    await context.test('endereço fica no escopo do dono', async () => {
        const body = { name: 'Rua de teste', district: 'Centro', city: 'Atibaia' }
        const address = await readJson(await api('/me/addresses', { method: 'POST', cookie, body }))
        assert.ok(Number.isInteger(address.id))
        const route = `/me/addresses/${address.id}`
        cleanup.push(async () => assertStatus(await api(route, { method: 'DELETE', cookie }), [200, 204, 404]))
        assertStatus(await api(route, { method: 'PUT', cookie: otherCookie, body }), [403, 404])
        assertStatus(await api(route, { method: 'DELETE', cookie: otherCookie }), [403, 404])
        assertStatus(await api(route, { method: 'PUT', cookie, body: { ...body, city: 'Bragança Paulista' } }), [200, 204])
        const [own, foreign] = await Promise.all([
            readJson(await api('/me/addresses', { cookie })),
            readJson(await api('/me/addresses', { cookie: otherCookie })),
        ])
        assert.equal(own.find(({ id }) => id === address.id)?.city, 'Bragança Paulista')
        assert.ok(foreign.every(({ id }) => id !== address.id))
        const genericRoute = `/addresses/${address.id}`
        assertStatus(await api(genericRoute, { cookie: otherCookie }), [403, 404])
        const direct = await readJson(await api(genericRoute, { cookie }))
        assert.equal(direct.id, address.id)
        assertStatus(await api(route, { method: 'DELETE', cookie }), [200, 204])
        cleanup.pop()
        const remaining = await readJson(await api('/me/addresses', { cookie }))
        assert.ok(remaining.every(({ id }) => id !== address.id))
    })

    await context.test('curso e matrícula podem ser criados e removidos', async () => {
        const body = { name: uniqueName, professor: 'Professor de teste' }
        const course = await readJson(await api('/courses', { method: 'POST', cookie, body }))
        assert.ok(Number.isInteger(course.id))
        const courseRoute = `/courses/${course.id}`
        const enrollmentRoute = `/me/enrollments/${course.id}`
        cleanup.push(async () => assertStatus(await api(courseRoute, { method: 'DELETE', cookie }), [200, 204, 404]))
        const change = { ...body, name: `${uniqueName} editado` }
        assertStatus(await api(courseRoute, { method: 'PUT', cookie, body: change }), [200, 204])
        const updated = await readJson(await api(courseRoute, { cookie }))
        assert.equal(updated.name, change.name)
        assertStatus(await api('/me/enrollments', { method: 'POST', cookie, body: { courseIds: [course.id] } }), [200, 201, 204])
        cleanup.push(async () => assertStatus(await api(enrollmentRoute, { method: 'DELETE', cookie }), [200, 204, 404]))
        const isMatchingCourse = ({ id, courseId, course_id }) => (courseId ?? course_id ?? id) === course.id
        const list = await readJson(await api('/me/enrollments', { cookie }))
        assert.ok(list.some(isMatchingCourse))
        assertStatus(await api(enrollmentRoute, { method: 'DELETE', cookie }), [200, 204])
        cleanup.pop()
        const remaining = await readJson(await api('/me/enrollments', { cookie }))
        assert.ok(!remaining.some(isMatchingCourse))
        assertStatus(await api(courseRoute, { method: 'DELETE', cookie }), [200, 204])
        cleanup.pop()
        assertStatus(await api(courseRoute, { cookie }), [404])
    })

    await context.test('upload rejeita extensão inválida e devolve a imagem pelo endpoint', async () => {
        const invalid = new FormData()
        invalid.append('photo', new Blob(['arquivo inválido']), 'foto.txt')
        assertStatus(await api('/me/photo', { method: 'POST', cookie, body: invalid }), [400, 415, 422])

        const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jDKsAAAAASUVORK5CYII=', 'base64')
        const valid = new FormData()
        valid.append('photo', new Blob([png], { type: 'image/png' }), 'foto.png')
        assertStatus(await api('/me/photo', { method: 'POST', cookie, body: valid }), [200, 201, 204])
        const image = await api('/me/photo', { cookie })
        assertStatus(image, [200])
        assert.match(image.headers.get('content-type') ?? '', /^image\/png(?:;|$)/i)
        assert.deepEqual(Buffer.from(await image.arrayBuffer()), png)
    })
})
