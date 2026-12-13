import UserService from '../../../Services/UserService.js'
import { noContent } from '../../../../utils/controllerResponse.js'

export default {
    method: 'delete', path: '/users/:id',
    handle: noContent(({ userId, params: { id } }) => UserService.remove(UserService.requireOwner(id, userId))),
}
