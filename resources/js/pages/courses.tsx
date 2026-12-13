import { useCallback, useState } from 'react'
import { courseApi } from '../api/courses'
import { CrudPanel } from '../components/CrudPanel'
import { mountProtected } from '../components/mount'
import { PageHeading } from '../components/PageHeading'
import { Pagination } from '../components/Pagination'
import type { Column } from '../components/Table'
import { useAxios } from '../hooks/useAxios'
import type { Course, CourseCreate } from '../types/Course'

const columns: Column<Course>[] = [
    { label: 'Curso', render: ({ name }) => name },
    { label: 'Docente', render: ({ professor }) => professor },
]
const initialDraft: CourseCreate = { name: '', professor: '' }
const toDraft = ({ name, professor }: Course): CourseCreate => ({ name, professor })

const CoursesPage = () => {
    const [page, setPage] = useState<number>(1)
    const load = useCallback((signal: AbortSignal) => courseApi.list({ page, limit: 10 }, signal), [page])
    const { isLoading, data, error, reload } = useAxios(load)

    const refreshAfterDelete = () => {
        if (data?.data.length === 1 && page > 1) {
            setPage(page - 1)
            return
        }
        reload()
    }

    return (
        <>
            <PageHeading title="Cursos" description="Consulte, cadastre e atualize os cursos do catálogo." />
            <CrudPanel
                label="curso" listTitle="Catálogo de cursos" columns={columns} rows={data?.data ?? null}
                fields={[{ key: 'name', label: 'Nome do curso' }, { key: 'professor', label: 'Docente' }]}
                initialDraft={initialDraft} toDraft={toDraft} isLoading={isLoading} error={error} api={courseApi} onChange={reload} onRemove={refreshAfterDelete}
                footer={data && <Pagination page={data.page} next={data.next} total={data.total} onPageChange={setPage} isLoading={isLoading || data.page !== page} />}
            />
        </>
    )
}

mountProtected(CoursesPage)
