import { pipeline } from 'node:stream/promises'
import PhotoService from '../../../Services/PhotoService.js'

export default {
    method: 'get', path: '/me/photo',
    handle: async ({ userId }, response) => {
        const { stream, mime } = await PhotoService.get(userId)
        response.type(mime).set('Cache-Control', 'private, no-store')
        await pipeline(stream, response)
    },
}
