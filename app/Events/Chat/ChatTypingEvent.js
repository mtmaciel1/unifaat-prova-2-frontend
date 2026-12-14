import ChatService from '../../Services/ChatService.js'
import { createEvent } from '../../../utils/event.js'

export default createEvent({
    name: 'chat:typing',
    handle: async ({ courseId }, { socket, notify }) => {
        const room = ChatService.requireJoined(socket.rooms, courseId)
        const { userId, userName } = socket.data
        await notify(room, 'chat:typing', { courseId: ChatService.courseOf(room), userId, userName })
    },
})
