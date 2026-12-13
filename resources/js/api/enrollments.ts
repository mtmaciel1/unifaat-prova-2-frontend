import type { Enrollment, EnrollmentRequest } from '../types/Enrollment'
import clientApi from './client'

export const listEnrollments = (signal?: AbortSignal): Promise<Enrollment[]> =>
    clientApi.get<Enrollment[]>('/me/enrollments', { signal }).then(({ data }) => data)

export const createEnrollments = (body: EnrollmentRequest, signal?: AbortSignal): Promise<void> =>
    clientApi.post<void>('/me/enrollments', body, { signal }).then(({ data }) => data)

export const deleteEnrollment = (courseId: number, signal?: AbortSignal): Promise<void> =>
    clientApi.delete<void>(`/me/enrollments/${courseId}`, { signal }).then(({ data }) => data)
