import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client'

export const registry = new Registry()
collectDefaultMetrics({ register: registry })

export const httpRequests = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duração das requisições HTTP, em segundos.',
    labelNames: ['method', 'route', 'status'],
    registers: [registry],
})

export const cacheHitsTotal = new Counter({
    name: 'cache_hits_total', help: 'Listagens atendidas pelo cache.', registers: [registry],
})
export const cacheMissesTotal = new Counter({
    name: 'cache_misses_total', help: 'Listagens ausentes do cache.', registers: [registry],
})
export const jobsDispatchedTotal = new Counter({
    name: 'jobs_dispatched_total', help: 'Jobs despachados com sucesso.', labelNames: ['job'], registers: [registry],
})
