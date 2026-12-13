import CourseService from '../../../Services/CourseService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'get', path: '/courses',
    handle: json(({ query }) => CourseService.list(query)),
}
