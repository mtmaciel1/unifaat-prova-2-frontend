import CourseModel from '../Models/CourseModel.js'
import { one } from '../../utils/records.js'
import { patchFields, positiveInteger, text } from '../../utils/validation.js'

const getCourse = one('Curso não encontrado.')
const validators = {
    name: (value) => text(value, 'o nome do curso'),
    professor: (value) => text(value, 'o nome do docente'),
}

export default {
    list: CourseModel.list,
    get: (id) => CourseModel.get(positiveInteger(id)).then(getCourse),
    create: (body) => CourseModel.create({
        name: validators.name(body?.name),
        professor: validators.professor(body?.professor),
    }).then(getCourse),
    update: (id, body) => CourseModel.update(positiveInteger(id), patchFields(body, validators)).then(getCourse),
    remove: (id) => CourseModel.remove(positiveInteger(id)).then(getCourse),
}
