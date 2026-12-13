export type Course = {
    id: number
    name: string
    professor: string
}

export type CourseCreate = Omit<Course, 'id'>
export type CourseUpdate = Partial<CourseCreate>
