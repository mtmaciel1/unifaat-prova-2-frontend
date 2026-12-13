import UserService from '../../../Services/UserService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'get', path: '/users/:id',
    handle: json(({ userId, params: { id } }) => UserService.get(UserService.requireOwner(id, userId))),
}
