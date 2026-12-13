import EnrollmentService from '../../../Services/EnrollmentService.js'
import { noContent } from '../../../../utils/controllerResponse.js'

export default {
    method: 'delete', path: '/me/enrollments/:courseId',
    handle: noContent(({ userId, params: { courseId } }) => EnrollmentService.remove(userId, courseId)),
}
