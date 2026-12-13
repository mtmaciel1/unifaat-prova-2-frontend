import { useState } from 'react'
import type { FormEvent } from 'react'
import { listAllCourses } from '../api/courses'
import { createEnrollments, deleteEnrollment, listEnrollments } from '../api/enrollments'
import { Feedback } from '../components/Feedback'
import { mountProtected } from '../components/mount'
import { PageHeading } from '../components/PageHeading'
import { useAction } from '../hooks/useAction'
import { useAxios } from '../hooks/useAxios'

const load = (signal: AbortSignal) => Promise.all([listAllCourses(signal), listEnrollments(signal)])

export const toggleCourse = (selectedIds: number[], courseId: number): number[] => {
    const isSelected = selectedIds.includes(courseId)
    if (isSelected) return selectedIds.filter((id) => id !== courseId)
    return [...selectedIds, courseId]
}

const EnrollmentsPage = () => {
    const [draftIds, setDraftIds] = useState<number[] | null>(null)
    const { data, error, isLoading, reload } = useAxios(load)
    const action = useAction()
    const [courses, enrollments] = data ?? [[], []]
    const previousIds = enrollments.map(({ course_id }) => course_id)
    const selectedIds = draftIds ?? previousIds
    const added = selectedIds.filter((id) => !previousIds.includes(id))
    const removed = previousIds.filter((id) => !selectedIds.includes(id))
    const isSelectionChanged = added.length > 0 || removed.length > 0

    const handleToggle = (courseId: number) => {
        action.clear()
        setDraftIds((current) => toggleCourse(current ?? previousIds, courseId))
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!isSelectionChanged) return
        const save = async (signal: AbortSignal) => {
            const requests = removed.map((id) => deleteEnrollment(id, signal))
            if (added.length) requests.push(createEnrollments({ courseIds: added }, signal))
            const results = await Promise.allSettled(requests)
            if (signal.aborted) return
            setDraftIds(null)
            reload()
            const failure = results.find((result) => result.status === 'rejected')
            if (failure) throw failure.reason
        }
        void action.run(save, 'Matrículas atualizadas.')
    }

    return (
        <>
            <PageHeading title="Minhas matrículas" description="Marque os cursos que quer cursar e salve a seleção." />
            <section className="card form-card" aria-label="Seleção de cursos">
                {courses.length > 0 && <form className="form-stack" onSubmit={handleSubmit}>
                    <div className="checklist">
                        {courses.map(({ id, name, professor }) => {
                            const handleCourseChange = () => handleToggle(id)
                            return <label className="course-option" key={id}>
                                <input type="checkbox" checked={selectedIds.includes(id)} onChange={handleCourseChange} disabled={action.isBusy || isLoading} />
                                <span><strong>{name}</strong><small>{professor}</small></span>
                            </label>
                        })}
                    </div>
                    <button className="button" disabled={!isSelectionChanged || action.isBusy || isLoading}>Salvar matrículas</button>
                </form>}
                {data && !courses.length && <p className="empty">Nenhum curso está disponível.</p>}
                <Feedback error={action.error || error} isLoading={action.isBusy || isLoading} notice={action.notice} />
            </section>
        </>
    )
}

mountProtected(EnrollmentsPage)
