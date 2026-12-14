import { transaction } from '../../utils/database.js'
import EnrollmentModel from '../Models/EnrollmentModel.js'
import UserService from './UserService.js'
import MessageService from './MessageService.js'

const courses = [
    { name: 'Arquitetura Web', professor: 'Helena Martins' },
    { name: 'Banco de Dados', professor: 'Pedro Lima' },
    { name: 'Interfaces Web', professor: 'Laura Costa' },
    { name: 'Programação Backend', professor: 'Rafael Souza' },
]

const users = [
    { name: 'Ana de Teste', email: 'teste@teste.com', district: 'Centro', city: 'Atibaia' },
    { name: 'Bruno de Teste', email: 'teste2@teste.com', district: 'Jardim', city: 'Bragança Paulista' },
]

const seed = () => transaction(async (db) => {
    await db.query('SELECT pg_advisory_xact_lock(21027)')
    const courseIds = []
    const userIds = []
    for (const { name, professor } of courses) {
        const { rows: [existing] } = await db.query('SELECT id FROM courses WHERE name = $1 ORDER BY id LIMIT 1', [name])
        const { id } = existing ?? (await db.query('INSERT INTO courses (name, professor) VALUES ($1, $2) RETURNING id', [name, professor])).rows[0]
        courseIds.push(id)
    }
    for (const { name, email, district, city } of users) {
        const { rows: [existing] } = await db.query('SELECT id FROM users WHERE email = $1', [email])
        const { id } = existing ?? await UserService.create({ name, email, password: '123456' }, db)
        await db.query(`INSERT INTO addresses (user_id, name, district, city)
            SELECT $1, 'Avenida Universitária, 100', $2, $3
            WHERE NOT EXISTS (SELECT 1 FROM addresses WHERE user_id = $1 AND name = 'Avenida Universitária, 100')`, [id, district, city])
        await EnrollmentModel.add(id, courseIds.slice(0, 2), db)
        userIds.push(id)
    }
    const { rows: [{ total }] } = await db.query('SELECT count(*)::int AS total FROM messages')
    if (total > 0) return
    for (const courseId of courseIds.slice(0, 2)) {
        await MessageService.save({ courseId, userId: userIds[0], text: 'Bem-vindos à sala! Mensagem criada pelo seed.' }, db)
    }
})

export default { seed }