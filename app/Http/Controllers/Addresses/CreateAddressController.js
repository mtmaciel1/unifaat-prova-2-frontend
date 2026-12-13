import AddressService from '../../../Services/AddressService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'post', path: '/addresses',
    handle: json(({ userId, body }) => AddressService.create(userId, body), 201),
}
