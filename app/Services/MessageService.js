import MessageModel from '../Models/MessageModel.js'
import HttpError from '../../utils/HttpError.js'
import { all, one } from '../../utils/records.js'
import { positiveInteger } from '../../utils/validation.js'

const getMessage = one('Mensagem não gravada.')

export const messageText = (value) => {
    const text = typeof value === 'string' ? value.trim() : ''
    if (!text || text.length > 1000) throw new HttpError(400, 'A mensagem precisa ter de 1 a 1000 caracteres.')
    return text
}

const save = ({ courseId, userId, text, createdAt }, db) => MessageModel.create({
    courseId: positiveInteger(courseId),
    userId: positiveInteger(userId),
    text: messageText(text),
    createdAt: createdAt ?? new Date().toISOString(),
}, db).then(getMessage)

const lastByRoom = async (courseId, limit = 20) => {
    const size = Math.min(positiveInteger(limit, 'Limite inválido.'), 100)
    const rows = await MessageModel.lastByRoom(positiveInteger(courseId), size).then(all)
    return rows.reverse()
}

export default { save, lastByRoom, messageText }