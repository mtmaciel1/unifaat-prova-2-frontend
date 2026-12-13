export type Address = {
    id: number
    user_id: number
    name: string
    district: string
    city: string
}

export type AddressCreate = Omit<Address, 'id' | 'user_id'>
export type AddressUpdate = Partial<AddressCreate>
