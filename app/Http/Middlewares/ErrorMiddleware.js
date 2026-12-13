import { cookieName, cookieOptions } from '../../../utils/authToken.js'

export default (error, _request, response, next) => {
    if (response.headersSent) return next(error)
    const isUploadError = error.name === 'MulterError'
    const uploadStatus = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    const status = isUploadError ? uploadStatus : error.status ?? 500
    if (status === 401) response.cookie(cookieName, '', { ...cookieOptions, maxAge: 0 })
    if (status >= 500) console.error('Falha HTTP:', error)
    const message = status >= 500 ? 'Erro interno.' : error.message
    return response.status(status).json({ error: message })
}
