import SearchService from '../../../Services/SearchService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'get', path: '/search/users',
    handle: json(({ query }) => SearchService.searchUsers(query)),
}