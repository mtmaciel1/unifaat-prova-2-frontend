import EnrollmentService from '../../../Services/EnrollmentService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'get', path: '/me/enrollments',
    handle: json(({ userId }) => EnrollmentService.list(userId)),
}
