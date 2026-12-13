import UserService from '../../../Services/UserService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'get', path: '/users',
    handle: json(({ query }) => UserService.list(query)),
}
