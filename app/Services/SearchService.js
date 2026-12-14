import UserModel from '../Models/UserModel.js'
import { getElastic, usersIndex } from '../../utils/elastic.js'
import { pagination } from '../../utils/validation.js'
import { dispatch } from '../../utils/dispatch.js'
import { queues } from '../../utils/queues.js'

const toDocument = ({ id, name, email }) => ({ id, name, email })

const ensureIndex = async () => {
    const elastic = getElastic()
    const index = usersIndex()
    const exists = await elastic.indices.exists({ index })
    if (exists) return
    await elastic.indices.create({
        index,
        mappings: {
            properties: {
                id: { type: 'integer' },
                name: { type: 'text' },
                email: { type: 'text' },
            },
        },
    }).catch((error) => {
        if (error.meta?.body?.error?.type === 'resource_already_exists_exception') return
        throw error
    })
}

const syncUser = async (userId) => {
    await ensureIndex()
    const elastic = getElastic()
    const index = usersIndex()
    const { rows: [user] } = await UserModel.get(userId)
    if (!user) {
        await elastic.delete({ index, id: String(userId), refresh: true }, { ignore: [404] })
        return { action: 'removido', userId }
    }
    await elastic.index({ index, id: String(user.id), document: toDocument(user), refresh: true })
    return { action: 'indexado', userId }
}

const searchUsers = async (query) => {
    const { page, limit, offset } = pagination(query)
    const term = typeof query?.q === 'string' ? query.q.trim() : ''
    if (!term) return { page, limit, total: 0, next: null, data: [] }
    await ensureIndex()
    const result = await getElastic().search({
        index: usersIndex(),
        from: offset,
        size: limit,
        track_total_hits: true,
        query: {
            bool: {
                should: [
                    { multi_match: { query: term, fields: ['name^2', 'email'], fuzziness: 'AUTO' } },
                    { multi_match: { query: term, fields: ['name^2', 'email'], type: 'phrase_prefix' } },
                ],
                minimum_should_match: 1,
            },
        },
    })
    const total = result.hits.total?.value ?? 0
    const data = result.hits.hits.map(({ _source }) => toDocument(_source))
    return { page, limit, total, next: offset + limit < total ? page + 1 : null, data }
}

const reindexUsers = async (page = 1) => {
    const { data, next } = await UserModel.list({ page, limit: 100 })
    await Promise.all(data.map(({ id }) => dispatch('SyncElasticJob', queues.syncElastic, { userId: id })))
    const rest = next === null ? 0 : await reindexUsers(next)
    return data.length + rest
}

export default { syncUser, searchUsers, reindexUsers }