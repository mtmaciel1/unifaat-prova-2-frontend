import { getRedis } from '../../utils/redis.js'
import { cacheHitsTotal, cacheMissesTotal } from '../../utils/metrics.js'
import { pagination } from '../../utils/validation.js'

const ttl = () => Number(process.env.CACHE_TTL ?? 60)

export const listKey = (prefix, query) => {
    const { page, limit } = pagination(query)
    return `${prefix}:list:page=${page}:limit=${limit}`
}

const remember = async (key, load) => {
    const redis = await getRedis()
    const cached = await redis.get(key)
    if (cached !== null) {
        cacheHitsTotal.inc()
        return { data: JSON.parse(cached), isHit: true }
    }
    cacheMissesTotal.inc()
    const data = await load()
    await redis.set(key, JSON.stringify(data), { EX: ttl() })
    return { data, isHit: false }
}

const forget = async (prefix) => {
    try {
        const redis = await getRedis()
        const keys = []
        for await (const batch of redis.scanIterator({ MATCH: `${prefix}:list:*`, COUNT: 100 })) {
            keys.push(...[batch].flat())
        }
        if (keys.length) await redis.del(keys)
    } catch (error) {
        console.error(`Falha ao invalidar o cache de ${prefix}:`, error.message)
    }
}

const forgetAfter = (prefix) => async (result) => {
    await forget(prefix)
    return result
}

export default { remember, forget, forgetAfter, listKey }