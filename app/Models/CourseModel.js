import { pool } from '../../utils/database.js'
import { listPage } from '../../utils/listPage.js'

const fields = 'id, name, professor'

export default {
    list: (query) => listPage('courses', fields, query),
    get: (id) => pool.query(`SELECT ${fields} FROM courses WHERE id = $1`, [id]),
    create: ({ name, professor }) => pool.query(
        `INSERT INTO courses (name, professor) VALUES ($1, $2) RETURNING ${fields}`, [name, professor],
    ),
    update: (id, { name, professor }) => pool.query(
        `UPDATE courses SET name = COALESCE($2, name), professor = COALESCE($3, professor)
         WHERE id = $1 RETURNING ${fields}`, [id, name, professor],
    ),
    remove: (id) => pool.query('DELETE FROM courses WHERE id = $1 RETURNING id', [id]),
}
