export type CacheStatus = 'HIT' | 'MISS'

export type Cached<T> = {
    result: T
    cache: CacheStatus | null
}