import AddressService from '../../../Services/AddressService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'get', path: '/me/addresses',
    handle: json(({ userId }) => AddressService.list(userId)),
}
