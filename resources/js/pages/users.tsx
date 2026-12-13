import { useCallback, useState } from 'react'
import { listUsers } from '../api/users'
import { Feedback } from '../components/Feedback'
import { mountProtected } from '../components/mount'
import { PageHeading } from '../components/PageHeading'
import { Pagination } from '../components/Pagination'
import { Table } from '../components/Table'
import type { Column } from '../components/Table'
import { useAxios } from '../hooks/useAxios'
import type { User } from '../types/User'

const columns: Column<User>[] = [
    { label: 'Nome', render: ({ name }) => name },
    { label: 'E-mail', render: ({ email }) => email },
]

const UsersPage = () => {
    const [page, setPage] = useState<number>(1)
    const load = useCallback((signal: AbortSignal) => listUsers({ page, limit: 10 }, signal), [page])
    const { data, error, isLoading } = useAxios(load)

    return (
        <>
            <PageHeading title="Usuários" description="Consulte o diretório de usuários cadastrados." />
            <section className="card" aria-label="Diretório de usuários">
                <Feedback isLoading={isLoading} error={error} />
                {data && <>
                    <Table rows={data.data} columns={columns} empty="Nenhum usuário nesta página." />
                    <Pagination page={data.page} next={data.next} total={data.total} onPageChange={setPage} isLoading={isLoading || data.page !== page} />
                </>}
            </section>
        </>
    )
}

mountProtected(UsersPage)
