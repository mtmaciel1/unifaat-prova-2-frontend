import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { chromium } from 'playwright'

const origin = new URL(process.env.PART1_BASE_URL ?? 'http://localhost:8080')
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname), 'Use um ambiente descartável local')

const password = '123456'
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jDKsAAAAASUVORK5CYII=', 'base64')

test('V1 a V7 no navegador, com a API real via Nginx', { timeout: 90000 }, async (t) => {
    const browser = await chromium.launch({ channel: process.env.PART1_BROWSER_CHANNEL || undefined })
    const context = await browser.newContext({ baseURL: origin.origin })
    const fixtureContext = await browser.newContext({ baseURL: origin.origin })
    const page = await context.newPage()
    const email = `navegador-${randomUUID()}@example.test`
    const fixtures = []
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))

    const removeAccount = async ({ email, id }) => {
        const login = await fixtureContext.request.post('/api/login', { form: { email, password } })
        assert.equal(login.status(), 204)
        const result = await fixtureContext.request.delete(`/api/users/${id}`)
        assert.equal(result.status(), 204)
    }

    t.after(async () => {
        try {
            for (const fixture of fixtures) await removeAccount(fixture)
        } finally {
            await browser.close()
        }
        assert.deepEqual(errors, [], 'O navegador registrou erros JavaScript')
    })

    await t.test('V1: redirecionamento, erro de login e cadastro com cookie', async () => {
        await page.goto('/profile.html')
        await page.waitForURL('**/login.html?session=expired')
        await page.getByLabel('E-mail').fill('teste@teste.com')
        await page.getByLabel('Senha').fill('erro123')
        await page.getByRole('button', { name: 'Entrar' }).click()
        await page.getByRole('alert').getByText('E-mail ou senha incorretos.').waitFor()
        await page.getByRole('link', { name: 'Criar conta' }).click()
        await page.getByLabel('Nome completo').fill('Pessoa Navegador')
        await page.getByLabel('E-mail').fill(email)
        await page.getByLabel('Senha').fill(password)
        await page.getByRole('button', { name: 'Criar conta' }).click()
        await page.waitForURL('**/users.html')
        const me = await context.request.get('/api/me')
        assert.equal(me.status(), 200)
        const { id } = await me.json()
        fixtures.push({ id, email })

        const cookie = (await context.cookies()).find(({ name }) => name === 'auth_token')
        assert.ok(cookie?.httpOnly)
        assert.equal(cookie.sameSite, 'Strict')
        assert.equal(cookie.path, '/')
        assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0])
    })

    await t.test('V2: paginação no diretório', async () => {
        await Promise.all(Array.from({ length: 10 }, async (_, index) => {
            const email = `pagina-${randomUUID()}@example.test`
            const response = await fixtureContext.request.post('/api/users', { data: { name: `Página ${index + 1}`, email, password } })
            assert.equal(response.status(), 201)
            const { id } = await response.json()
            fixtures.push({ id, email })
        }))
        await page.reload()
        const next = page.getByRole('button', { name: 'Próxima' })
        const previous = page.getByRole('button', { name: 'Anterior' })
        await page.getByText('Página 1 ·', { exact: false }).waitFor()
        assert.equal(await previous.isEnabled(), false)
        await next.click()
        await page.getByText('Página 2 ·', { exact: false }).waitFor()
        await previous.click()
        await page.getByText('Página 1 ·', { exact: false }).waitFor()
    })

    await t.test('V3: foco e persistência do perfil', async () => {
        await page.getByRole('link', { name: 'Meu perfil' }).click()
        const name = page.getByLabel('Nome completo')
        await name.waitFor()
        assert.equal(await page.locator(':focus').getAttribute('name'), 'name')
        await name.fill('Pessoa Navegador Editada')
        await page.getByRole('button', { name: 'Salvar alterações' }).click()
        await page.getByText('Perfil atualizado.', { exact: true }).waitFor()
        await page.reload()
        assert.equal(await name.inputValue(), 'Pessoa Navegador Editada')
    })

    await t.test('V4: extensão, preview local, upload e imagem servida', async () => {
        await page.getByRole('link', { name: 'Minha foto' }).click()
        const input = page.getByLabel('Arquivo de imagem')
        await input.setInputFiles({ name: 'foto.txt', mimeType: 'text/plain', buffer: Buffer.from('inválida') })
        await page.getByRole('alert').getByText('Escolha um arquivo', { exact: false }).waitFor()
        await input.setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: png })
        await page.getByRole('img', { name: 'Prévia da foto selecionada' }).waitFor()
        await page.getByRole('button', { name: 'Enviar foto' }).click()
        await page.getByText('Foto atualizada.', { exact: true }).waitFor()
        await page.reload()
        const photo = page.getByRole('img', { name: 'Minha foto de perfil' })
        await photo.waitFor()
        assert.match(await photo.getAttribute('src'), /^blob:/)
        assert.ok(await photo.evaluate((image) => image.decode().then(() => image.naturalWidth > 0)))
    })

    await t.test('V5: criar, editar e excluir endereço', async () => {
        await page.getByRole('link', { name: 'Endereços' }).click()
        const address = `Rua ${randomUUID().slice(0, 8)}`
        await page.getByLabel('Rua e número').fill(address)
        await page.getByLabel('Bairro').fill('Centro')
        await page.getByLabel('Cidade').fill('Atibaia')
        await page.getByRole('button', { name: 'Salvar', exact: true }).click()
        const row = page.getByRole('row').filter({ hasText: address })
        await row.getByRole('button', { name: 'Editar' }).click()
        await page.getByLabel('Cidade').fill('Bragança Paulista')
        await page.getByRole('button', { name: 'Salvar', exact: true }).click()
        await row.getByText('Bragança Paulista').waitFor()
        await row.getByRole('button', { name: 'Excluir' }).click()
        await page.getByRole('button', { name: 'Confirmar exclusão' }).click()
        await row.waitFor({ state: 'hidden' })
    })

    const course = `Curso ${randomUUID().slice(0, 8)}`
    await t.test('V6: cadastrar, consultar e editar curso', async () => {
        await page.getByRole('link', { name: 'Cursos' }).click()
        await page.getByLabel('Nome do curso').fill(course)
        await page.getByLabel('Docente').fill('Pessoa Docente')
        await page.getByRole('button', { name: 'Salvar', exact: true }).click()
        const row = page.getByRole('row').filter({ hasText: course })
        await row.getByRole('button', { name: 'Editar' }).click()
        await page.getByLabel('Docente').fill('Pessoa Docente Editada')
        await page.getByRole('button', { name: 'Salvar', exact: true }).click()
        await row.getByText('Pessoa Docente Editada').waitFor()
    })

    await t.test('V7: associar e desassociar matrícula; excluir curso e sair', async () => {
        await page.getByRole('link', { name: 'Matrículas' }).click()
        const selection = page.getByRole('checkbox', { name: new RegExp(course) })
        const save = page.getByRole('button', { name: 'Salvar matrículas' })
        await selection.check()
        await save.click()
        await page.getByText('Matrículas atualizadas.').waitFor()
        await page.reload()
        assert.ok(await selection.isChecked())
        await selection.uncheck()
        await save.click()
        await page.getByText('Matrículas atualizadas.').waitFor()
        await page.reload()
        assert.equal(await selection.isChecked(), false)

        await page.getByRole('link', { name: 'Cursos' }).click()
        const row = page.getByRole('row').filter({ hasText: course })
        await row.getByRole('button', { name: 'Excluir' }).click()
        await page.getByRole('button', { name: 'Confirmar exclusão' }).click()
        await row.waitFor({ state: 'hidden' })
        await page.getByRole('button', { name: 'Sair' }).click()
        await page.waitForURL('**/login.html?session=closed')
        assert.ok(!(await context.cookies()).some(({ name }) => name === 'auth_token'))
    })
})
