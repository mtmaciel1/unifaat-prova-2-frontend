import UserService from '../../../Services/UserService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'get', path: '/me',
    handle: json(({ userId }) => UserService.get(userId)),
}
