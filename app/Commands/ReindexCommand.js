import SearchService from '../Services/SearchService.js'

export default {
    name: 'reindex',
    handle: async () => {
        const total = await SearchService.reindexUsers()
        console.log(`SyncElasticJob despachado para ${total} usuário(s).`)
    },
}