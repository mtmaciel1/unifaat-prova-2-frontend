import AuthService from '../../../Services/AuthService.js'
import { cookieName, cookieOptions } from '../../../../utils/authToken.js'

export default {
    method: 'post', path: '/login', isPublic: true,
    handle: async (request, response) => {
        const { token, maxAge } = await AuthService.login(request.body)
        return response.cookie(cookieName, token, { ...cookieOptions, maxAge }).status(204).end()
    },
}
