import { cookieName, cookieOptions } from '../../../../utils/authToken.js'

export default {
    method: 'post', path: '/logout',
    handle: (_request, response) => response.cookie(cookieName, '', { ...cookieOptions, maxAge: 0 }).status(204).end(),
}
