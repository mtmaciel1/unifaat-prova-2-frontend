import { lookup } from 'node:dns/promises'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import ChatService from './app/Services/ChatService.js'
import UserService from './app/Services/UserService.js'
import { cookieName, validateJwtConfig, verifyToken } from './utils/authToken.js'
import { createNotifier } from './utils/chatExchange.js'
import { loadEvents } from './utils/loadEvents.js'
import { registry } from './utils/metrics.js'
import { parseCookies } from './utils/parseCookies.js'

const authenticate = async (socket, next) => {
    try {
        const token = parseCookies(socket.handshake.headers.cookie)[cookieName]
        const user = await UserService.get(verifyToken(token))
        socket.data.userId = user.id
        socket.data.userName = user.name
        next()
    } catch (error) {
        next(new Error(error.status === 401 ? 'Sessão inválida. Faça login novamente.' : 'Não foi possível autenticar a conexão.'))
    }
}

const errorMessage = (error) => {
    if (error.status) return error.message
    console.error('Falha ao processar evento:', error)
    return 'Não foi possível processar a ação.'
}

const bindEvents = (events, notify) => (socket) => {
    events.forEach(({ name, handle }) => {
        socket.on(name, async (payload) => {
            try {
                await handle(payload ?? {}, { socket, notify })
            } catch (error) {
                socket.emit('chat:error', { message: errorMessage(error) })
            }
        })
    })

    socket.on('disconnecting', () => {
        const rooms = ChatService.chatRooms(socket.rooms)
        socket.once('disconnect', () => {
            Promise.all(rooms.map((room) => ChatService.publishOnline(socket.nsp, room, notify)))
                .catch((error) => console.error('Falha ao atualizar a lista de online:', error.message))
        })
    })
}

const createMetricsServer = () => createServer(async (request, response) => {
    if (request.url !== '/metrics') {
        response.writeHead(404).end()
        return
    }
    response.writeHead(200, { 'Content-Type': registry.contentType }).end(await registry.metrics())
})

const start = async () => {
    try {
        validateJwtConfig()
        const events = await loadEvents()
        const httpServer = createServer()
        const io = new Server(httpServer, { serveClient: false })
        const notify = await createNotifier(io)
        io.use(authenticate)
        io.on('connection', bindEvents(events, notify))

        const { address } = await lookup(process.env.METRICS_HOST ?? '127.0.0.1', { family: 4 })
        const port = Number(process.env.WEBSOCKET_PORT ?? 3000)
        const metricsPort = Number(process.env.METRICS_PORT ?? 3001)
        const servers = [httpServer.listen(port, '0.0.0.0'), createMetricsServer().listen(metricsPort, address)]
        await Promise.all(servers.map((server) => once(server, 'listening')))
        console.log(`Websocket ouvindo em ${port}. Events: ${events.map(({ name }) => name).join(', ')}. Métricas em ${address}:${metricsPort}.`)
    } catch (error) {
        console.error('Falha ao iniciar o websocket:', error)
        process.exit(1)
    }
}

await start()
