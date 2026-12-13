import { httpRequests } from '../../../utils/metrics.js'

export default (request, response, next) => {
    const end = httpRequests.startTimer()
    response.once('finish', () => end({
        method: request.method,
        route: request.route?.path ?? 'unmatched',
        status: String(response.statusCode),
    }))
    return next()
}
