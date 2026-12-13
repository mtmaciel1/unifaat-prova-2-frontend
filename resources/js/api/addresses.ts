import type { Address, AddressCreate, AddressUpdate } from '../types/Address'
import clientApi from './client'

const createAddressApi = (route: string) => ({
    list: (signal?: AbortSignal): Promise<Address[]> =>
        clientApi.get<Address[]>(route, { signal }).then(({ data }) => data),
    get: (id: number, signal?: AbortSignal): Promise<Address> =>
        clientApi.get<Address>(`${route}/${id}`, { signal }).then(({ data }) => data),
    create: (body: AddressCreate, signal?: AbortSignal): Promise<Address> =>
        clientApi.post<Address>(route, body, { signal }).then(({ data }) => data),
    update: (id: number, body: AddressUpdate, signal?: AbortSignal): Promise<Address> =>
        clientApi.put<Address>(`${route}/${id}`, body, { signal }).then(({ data }) => data),
    remove: (id: number, signal?: AbortSignal): Promise<void> =>
        clientApi.delete<void>(`${route}/${id}`, { signal }).then(({ data }) => data),
})

export const addressApi = createAddressApi('/addresses')
export const myAddressApi = createAddressApi('/me/addresses')
