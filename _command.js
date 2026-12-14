import { pool } from './utils/database.js'
import { loadCommands } from './utils/loadCommands.js'
import { closeRedis } from './utils/redis.js'
import { closeRabbit } from './utils/rabbitmq.js'

try {
    const [, , name, ...args] = process.argv
    const commands = await loadCommands()
    if (name && !commands.has(name)) throw new Error(`Command desconhecido: ${name}.`)
    if (name) await commands.get(name)(args)
    if (!name) console.log(`Commands disponíveis: ${[...commands.keys()].sort().join(', ')}.`)
} catch (error) {
    console.error(error.message)
    process.exitCode = 1
} finally {
    await Promise.all([pool.end(), closeRedis(), closeRabbit()])
}