type PaginationProps = {
    page: number
    next: number | null
    total: number
    onPageChange: (page: number) => void
    isLoading: boolean
}

export const Pagination = ({ page, next, total, onPageChange, isLoading }: PaginationProps) => {
    const handlePreviousClick = () => onPageChange(page - 1)
    const handleNextClick = () => {
        if (next !== null) onPageChange(next)
    }

    return (
        <nav className="pagination" aria-label="Paginação">
            <button type="button" className="button secondary small" onClick={handlePreviousClick} disabled={page <= 1 || isLoading}>Anterior</button>
            <span>Página {page} · {total} {total === 1 ? 'registro' : 'registros'}</span>
            <button type="button" className="button secondary small" onClick={handleNextClick} disabled={next === null || isLoading}>Próxima</button>
        </nav>
    )
}
