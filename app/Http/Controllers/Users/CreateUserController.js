import UserService from '../../../Services/UserService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'post', path: '/users', isPublic: true,
    handle: json(({ body }) => UserService.create(body), 201),
}
