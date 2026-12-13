import { cookieName, verifyToken } from '../../../utils/authToken.js'

export default (request, _response, next) => {
    try {
        request.userId = verifyToken(request.cookies[cookieName])
        return next()
    } catch (error) {
        return next(error)
    }
}
