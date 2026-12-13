import CourseService from '../../../Services/CourseService.js'
import { json } from '../../../../utils/controllerResponse.js'

export default {
    method: 'put', path: '/courses/:id',
    handle: json(({ params: { id }, body }) => CourseService.update(id, body)),
}
