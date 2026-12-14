import { loadJobs } from './utils/loadJobs.js'
import { getChannel } from './utils/rabbitmq.js'

const readQueue = (argv) => argv.find((argument) => argument.startsWith('--queue='))?.slice('--queue='.length)

const start = async () => {
    try {
        const queue = readQueue(process.argv)
        if (!queue) throw new Error('Informe a fila: node _worker.js --queue=nome-da-fila')
        const jobs = await loadJobs()
        const channel = await getChannel()
        await channel.assertQueue(queue, { durable: true })
        await channel.prefetch(1)

        const handleMessage = async (message) => {
            if (!message) return
            try {
                const { job, payload } = JSON.parse(message.content.toString())
                const handle = jobs.get(job)
                if (!handle) throw new Error(`Job desconhecido: ${job}.`)
                await handle(payload)
                console.log(`[${queue}] ${job} concluído ${JSON.stringify(payload)}`)
                channel.ack(message)
            } catch (error) {
                console.error(`[${queue}] falha ao processar a mensagem:`, error.message)
                channel.nack(message, false, false)
            }
        }

        await channel.consume(queue, handleMessage)
        console.log(`Worker ouvindo a fila ${queue}. Jobs carregados: ${[...jobs.keys()].join(', ')}.`)
    } catch (error) {
        console.error('Falha ao iniciar o worker:', error)
        process.exit(1)
    }
}

await start()