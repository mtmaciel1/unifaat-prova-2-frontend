import ChatService from '../../Services/ChatService.js'
import { createEvent } from '../../../utils/event.js'

export default createEvent({
    name: 'chat:message',
    handle: async ({ courseId, text }, { socket, notify }) => {
        const room = ChatService.requireJoined(socket.rooms, courseId)
        const message = ChatService.createMessage(socket.data, courseId, text)
        await notify(room, 'chat:message', message)
        await ChatService.persistMessage(message)
    },
})
