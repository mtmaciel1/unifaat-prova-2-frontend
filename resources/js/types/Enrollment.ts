import type { Course } from './Course'
import type { User } from './User'

export type Enrollment = Omit<Course, 'id'> & { user_id: User['id']; course_id: Course['id'] }
export type EnrollmentRequest = { courseIds: Enrollment['course_id'][] }
