import type { User, UserUpdate } from '../types/User'
import clientApi from './client'

export const getMe = (signal?: AbortSignal): Promise<User> =>
    clientApi.get<User>('/me', { signal }).then(({ data }) => data)

export const updateMe = (body: UserUpdate, signal?: AbortSignal): Promise<User> =>
    clientApi.put<User>('/me', body, { signal }).then(({ data }) => data)

export const getMyPhoto = (signal?: AbortSignal): Promise<Blob> =>
    clientApi.get<Blob>('/me/photo', { responseType: 'blob', signal }).then(({ data }) => data)

export const uploadMyPhoto = (file: File, signal?: AbortSignal): Promise<Pick<User, 'photo'>> => {
    const body = new FormData()
    body.append('photo', file)
    return clientApi.post<Pick<User, 'photo'>>('/me/photo', body, { signal }).then(({ data }) => data)
}
