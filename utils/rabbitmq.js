import amqp from 'amqplib'

const state = { connecting: null }

const open = async () => {
    const connection = await amqp.connect(process.env.RABBITMQ_URL)
    connection.on('error', (error) => console.error('RabbitMQ:', error.message))
    connection.on('close', () => {
        state.connecting = null
    })
    const channel = await connection.createConfirmChannel()
    return { connection, channel }
}

const connect = () => {
    state.connecting ??= open().catch((error) => {
        state.connecting = null
        throw error
    })
    return state.connecting
}

export const getChannel = async () => {
    const { channel } = await connect()
    return channel
}

export const closeRabbit = async () => {
    const pending = state.connecting
    state.connecting = null
    if (!pending) return
    const opened = await pending.catch(() => null)
    await opened?.connection.close().catch(() => undefined)
}