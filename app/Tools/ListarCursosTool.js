import { z } from 'zod'
import CourseService from '../Services/CourseService.js'
import { createTool } from '../../utils/tool.js'

export default createTool({
    name: 'listar_cursos',
    description: 'Lista os cursos do catálogo do portal, com id, nome e docente, em páginas de até 20 cursos. '
        + 'Use quando perguntarem quais cursos existem, quem dá aula em um curso, ou quando precisar descobrir '
        + 'o id de um curso antes de ler o chat dele. Não use para procurar pessoas (use buscar_usuarios) '
        + 'nem para ler mensagens (use ultimas_mensagens_da_sala).',
    input: {
        pagina: z.number().int().min(1).optional().describe('Página da listagem, começando em 1. Padrão: 1.'),
    },
    handle: ({ pagina }) => CourseService.list({ page: pagina ?? 1, limit: 20 }),
})
