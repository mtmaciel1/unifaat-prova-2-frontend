import { pool } from '../../utils/database.js'
import { listPage } from '../../utils/listPage.js'

const publicFields = 'id, name, email, photo'

export default {
    list: (query) => listPage('users', publicFields, query),
    get: (id, db = pool) => db.query(`SELECT ${publicFields} FROM users WHERE id = $1`, [id]),
    findCredentials: (email) => pool.query('SELECT id, password FROM users WHERE email = $1', [email]),
    create: ({ name, email, password }, db = pool) => db.query(
        `INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING ${publicFields}`,
        [name, email, password],
    ),
    update: (id, { name, email, password }) => pool.query(
        `UPDATE users SET name = COALESCE($2, name), email = COALESCE($3, email),
         password = COALESCE($4, password) WHERE id = $1 RETURNING ${publicFields}`, [id, name, email, password],
    ),
    lock: (id, db) => db.query('SELECT id, photo FROM users WHERE id = $1 FOR UPDATE', [id]),
    setPhoto: (id, photo, db) => db.query('UPDATE users SET photo = $2 WHERE id = $1', [id, photo]),
    remove: (id) => pool.query('DELETE FROM users WHERE id = $1 RETURNING id, photo', [id]),
}
