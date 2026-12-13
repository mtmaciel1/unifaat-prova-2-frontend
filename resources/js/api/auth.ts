import type { Credentials } from '../types/User'
import clientApi from './client'

export const login = (credentials: Credentials, signal?: AbortSignal): Promise<void> =>
    clientApi.post<void>('/login', new URLSearchParams(credentials), { signal }).then(({ data }) => data)

export const logout = (signal?: AbortSignal): Promise<void> =>
    clientApi.post<void>('/logout', undefined, { signal }).then(({ data }) => data)
