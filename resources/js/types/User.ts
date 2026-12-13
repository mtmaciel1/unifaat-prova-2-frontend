export type User = {
    id: number
    name: string
    email: string
    photo: string | null
}

export type UserCreate = Omit<User, 'id' | 'photo'> & { password: string }
export type UserUpdate = Partial<Pick<User, 'name' | 'email'> & Pick<UserCreate, 'password'>>
export type Credentials = Pick<UserCreate, 'email' | 'password'>
