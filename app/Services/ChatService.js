import { isUserEnrolled } from './EnrollmentService.js'
import MessageService, { messageText } from './MessageService.js'
import HttpError from '../../utils/HttpError.js'
import { positiveInteger } from '../../utils/validation.js'
import { dispatch } from '../../utils/dispatch.js'
import { queues } from '../../utils/queues.js'

const roomPrefix = 'course:'

const roomOf = (courseId) => `${roomPrefix}${positiveInteger(courseId, 'Sala inválida.')}`
const courseOf = (room) => Number(room.slice(roomPrefix.length))
const chatRooms = (rooms) => [...rooms].filter((room) => room.startsWith(roomPrefix))

const requireEnrollment = async (userId, courseId) => {
    const room = roomOf(courseId)
    const isEnrolled = await isUserEnrolled(userId, courseId)
    if (!isEnrolled) throw new HttpError(403, 'Você só pode entrar no chat dos cursos em que está matriculado.')
    return room
}

const requireJoined = (rooms, courseId) => {
    const room = roomOf(courseId)
    if (!rooms.has(room)) throw new HttpError(403, 'Entre na sala antes de interagir nela.')
    return room
}

const onlineUsers = async (namespace, room) => {
    const sockets = await namespace.in(room).fetchSockets()
    const users = new Map(sockets.map(({ data: { userId, userName } }) => [userId, { id: userId, name: userName }]))
    return [...users.values()].sort((first, second) => first.name.localeCompare(second.name))
}

const publishOnline = async (namespace, room, notify) => {
    const users = await onlineUsers(namespace, room)
    await notify(room, 'chat:online', { courseId: courseOf(room), users })
}

const createMessage = ({ userId, userName }, courseId, text) => ({
    courseId: positiveInteger(courseId, 'Sala inválida.'),
    userId,
    userName,
    text: messageText(text),
    createdAt: new Date().toISOString(),
})

const persistMessage = ({ courseId, userId, text, createdAt }) => dispatch(
    'SaveMessageJob', queues.saveMessage, { courseId, userId, text, createdAt },
)

const history = (courseId) => MessageService.lastByRoom(courseId, 30)

export default {
    roomOf,
    courseOf,
    chatRooms,
    requireEnrollment,
    requireJoined,
    publishOnline,
    createMessage,
    persistMessage,
    history,
}
