import { pool } from '../../utils/database.js'

const fields = `m.id, m.course_id AS "courseId", m.user_id AS "userId", u.name AS "userName",
    m.text, m.created_at AS "createdAt"`

export default {
    create: ({ courseId, userId, text, createdAt }, db = pool) => db.query(
        `INSERT INTO messages (course_id, user_id, text, created_at) VALUES ($1, $2, $3, $4)
         RETURNING id, course_id AS "courseId", user_id AS "userId", text, created_at AS "createdAt"`,
        [courseId, userId, text, createdAt],
    ),
    lastByRoom: (courseId, limit) => pool.query(
        `SELECT ${fields} FROM messages m JOIN users u ON u.id = m.user_id
         WHERE m.course_id = $1 ORDER BY m.created_at DESC, m.id DESC LIMIT $2`, [courseId, limit],
    ),
}