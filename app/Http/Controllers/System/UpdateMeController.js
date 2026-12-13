import UserService from '../../../Services/UserService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'put', path: '/me',
    handle: json(({ userId, body }) => UserService.update(userId, body)),
}
