import AddressService from '../../../Services/AddressService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'get', path: '/addresses/:id',
    handle: json(({ userId, params: { id } }) => AddressService.get(userId, id)),
}
