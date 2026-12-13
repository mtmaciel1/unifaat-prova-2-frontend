import type { PageQuery, Paginated } from '../types/Paginated'
import type { User, UserCreate, UserUpdate } from '../types/User'
import clientApi from './client'

export const listUsers = (params: PageQuery, signal?: AbortSignal): Promise<Paginated<User>> =>
    clientApi.get<Paginated<User>>('/users', { params, signal }).then(({ data }) => data)

export const createUser = (body: UserCreate, signal?: AbortSignal): Promise<User> =>
    clientApi.post<User>('/users', body, { signal }).then(({ data }) => data)

export const getUser = (id: number, signal?: AbortSignal): Promise<User> =>
    clientApi.get<User>(`/users/${id}`, { signal }).then(({ data }) => data)

export const updateUser = (id: number, body: UserUpdate, signal?: AbortSignal): Promise<User> =>
    clientApi.put<User>(`/users/${id}`, body, { signal }).then(({ data }) => data)

export const deleteUser = (id: number, signal?: AbortSignal): Promise<void> =>
    clientApi.delete<void>(`/users/${id}`, { signal }).then(({ data }) => data)
