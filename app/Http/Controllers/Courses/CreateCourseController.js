import CourseService from '../../../Services/CourseService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'post', path: '/courses',
    handle: json(({ body }) => CourseService.create(body), 201),
}
