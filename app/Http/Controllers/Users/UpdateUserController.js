import UserService from '../../../Services/UserService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'put', path: '/users/:id',
    handle: json(({ userId, params: { id }, body }) => UserService.update(UserService.requireOwner(id, userId), body)),
}
