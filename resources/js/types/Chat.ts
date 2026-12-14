import type { Course } from './Course'
import type { User } from './User'

export type ChatUser = Pick<User, 'id' | 'name'>

export type ChatMessage = {
    id?: number
    courseId: Course['id']
    userId: User['id']
    userName: User['name']
    text: string
    createdAt: string
}

export type RoomPayload = { courseId: Course['id'] }

export interface ClientToServerEvents {
    'chat:join': (payload: RoomPayload) => void
    'chat:message': (payload: RoomPayload & { text: string }) => void
    'chat:typing': (payload: RoomPayload) => void
}

export interface ServerToClientEvents {
    'chat:history': (payload: RoomPayload & { messages: ChatMessage[] }) => void
    'chat:online': (payload: RoomPayload & { users: ChatUser[] }) => void
    'chat:message': (payload: ChatMessage) => void
    'chat:typing': (payload: RoomPayload & { userId: User['id']; userName: User['name'] }) => void
    'chat:error': (payload: { message: string }) => void
}
