import CourseService from '../../../Services/CourseService.js'

export default {
    method: 'get', path: '/courses',
    handle: async ({ query }, response) => {
        const { data, isHit } = await CourseService.listCached(query)
        return response.set('X-Cache', isHit ? 'HIT' : 'MISS').json(data)
    },
}