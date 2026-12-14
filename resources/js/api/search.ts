import type { Paginated, SearchQuery } from '../types/Paginated'
import type { User } from '../types/User'
import clientApi from './client'

export const searchUsers = (params: SearchQuery, signal?: AbortSignal): Promise<Paginated<User>> =>
    clientApi.get<Paginated<User>>('/search/users', { params, signal }).then(({ data }) => data)