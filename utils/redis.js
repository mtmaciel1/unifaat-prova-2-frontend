import { createClient } from 'redis'

const state = { connecting: null }

const connect = () => createClient({ url: process.env.REDIS_URL })
    .on('error', (error) => console.error('Redis:', error.message))
    .connect()

export const getRedis = () => {
    state.connecting ??= connect().catch((error) => {
        state.connecting = null
        throw error
    })
    return state.connecting
}

// Fecha a conexão, se existir. Usado pelos processos curtos (Commands).
export const closeRedis = async () => {
    const pending = state.connecting
    state.connecting = null
    if (!pending) return
    const client = await pending.catch(() => null)
    if (client?.isOpen) await client.quit()
}