import axios, { isAxiosError } from 'axios'
import type { AxiosResponse } from 'axios'
import type { Cached, CacheStatus } from '../types/Cached'

const clientApi = axios.create({ baseURL: '/api', withCredentials: true, timeout: 10000 })

clientApi.interceptors.response.use(undefined, (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401 && !['/login.html', '/login', '/'].includes(location.pathname)) {
        location.replace('/login.html?session=expired')
    }
    return Promise.reject(error)
})

export const getErrorMessage = (error: unknown): string => {
    if (isAxiosError<{ error?: string }>(error)) {
        return error.response?.data?.error ?? (error.response ? 'A solicitação não foi concluída.' : 'Não foi possível conectar ao servidor.')
    }
    return error instanceof Error ? error.message : 'Ocorreu um erro inesperado.'
}

const readCacheStatus = (value: unknown): CacheStatus | null => (value === 'HIT' || value === 'MISS' ? value : null)

export const withCache = <T>({ data, headers }: AxiosResponse<T>): Cached<T> => ({
    result: data,
    cache: readCacheStatus(headers['x-cache']),
})

export default clientApi