import { useCallback, useState } from 'react'
import type { ChangeEvent } from 'react'
import { searchUsers } from '../api/search'
import { Feedback } from '../components/Feedback'
import { mountProtected } from '../components/mount'
import { PageHeading } from '../components/PageHeading'
import { Pagination } from '../components/Pagination'
import { Table } from '../components/Table'
import type { Column } from '../components/Table'
import { useAxios } from '../hooks/useAxios'
import { useDebounce } from '../hooks/useDebounce'
import type { Paginated } from '../types/Paginated'
import type { User } from '../types/User'

const columns: Column<User>[] = [
    { label: 'Nome', render: ({ name }) => name },
    { label: 'E-mail', render: ({ email }) => email },
]

const emptyPage: Paginated<User> = { page: 1, limit: 10, total: 0, next: null, data: [] }

const SearchPage = () => {
    const [term, setTerm] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const debouncedTerm = useDebounce(term.trim(), 300)
    const isTyping = term.trim() !== debouncedTerm

    const load = useCallback((signal: AbortSignal) => {
        if (!debouncedTerm) return Promise.resolve(emptyPage)
        return searchUsers({ q: debouncedTerm, page, limit: 10 }, signal)
    }, [debouncedTerm, page])
    const { data, error, isLoading } = useAxios(load)

    const handleTermChange = ({ target: { value } }: ChangeEvent<HTMLInputElement>) => {
        setTerm(value)
        setPage(1)
    }

    const hasTerm = Boolean(debouncedTerm)
    const isEmptyResult = hasTerm && !isLoading && data?.total === 0

    return (
        <>
            <PageHeading title="Busca" description="Pesquise usuários pelo nome ou e-mail. A busca tolera pequenos erros de digitação." />
            <section className="card" aria-label="Busca de usuários">
                <label className="field">
                    <span>Nome ou e-mail</span>
                    <input name="q" type="search" value={term} onChange={handleTermChange} placeholder="Ex.: ana, bruno, teste2" maxLength={120} autoComplete="off" />
                </label>
                <Feedback isLoading={isLoading || isTyping} error={error} />
                {isEmptyResult && <p className="empty">Nenhum usuário encontrado para “{debouncedTerm}”.</p>}
                {hasTerm && data && data.total > 0 && <>
                    <p className="message success" role="status">{data.total} {data.total === 1 ? 'resultado encontrado' : 'resultados encontrados'}.</p>
                    <Table rows={data.data} columns={columns} empty="Nenhum usuário nesta página." />
                    <Pagination page={data.page} next={data.next} total={data.total} onPageChange={setPage} isLoading={isLoading} />
                </>}
                {!hasTerm && <p className="empty">Digite para começar a buscar.</p>}
            </section>
        </>
    )
}

mountProtected(SearchPage)