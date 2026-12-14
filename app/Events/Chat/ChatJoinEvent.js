import ChatService from '../../Services/ChatService.js'
import { createEvent } from '../../../utils/event.js'

export default createEvent({
    name: 'chat:join',
    handle: async ({ courseId }, { socket, notify }) => {
        const room = await ChatService.requireEnrollment(socket.data.userId, courseId)
        const previousRooms = ChatService.chatRooms(socket.rooms).filter((current) => current !== room)
        await Promise.all(previousRooms.map((previous) => socket.leave(previous)))
        await socket.join(room)
        const messages = await ChatService.history(ChatService.courseOf(room))
        socket.emit('chat:history', { courseId: ChatService.courseOf(room), messages })
        await Promise.all([room, ...previousRooms].map((current) => ChatService.publishOnline(socket.nsp, current, notify)))
    },
})
