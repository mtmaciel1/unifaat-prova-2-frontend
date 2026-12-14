import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { connectChat } from '../api/chat'
import type { ChatSocket } from '../api/chat'
import { listEnrollments } from '../api/enrollments'
import { Feedback } from '../components/Feedback'
import { mountProtected } from '../components/mount'
import { PageHeading } from '../components/PageHeading'
import { useAxios } from '../hooks/useAxios'
import type { ChatMessage, ChatUser } from '../types/Chat'
import type { User } from '../types/User'

type ChatPageProps = { user: User }

const typingTimeout = 3000
const typingThrottle = 1500
const maxLength = 1000

const formatTime = (value: string) => new Date(value).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

const ChatPage = ({ user }: ChatPageProps) => {
    const load = useCallback((signal: AbortSignal) => listEnrollments(signal), [])
    const { data: enrollments, error: loadError, isLoading } = useAxios(load)

    const socketRef = useRef<ChatSocket | null>(null)
    const roomRef = useRef<number | null>(null)
    const listRef = useRef<HTMLDivElement | null>(null)
    const inputRef = useRef<HTMLInputElement | null>(null)
    const typingTimersRef = useRef<Map<number, number>>(new Map())
    const lastTypingRef = useRef<number>(0)

    const [courseId, setCourseId] = useState<number | null>(null)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [onlineUsers, setOnlineUsers] = useState<ChatUser[]>([])
    const [typingUsers, setTypingUsers] = useState<ChatUser[]>([])
    const [draft, setDraft] = useState<string>('')
    const [error, setError] = useState<string>('')
    const [isConnected, setIsConnected] = useState<boolean>(false)

    useEffect(() => {
        const socket = connectChat()
        const timers = typingTimersRef.current
        socketRef.current = socket

        const stopTyping = (userId: number) => {
            window.clearTimeout(timers.get(userId))
            timers.delete(userId)
            setTypingUsers((current) => current.filter(({ id }) => id !== userId))
        }

        const startTyping = (typingUser: ChatUser) => {
            window.clearTimeout(timers.get(typingUser.id))
            timers.set(typingUser.id, window.setTimeout(() => stopTyping(typingUser.id), typingTimeout))
            setTypingUsers((current) => [...current.filter(({ id }) => id !== typingUser.id), typingUser])
        }

        socket.on('connect', () => {
            setIsConnected(true)
            setError('')
            if (roomRef.current) socket.emit('chat:join', { courseId: roomRef.current })
        })
        socket.on('disconnect', () => setIsConnected(false))
        socket.on('connect_error', ({ message }) => {
            setIsConnected(false)
            setError(message)
        })
        socket.on('chat:history', ({ courseId: room, messages: history }) => {
            if (room === roomRef.current) setMessages(history)
        })
        socket.on('chat:online', ({ courseId: room, users }) => {
            if (room === roomRef.current) setOnlineUsers(users)
        })
        socket.on('chat:message', (message) => {
            if (message.courseId !== roomRef.current) return
            setMessages((current) => [...current, message].slice(-100))
            stopTyping(message.userId)
        })
        socket.on('chat:typing', ({ courseId: room, userId, userName }) => {
            if (room !== roomRef.current || userId === user.id) return
            startTyping({ id: userId, name: userName })
        })
        socket.on('chat:error', ({ message }) => setError(message))

        return () => {
            timers.forEach((timer) => window.clearTimeout(timer))
            timers.clear()
            socket.disconnect()
            socketRef.current = null
        }
    }, [user.id])

    useEffect(() => {
        const list = listRef.current
        if (list) list.scrollTop = list.scrollHeight
    }, [messages])

    const handleRoomChange = ({ target: { value } }: ChangeEvent<HTMLSelectElement>) => {
        const room = Number(value) || null
        roomRef.current = room
        setCourseId(room)
        setMessages([])
        setOnlineUsers([])
        setTypingUsers([])
        setError('')
        if (room) socketRef.current?.emit('chat:join', { courseId: room })
    }

    const handleDraftChange = ({ target: { value } }: ChangeEvent<HTMLInputElement>) => {
        setDraft(value)
        const now = Date.now()
        const isThrottled = now - lastTypingRef.current < typingThrottle
        if (!courseId || !value.trim() || isThrottled) return
        lastTypingRef.current = now
        socketRef.current?.emit('chat:typing', { courseId })
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const text = draft.trim()
        if (!courseId || !text) return
        if (text.length > maxLength) {
            setError(`A mensagem pode ter no máximo ${maxLength} caracteres.`)
            return
        }
        socketRef.current?.emit('chat:message', { courseId, text })
        setDraft('')
        lastTypingRef.current = 0
        inputRef.current?.focus()
    }

    const typingLabel = typingUsers.map(({ name }) => name).join(', ')
    const isSendDisabled = !isConnected || !courseId || !draft.trim()

    return (
        <>
            <PageHeading title="Chat" description="Converse em tempo real com os colegas dos cursos em que você está matriculado." />
            <section className="card chat" aria-label="Chat por curso">
                <div className="chat-toolbar">
                    <label className="field">
                        <span>Sala</span>
                        <select name="courseId" value={courseId ?? ''} onChange={handleRoomChange} disabled={isLoading || !enrollments?.length}>
                            <option value="">Selecione um curso</option>
                            {enrollments?.map(({ course_id: id, name }) => <option key={id} value={id}>{name}</option>)}
                        </select>
                    </label>
                    <span className={`chat-status ${isConnected ? 'online' : 'offline'}`}>{isConnected ? 'Conectado' : 'Desconectado'}</span>
                </div>
                <Feedback isLoading={isLoading} error={loadError || error} />
                {enrollments?.length === 0 && <p className="empty">Você ainda não está matriculado em nenhum curso. Faça a matrícula para usar o chat.</p>}
                {courseId && (
                    <div className="chat-layout">
                        <div className="chat-main">
                            <div className="chat-messages" ref={listRef} aria-live="polite">
                                {messages.length === 0 && <p className="empty">Nenhuma mensagem ainda. Comece a conversa!</p>}
                                {messages.map(({ id, userId, userName, text, createdAt }) => (
                                    <article key={id ?? `${userId}-${createdAt}`} className={`chat-message ${userId === user.id ? 'mine' : ''}`}>
                                        <header><strong>{userId === user.id ? 'Você' : userName}</strong><time dateTime={createdAt}>{formatTime(createdAt)}</time></header>
                                        <p>{text}</p>
                                    </article>
                                ))}
                            </div>
                            <p className="chat-typing" aria-live="polite">{typingLabel && `${typingLabel} ${typingUsers.length === 1 ? 'está' : 'estão'} digitando…`}</p>
                            <form className="chat-form" onSubmit={handleSubmit}>
                                <input ref={inputRef} name="text" value={draft} onChange={handleDraftChange} placeholder="Escreva uma mensagem" maxLength={maxLength} autoComplete="off" disabled={!isConnected} />
                                <button type="submit" className="button" disabled={isSendDisabled}>Enviar</button>
                            </form>
                        </div>
                        <aside className="chat-online" aria-label="Usuários online">
                            <h2>Online ({onlineUsers.length})</h2>
                            <ul>{onlineUsers.map(({ id, name }) => <li key={id}>{id === user.id ? `${name} (você)` : name}</li>)}</ul>
                        </aside>
                    </div>
                )}
            </section>
        </>
    )
}

mountProtected(ChatPage)
