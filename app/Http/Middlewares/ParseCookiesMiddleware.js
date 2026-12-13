import { parseCookies } from '../../../utils/parseCookies.js'

export default (request, _response, next) => {
    request.cookies = parseCookies(request.headers.cookie)
    return next()
}
