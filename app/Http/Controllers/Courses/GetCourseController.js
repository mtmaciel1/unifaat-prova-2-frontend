import CourseService from '../../../Services/CourseService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'get', path: '/courses/:id',
    handle: json(({ params: { id } }) => CourseService.get(id)),
}
