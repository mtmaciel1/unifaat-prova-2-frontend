import bcrypt from 'bcrypt'
import UserModel from '../Models/UserModel.js'
import { issueToken } from '../../utils/authToken.js'
import HttpError from '../../utils/HttpError.js'
import { email } from '../../utils/validation.js'

const login = async (body) => {
    const normalizedEmail = email(body?.email)
    const { password } = body ?? {}
    if (typeof password !== 'string' || Buffer.byteLength(password) > 72) {
        throw new HttpError(401, 'E-mail ou senha incorretos.')
    }
    const { rows: [user] } = await UserModel.findCredentials(normalizedEmail)
    if (!user || !await bcrypt.compare(password, user.password)) {
        throw new HttpError(401, 'E-mail ou senha incorretos.')
    }
    return issueToken(user.id)
}

export default { login }
