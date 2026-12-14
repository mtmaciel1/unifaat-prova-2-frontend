import bcrypt from 'bcrypt'
import UserModel from '../Models/UserModel.js'
import CacheService from './CacheService.js'
import HttpError from '../../utils/HttpError.js'
import { one, translateError } from '../../utils/records.js'
import { email, password, patchFields, positiveInteger, text } from '../../utils/validation.js'
import { removePhoto } from '../../utils/photoStorage.js'

const getUser = one('Usuário não encontrado.')
const duplicateEmail = translateError('23505', 409, 'Esse e-mail já está cadastrado.')
const validators = { name: (value) => text(value, 'o nome'), email, password }
const invalidateList = CacheService.forgetAfter('users')

const requireOwner = (id, actorId) => {
    const userId = positiveInteger(id)
    if (userId !== actorId) throw new HttpError(403, 'Você só pode acessar o próprio perfil por esta rota.')
    return userId
}

const create = async (body, db) => {
    const name = validators.name(body?.name)
    const normalizedEmail = email(body?.email)
    const plaintext = password(body?.password)
    try {
        const hash = await bcrypt.hash(plaintext, 12)
        return await UserModel.create({ name, email: normalizedEmail, password: hash }, db).then(getUser).then(invalidateList)
    } catch (error) {
        return duplicateEmail(error)
    }
}

const update = async (id, body) => {
    const { password: plaintext, ...fields } = patchFields(body, validators)
    try {
        const hash = plaintext === undefined ? undefined : await bcrypt.hash(plaintext, 12)
        return await UserModel.update(id, { ...fields, password: hash }).then(getUser).then(invalidateList)
    } catch (error) {
        return duplicateEmail(error)
    }
}

const remove = async (id) => {
    const { photo } = await UserModel.remove(id).then(getUser)
    await removePhoto(photo)
    await CacheService.forget('users')
}

export default {
    list: UserModel.list,
    listCached: (query) => CacheService.remember(CacheService.listKey('users', query), () => UserModel.list(query)),
    create,
    get: (id) => UserModel.get(id).then(getUser),
    update,
    remove,
    requireOwner,
}