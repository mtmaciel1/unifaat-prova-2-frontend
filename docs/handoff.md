# Passagem da Parte 1 para a Parte 2

Use este arquivo como roteiro de aceite. A implementação da Parte 1 e seus testes de integração estão pendentes. Os nomes de Services abaixo são o contrato proposto para ligar as duas partes. Atualize os caminhos e assinaturas com o código efetivamente criado antes do push de passagem.

Na conferência inicial de 13/12/2026, `node --check tests/parte-1.test.mjs` passou e o Git confirmou as regras de ignore. A suíte HTTP encontrou conexão recusada em `localhost:8080`. Sem arquivo Compose, `tsconfig.json` e aplicação, a subida, a tipagem e a validação funcional ficam pendentes.

## Subida inicial

1. Clone o repositório do grupo e siga os comandos do [README](../README.md#execução-prevista-da-parte-1), incluindo `migrate` e `seed`.
2. Use `teste@teste.com` e `teste2@teste.com`, ambos com senha de demonstração `123456`. O seed deve matricular os dois nas mesmas salas para o teste de chat.
3. Execute a [validação](#validação-da-parte-1) antes de acoplar Redis, filas, busca, chat ou MCP.

## Rotas HTTP

O Nginx publica as rotas de aplicação com o prefixo `/api`. O Node as recebe sem esse prefixo. O cookie JWT autentica tudo, exceto login e cadastro públicos. A coleta de métricas é uma rota de infraestrutura exclusiva da rede interna.

| Método e rota no Node | Entrada ou resultado esperado |
| --- | --- |
| `POST /login` | E-mail e senha. JWT com expiração transportado no cookie `auth_token`. Usar `URLSearchParams` na V1. |
| `POST /logout` | Expira `auth_token` com `Max-Age=0` e `Path=/`. |
| `POST /users` | Cria usuário com senha em bcrypt. |
| `GET /users` | Lista paginada de diretório, com `page`, `limit`, `total`, `next` e `data`. |
| `GET`, `PUT`, `DELETE /users/:id` | CRUD do usuário sujeito à autorização. |
| `GET`, `PUT /me` | Lê ou edita o perfil identificado pelo token. |
| `GET`, `POST /addresses`; `GET`, `PUT`, `DELETE /addresses/:id` | CRUD de endereços sujeito à autorização, com escopo por dono. |
| `GET`, `POST /me/addresses`; `PUT`, `DELETE /me/addresses/:id` | Lista e cria para o usuário autenticado. Atualiza ou exclui o endereço indicado dentro do mesmo escopo. |
| `GET`, `POST /courses`; `GET`, `PUT`, `DELETE /courses/:id` | CRUD de cursos. `GET /courses` paginado. |
| `GET`, `POST /me/enrollments` | Lista do usuário atual; associação recebe `{ "courseIds": [1, 2] }`. |
| `DELETE /me/enrollments/:courseId` | Remove a matrícula do usuário atual nesse curso. |
| `POST /me/photo` | FormData com campo `photo` proposto. Aceita jpg, jpeg, png, gif e webp. Salva no volume e atualiza o Model. |
| `GET /me/photo` | Retorna a imagem. V4 baixa como blob e revoga as URLs de preview e de resposta no cleanup. |
| `GET /metrics` | Coleta interna no `nodeweb`, bloqueada no Nginx inclusive sob `/api`. |

## Pontos de integração

| Parte 2 | Ponto proposto na Parte 1 |
| --- | --- |
| Cache de usuários e cursos | `app/Services/UserService.js` e `CourseService.js`, método `list({ page, limit })`. Preservar o formato paginado e invalidar as chaves depois da mutação confirmada. |
| Indexação e reindex | `UserService.create`, `update` e `remove`, compartilhados pelo cadastro, perfil e CRUD. `reindex` deve percorrer todas as páginas da listagem. Cada mutação e o comando usam o dispatcher, com escrita no índice reservada ao job. |
| Identidade no Socket.IO | Reaproveitar a função de leitura e verificação do cookie/JWT, usada por `ParseCookiesMiddleware` e `AuthMiddleware`. A Parte 2 recebe `userId` verificado em `socket.data`. |
| Permissão de sala | `app/Services/EnrollmentService.js`, `isUserEnrolled(userId, courseId)` proposto. Consultar a pivô e usar como condição de entrada e de operações relativas à sala. |
| Métricas | Exportar contadores em `utils/metrics.js`. Usar `cacheHitsTotal`, `cacheMissesTotal` e `jobsDispatchedTotal` como nomes propostos dos exports. As métricas Prometheus se chamam `cache_hits_total`, `cache_misses_total` e `jobs_dispatched_total`, esta com label `job`. |
| Unidades novas | O grupo prevê `createEvent`, `createJob` e `createTool` em `utils/`. As fábricas validam `name` e `handle`; combinar a representação dos metadados MCP com o loader para preservar schema e descrição. |
| V8 e V9 | Entradas Vite `search.html` e `chat.html`, com o cliente Axios, Header, tipos de paginação e hook `useDebounce<T>` reaproveitáveis. Confirmar entradas e caminhos no config. |

### Redes e volumes previstos

| Serviço | Rede | Porta no host |
| --- | --- | --- |
| `nginx` | `edge-network` | Sim |
| `nodeweb` | `edge-network`, `data-network` | — |
| `nodecommand` | `data-network` | — |
| `postgres` e `prometheus` | `data-network` | — |
| `grafana` | `edge-network`, `data-network` | Sim |
| Vite build e Vite HMR | `network_mode: none` ou configuração equivalente que não os ligue às redes do projeto | — |

`public-volume` recebe o build do Vite e é montado somente para leitura no Nginx em `/var/www/public`. Nomear os volumes de Postgres, uploads, Prometheus e Grafana. Manter `postgres_host` como alias na rede de dados para os testes do enunciado. Confirmar nomes e portas efetivos no Compose.

## Validação da Parte 1

Execute a suíte `node --test tests/parte-1.test.mjs` contra um ambiente descartável. O padrão é `http://localhost:8080`; defina `PART1_BASE_URL` para outra origem local. A suíte usa campos `name`, `district` e `city` em endereços, `name` e `professor` em cursos, e `photo` para o formulário de upload. Ajuste os testes junto com o contrato se a implementação adotar outros nomes. O login parte de `URLSearchParams`; a configuração padrão espera `Set-Cookie`. Caso a V1 grave o token no navegador, execute com `PART1_COOKIE_MODE=client` e verifique o cookie também pelo DevTools.

| Verificação | Procedimento e resultado esperado |
| --- | --- |
| Recriação limpa | Em projeto Compose isolado e descartável, apagar os próprios volumes, subir com `docker compose up -d --build`, rodar `migrate` e `seed`. Confirmar com `docker compose ps`, logs e requisições ao Nginx que o site saiu do volume. Repetir `migrate` e `seed` para pegar duplicação ou erro de reexecução. |
| Tipagem | Rodar `npx --no-install tsc --noEmit` onde as dependências estiverem instaladas. Conferir `strict`, ausência de `any`, tipos por entidade, tipos derivados, APIs tipadas, `Paginated<T>`, `useAxios<T>` e `useDebounce<T>`. |
| Fontes e loaders | Inspecionar ESM nomeado e default, imports, convenções da seção 8.1, uma unit por arquivo e Services compartilhados. Adicionar uma unit temporária e validar descoberta com loader, sem editar entrypoint. Retirar a unit após o teste. |
| API | Rodar a suíte para cadastro, login/logout, token ausente/inválido, paginação, perfil, endereços, cursos, vínculos e foto. Testar separadamente expiração esperando um JWT de duração curta e checar 401 com mensagem de expiração. Conferir no banco que a senha de teste é hash bcrypt e que a pivô impede duplicação e aponta para os registros válidos. |
| V1 · Login e cadastro | Testar credencial inválida, cadastro de e-mail novo, login válido e redirecionamento para a lista. Inspecionar atributos do cookie, ausência de JWT nos storages e logout. Abrir outra view sem sessão e repetir com sessão expirada. |
| V2 · Usuários | Popular mais que uma página. Avançar e voltar, checar botão desabilitado no fim e em primeira página, e os estados de carregamento, erro e sucesso. |
| V3 · Perfil | Abrir e checar foco via `useRef`; salvar e recarregar. Simular erro da API e confirmar mensagem em tela. |
| V4 · Foto | Escolher arquivo inválido, obter preview de um PNG válido, enviar, recarregar a página e confirmar o download do blob. Reiniciar o serviço e confirmar persistência no volume. |
| V5 · Endereços | Criar, editar e excluir um endereço. Entrar com a segunda conta e confirmar a separação. |
| V6 · Cursos | Criar, ler, editar e excluir curso; confirmar validação de formulário e reutilização de componentes e hook. |
| V7 · Matrícula | Marcar dois cursos, salvar e recarregar; desmarcar um, salvar e conferir que o outro permanece. |
| Efeitos e chamadas | No DevTools, limitar a rede e navegar durante uma chamada para conferir cancelamento no cleanup. Revisar a centralização das chamadas em `resources/js/api/`, um único Axios com `withCredentials`, handlers nomeados e ausência de `Authorization` manual. |
| Redes | Rodar `docker network inspect` com os nomes efetivos. `nc -zv localhost 5432` no host deve falhar. Dentro do Nginx `nc -zvw 3 postgres_host 5432` deve falhar; dentro de `nodeweb`, deve conectar. Se a imagem não tiver `nc`, documentar o equivalente usado no mesmo container. |
| Prometheus e Grafana | Conferir alvo de scrape UP pela rede de dados, bloquear `/metrics` e `/api/metrics` no Nginx, gerar 2xx e 4xx, aguardar scrape e observar a série por rota e a taxa de erro no Grafana. Confirmar os três painéis e os três contadores no endpoint interno. |
| Git | Conferir `git status`, commits com autoria correta, repositório público e ausência de `.env`, `node_modules` e `public/` na árvore versionada. Anotar a revisão testada e enviar ao colega após subir e validar a Parte 1. |
