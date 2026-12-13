import jwt from 'jsonwebtoken'
import HttpError from './HttpError.js'

export const cookieName = 'auth_token'

export const cookieOptions = {
    path: '/',
    sameSite: 'strict',
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
}

export const validateJwtConfig = () => {
    if (!process.env.JWT_SECRET?.trim()) throw new Error('Preencha JWT_SECRET no .env.')
    issueToken(1)
}

export const issueToken = (userId) => {
    const duration = process.env.JWT_EXPIRES_IN ?? '1h'
    const expiresIn = /^\d+$/.test(duration) ? Number(duration) : duration
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn, algorithm: 'HS256' })
    const { exp, iat } = jwt.decode(token)
    if (exp <= iat) throw new Error('JWT_EXPIRES_IN deve indicar uma duração positiva em segundos ou com unidade.')
    return { token, maxAge: (exp - iat) * 1000 }
}

export const verifyToken = (token) => {
    if (!token) throw new HttpError(401, 'Token ausente.')
    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
        if (!Number.isInteger(id) || id < 1) throw new Error('Usuário inválido.')
        return id
    } catch (error) {
        throw new HttpError(401, error.name === 'TokenExpiredError' ? 'Token expirado.' : 'Token inválido.')
    }
}
