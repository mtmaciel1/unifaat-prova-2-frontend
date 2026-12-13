import SeedService from '../Services/SeedService.js'

export default {
    name: 'seed',
    handle: async () => {
        await SeedService.seed()
        console.log('Dados de demonstração disponíveis.')
    },
}
