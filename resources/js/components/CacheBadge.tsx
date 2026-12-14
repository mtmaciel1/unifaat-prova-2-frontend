import type { CacheStatus } from '../types/Cached'

type CacheBadgeProps = { status: CacheStatus | null }

export const CacheBadge = ({ status }: CacheBadgeProps) => {
    if (!status) return null
    return (
        <p className="cache-row">
            <span className={`cache-badge cache-${status.toLowerCase()}`} title="Valor do cabeçalho X-Cache da resposta">
                Cache {status}
            </span>
        </p>
    )
}