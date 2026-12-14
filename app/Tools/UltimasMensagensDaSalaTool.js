import { z } from 'zod'
import MessageService from '../Services/MessageService.js'
import { createTool } from '../../utils/tool.js'

export default createTool({
    name: 'ultimas_mensagens_da_sala',
    description: 'Devolve as últimas mensagens do chat de um curso (cada curso é uma sala), da mais antiga para a '
        + 'mais nova, com autor, texto e horário. Use quando perguntarem o que está sendo conversado, o que alguém '
        + 'disse ou qual foi a última mensagem de uma sala. Precisa do id do curso: se souber só o nome, chame '
        + 'listar_cursos antes. Não use para procurar pessoas (use buscar_usuarios) nem para listar cursos.',
    input: {
        curso_id: z.number().int().min(1).describe('Id do curso cuja sala de chat será lida.'),
        quantidade: z.number().int().min(1).max(50).optional().describe('Quantas mensagens devolver, de 1 a 50. Padrão: 20.'),
    },
    handle: ({ curso_id: courseId, quantidade }) => MessageService.lastByRoom(courseId, quantidade ?? 20),
})
