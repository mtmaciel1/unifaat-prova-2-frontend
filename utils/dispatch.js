import { getChannel } from './rabbitmq.js'
import { jobsDispatchedTotal } from './metrics.js'

export const dispatch = async (job, queue, payload) => {
    const channel = await getChannel()
    await channel.assertQueue(queue, { durable: true })
    const message = Buffer.from(JSON.stringify({ job, payload }))
    channel.sendToQueue(queue, message, { persistent: true, contentType: 'application/json' })
    await channel.waitForConfirms()
    jobsDispatchedTotal.inc({ job })
}