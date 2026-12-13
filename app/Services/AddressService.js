import AddressModel from '../Models/AddressModel.js'
import { all, one } from '../../utils/records.js'
import { patchFields, positiveInteger, text } from '../../utils/validation.js'

const getAddress = one('Endereço não encontrado.')
const validators = {
    name: (value) => text(value, 'o endereço'),
    district: (value) => text(value, 'o bairro'),
    city: (value) => text(value, 'a cidade'),
}

export default {
    list: (userId) => AddressModel.list(userId).then(all),
    get: (userId, id) => AddressModel.get(userId, positiveInteger(id)).then(getAddress),
    create: (userId, body) => AddressModel.create(userId, {
        name: validators.name(body?.name),
        district: validators.district(body?.district),
        city: validators.city(body?.city),
    }).then(getAddress),
    update: (userId, id, body) => AddressModel.update(userId, positiveInteger(id), patchFields(body, validators)).then(getAddress),
    remove: (userId, id) => AddressModel.remove(userId, positiveInteger(id)).then(getAddress),
}
