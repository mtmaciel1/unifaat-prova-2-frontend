import { randomUUID } from 'node:crypto'
import { mkdir, open, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { fileTypeFromBuffer } from 'file-type'
import UserModel from '../Models/UserModel.js'
import CacheService from './CacheService.js'
import { transaction } from '../../utils/database.js'
import HttpError from '../../utils/HttpError.js'
import { photoPath, removePhoto, uploadDirectory } from '../../utils/photoStorage.js'
import { one } from '../../utils/records.js'

const findUser = one('Usuário não encontrado.')
const formats = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' }

const save = async (userId, file) => {
    const extension = extname(file?.originalname ?? '').slice(1).toLowerCase()
    if (!Object.hasOwn(formats, extension)) throw new HttpError(415, 'Escolha uma foto JPG, JPEG, PNG, GIF ou WebP.')
    const detected = await fileTypeFromBuffer(file.buffer).catch(() => undefined)
    if (detected?.mime !== formats[extension]) throw new HttpError(415, 'O conteúdo da foto é incompatível com a extensão.')
    const name = `${randomUUID()}.${extension}`
    try {
        await mkdir(uploadDirectory, { recursive: true })
        const previous = await transaction(async (db) => {
            const { photo } = await UserModel.lock(userId, db).then(findUser)
            await writeFile(photoPath(name), file.buffer, { flag: 'wx' })
            await UserModel.setPhoto(userId, name, db)
            return photo
        })
        await removePhoto(previous)
        await CacheService.forget('users')
        return { photo: name }
    } catch (error) {
        await removePhoto(name)
        throw error
    }
}

const get = async (userId) => {
    const { photo } = await UserModel.get(userId).then(findUser)
    if (!photo) throw new HttpError(404, 'Nenhuma foto cadastrada.')
    try {
        const handle = await open(photoPath(photo))
        return { stream: handle.createReadStream(), mime: formats[extname(photo).slice(1)] }
    } catch (error) {
        if (error.code === 'ENOENT') throw new HttpError(404, 'Foto não encontrada.')
        throw error
    }
}

export default { save, get }
