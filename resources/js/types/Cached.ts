export type CacheStatus = 'HIT' | 'MISS'

// Genérico do grupo: resposta da API junto com o status do cabeçalho X-Cache.
export type Cached<T> = {
    result: T
    cache: CacheStatus | null
}