import { pool } from './database.js'
import { pagination } from './validation.js'

// As origens e colunas vêm exclusivamente dos Models.
export const listPage = async (table, columns, query) => {
    const { page, limit, offset } = pagination(query)
    const { rows: [{ total, data }] } = await pool.query(`
        SELECT (SELECT count(*)::int FROM ${table}) AS total,
            COALESCE((SELECT json_agg(items ORDER BY items.id) FROM (
                SELECT ${columns} FROM ${table} ORDER BY id LIMIT $1 OFFSET $2
            ) items), '[]'::json) AS data
    `, [limit, offset])
    return { page, limit, total, next: offset + limit < total ? page + 1 : null, data }
}
