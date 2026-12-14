import { io } from 'socket.io-client'
import type { Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from '../types/Chat'

export type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>

export const connectChat = (): ChatSocket => io({ path: '/socket.io', withCredentials: true })
