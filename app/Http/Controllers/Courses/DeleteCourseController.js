import CourseService from '../../../Services/CourseService.js'
import { noContent } from '../../../../utils/controllerResponse.js'

export default {
    method: 'delete', path: '/courses/:id',
    handle: noContent(({ params: { id } }) => CourseService.remove(id)),
}
