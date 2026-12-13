import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import { loadUnits } from './loadUnits.js'

export const loadControllers = async (app, metricsApp) => {
    const controllers = await loadUnits(new URL('../app/Http/Controllers/', import.meta.url), 'Controller')
    const routes = new Set()
    for (const { method, path, handle, middleware = [], isPublic = false, isInternal = false } of controllers) {
        const target = isInternal ? metricsApp : app
        const route = `${isInternal}:${method}:${path}`
        if (routes.has(route) || !path?.startsWith('/') || !['get', 'post', 'put', 'delete'].includes(method)) {
            throw new Error(`Rota inválida ou duplicada: ${route}.`)
        }
        routes.add(route)
        const protection = isPublic || isInternal ? [] : [AuthMiddleware]
        target[method](path, ...protection, ...middleware, handle)
    }
}
