export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}

export type PageQuery = Pick<Paginated<unknown>, 'page' | 'limit'>

export type SearchQuery = PageQuery & { q: string }