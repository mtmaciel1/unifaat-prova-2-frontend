import UserService from '../../../Services/UserService.js'

export default {
    method: 'get', path: '/users',
    handle: async ({ query }, response) => {
        const { data, isHit } = await UserService.listCached(query)
        return response.set('X-Cache', isHit ? 'HIT' : 'MISS').json(data)
    },
}