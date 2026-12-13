import { unlink } from 'node:fs/promises'
import { join, resolve } from 'node:path'

export const uploadDirectory = resolve(process.env.UPLOAD_DIRECTORY ?? 'storage/uploads')
export const photoPath = (name) => join(uploadDirectory, name)

export const removePhoto = async (name) => {
    if (!name) return
    try {
        await unlink(photoPath(name))
    } catch (error) {
        if (error.code !== 'ENOENT') console.error('Falha ao remover foto antiga:', error.message)
    }
}
