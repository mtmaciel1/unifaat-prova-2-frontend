import { pool } from '../../utils/database.js'

const fields = 'id, user_id, name, district, city'

export default {
    list: (userId) => pool.query(`SELECT ${fields} FROM addresses WHERE user_id = $1 ORDER BY id`, [userId]),
    get: (userId, id) => pool.query(`SELECT ${fields} FROM addresses WHERE user_id = $1 AND id = $2`, [userId, id]),
    create: (userId, { name, district, city }) => pool.query(
        `INSERT INTO addresses (user_id, name, district, city) VALUES ($1, $2, $3, $4) RETURNING ${fields}`,
        [userId, name, district, city],
    ),
    update: (userId, id, { name, district, city }) => pool.query(
        `UPDATE addresses SET name = COALESCE($3, name), district = COALESCE($4, district),
         city = COALESCE($5, city) WHERE user_id = $1 AND id = $2 RETURNING ${fields}`,
        [userId, id, name, district, city],
    ),
    remove: (userId, id) => pool.query('DELETE FROM addresses WHERE user_id = $1 AND id = $2 RETURNING id', [userId, id]),
}
