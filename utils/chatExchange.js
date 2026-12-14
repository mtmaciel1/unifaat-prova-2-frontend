import { getChannel } from './rabbitmq.js'

export const createNotifier = async (io) => {
    const channel = await getChannel()
    const exchange = process.env.CHAT_EXCHANGE ?? 'chat-exchange'
    await channel.assertExchange(exchange, 'fanout', { durable: true })
    const { queue } = await channel.assertQueue('', { exclusive: true, autoDelete: true })
    await channel.bindQueue(queue, exchange, '')

    const handleBroadcast = (message) => {
        if (!message) return
        const { room, event, data } = JSON.parse(message.content.toString())
        io.to(room).emit(event, data)
    }
    await channel.consume(queue, handleBroadcast, { noAck: true })

    return async (room, event, data) => {
        channel.publish(exchange, '', Buffer.from(JSON.stringify({ room, event, data })), { contentType: 'application/json' })
        await channel.waitForConfirms()
    }
}
