import multer from 'multer'
import PhotoService from '../../../Services/PhotoService.js'
import { json } from '../../../../utils/controllerResponse.js'

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 } })

export default {
    method: 'post', path: '/me/photo', middleware: [upload.single('photo')],
    handle: json(({ userId, file }) => PhotoService.save(userId, file)),
}
