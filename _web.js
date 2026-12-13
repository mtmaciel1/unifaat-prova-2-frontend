import { lookup } from 'node:dns/promises'
import { once } from 'node:events'
import express from 'express'
import AuthMiddleware from './app/Http/Middlewares/AuthMiddleware.js'
import ErrorMiddleware from './app/Http/Middlewares/ErrorMiddleware.js'
import MetricsMiddleware from './app/Http/Middlewares/MetricsMiddleware.js'
import ParseCookiesMiddleware from './app/Http/Middlewares/ParseCookiesMiddleware.js'
import { validateJwtConfig } from './utils/authToken.js'
import { loadControllers } from './utils/loadControllers.js'

const start = async () => {
    try {
        validateJwtConfig()
        const app = express()
        const metricsApp = express()
        app.disable('x-powered-by')
        metricsApp.disable('x-powered-by')
        app.use(MetricsMiddleware, ParseCookiesMiddleware, express.json(), express.urlencoded({ extended: false }))

        await loadControllers(app, metricsApp)

        app.use(AuthMiddleware, (_request, response) => response.status(404).json({ error: 'Rota não encontrada.' }))
        app.use(ErrorMiddleware)
        metricsApp.use(ErrorMiddleware)

        const { address } = await lookup(process.env.METRICS_HOST ?? '127.0.0.1', { family: 4 })
        const metricsPort = Number(process.env.METRICS_PORT ?? 3001)
        const webPort = Number(process.env.NODE_WEB_PORT ?? 3000)
        const servers = [app.listen(webPort, '0.0.0.0'), metricsApp.listen(metricsPort, address)]
        await Promise.all(servers.map((server) => once(server, 'listening')))
        console.log(`API ouvindo em ${webPort}. Métricas em ${address}:${metricsPort}.`)
    } catch (error) {
        console.error('Falha ao iniciar a API:', error)
        process.exit(1)
    }
}

await start()
