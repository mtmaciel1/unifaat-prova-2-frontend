import AddressService from '../../../Services/AddressService.js'
import { noContent } from '../../../../utils/controllerResponse.js'

export default {
    method: 'delete', path: '/me/addresses/:id',
    handle: noContent(({ userId, params: { id } }) => AddressService.remove(userId, id)),
}
