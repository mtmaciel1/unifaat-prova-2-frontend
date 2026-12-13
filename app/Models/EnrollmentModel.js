import { pool } from '../../utils/database.js'

export default {
    list: (userId, db = pool) => db.query(
        `SELECT e.user_id, e.course_id, c.name, c.professor FROM enrollments e
         JOIN courses c ON c.id = e.course_id WHERE e.user_id = $1 ORDER BY e.course_id`, [userId],
    ),
    add: (userId, courseIds, db = pool) => db.query(
        `INSERT INTO enrollments (user_id, course_id) SELECT $1, id FROM unnest($2::int[]) AS ids(id)
         ORDER BY id ON CONFLICT (user_id, course_id) DO NOTHING`, [userId, courseIds],
    ),
    remove: (userId, courseId) => pool.query('DELETE FROM enrollments WHERE user_id = $1 AND course_id = $2', [userId, courseId]),
    has: (userId, courseId) => pool.query(
        'SELECT 1 FROM enrollments WHERE user_id = $1 AND course_id = $2', [userId, courseId],
    ),
}
