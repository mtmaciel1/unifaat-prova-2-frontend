import EnrollmentModel from '../Models/EnrollmentModel.js'
import HttpError from '../../utils/HttpError.js'
import { all, translateError } from '../../utils/records.js'
import { positiveInteger } from '../../utils/validation.js'

export const isUserEnrolled = (userId, courseId) => EnrollmentModel.has(
    positiveInteger(userId), positiveInteger(courseId),
).then(({ rowCount }) => rowCount > 0)

export default {
    list: (userId) => EnrollmentModel.list(userId).then(all),
    add: (userId, body) => {
        const { courseIds } = body ?? {}
        if (!Array.isArray(courseIds) || courseIds.length > 1000) {
            throw new HttpError(400, 'Informe um array de até 1000 identificadores de curso.')
        }
        const ids = [...new Set(courseIds.map((id) => positiveInteger(id)))]
        return EnrollmentModel.add(userId, ids).catch(translateError('23503', 404, 'Usuário ou curso não encontrado.'))
    },
    remove: (userId, courseId) => EnrollmentModel.remove(userId, positiveInteger(courseId)),
    isUserEnrolled,
}
