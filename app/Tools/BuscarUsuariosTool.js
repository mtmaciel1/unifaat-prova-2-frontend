import { z } from 'zod'
import SearchService from '../Services/SearchService.js'
import { createTool } from '../../utils/tool.js'

export default createTool({
    name: 'buscar_usuarios',
    description: 'Procura usuários cadastrados no portal pelo nome ou pelo e-mail, tolerando erros de digitação '
        + '(busca no Elasticsearch). Devolve id, nome e e-mail, nunca a senha. '
        + 'Use quando a pergunta citar uma pessoa ou parte de um nome ou e-mail, como "quem é a Ana?" ou '
        + '"existe alguém chamado Bruno?". Não use para listar cursos (use listar_cursos) '
        + 'nem para ler conversas do chat (use ultimas_mensagens_da_sala).',
    input: {
        termo: z.string().trim().min(1).max(120).describe('Nome, parte do nome ou e-mail da pessoa procurada.'),
        pagina: z.number().int().min(1).optional().describe('Página do resultado, começando em 1. Padrão: 1.'),
    },
    handle: ({ termo, pagina }) => SearchService.searchUsers({ q: termo, page: pagina ?? 1, limit: 10 }),
})
