import EnrollmentService from '../../../Services/EnrollmentService.js'
import { noContent } from '../../../../utils/controllerResponse.js'

export default {
    method: 'post', path: '/me/enrollments',
    handle: noContent(({ userId, body }) => EnrollmentService.add(userId, body)),
}
