import type { Course, CourseCreate, CourseUpdate } from '../types/Course'
import type { PageQuery, Paginated } from '../types/Paginated'
import clientApi from './client'

export const courseApi = {
    list: (params: PageQuery, signal?: AbortSignal): Promise<Paginated<Course>> =>
        clientApi.get<Paginated<Course>>('/courses', { params, signal }).then(({ data }) => data),
    get: (id: number, signal?: AbortSignal): Promise<Course> =>
        clientApi.get<Course>(`/courses/${id}`, { signal }).then(({ data }) => data),
    create: (body: CourseCreate, signal?: AbortSignal): Promise<Course> =>
        clientApi.post<Course>('/courses', body, { signal }).then(({ data }) => data),
    update: (id: number, body: CourseUpdate, signal?: AbortSignal): Promise<Course> =>
        clientApi.put<Course>(`/courses/${id}`, body, { signal }).then(({ data }) => data),
    remove: (id: number, signal?: AbortSignal): Promise<void> =>
        clientApi.delete<void>(`/courses/${id}`, { signal }).then(({ data }) => data),
}

export const listAllCourses = async (signal?: AbortSignal): Promise<Course[]> => {
    const items: Course[] = []
    let page: number | null = 1
    while (page !== null) {
        const batch: Paginated<Course> = await courseApi.list({ page, limit: 100 }, signal)
        items.push(...batch.data)
        page = batch.next
    }
    return items
}
