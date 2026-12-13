import AddressService from '../../../Services/AddressService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'put', path: '/addresses/:id',
    handle: json(({ userId, params: { id }, body }) => AddressService.update(userId, id, body)),
}
