# Passagem da Parte 1 para a Parte 2

Comece pela subida no README e use as rotas e os Services abaixo para integrar a Parte 2. O [relatório](relatorio-prova-2.md) lista as pendências do amigo responsável pela segunda metade.

## Subida inicial

1. Clone o repositório do grupo e siga os comandos do [README](../README.md#como-rodar-do-zero), incluindo `migrate` e `seed`.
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
| `GET`, `POST /me/addresses`; `GET`, `PUT`, `DELETE /me/addresses/:id` | Lista e cria para o usuário autenticado. Consulta, atualiza ou exclui o endereço indicado dentro do mesmo escopo. |
| `GET`, `POST /courses`; `GET`, `PUT`, `DELETE /courses/:id` | CRUD de cursos. `GET /courses` paginado. |
| `GET`, `POST /me/enrollments` | Lista do usuário atual; associação recebe `{ "courseIds": [1, 2] }`. |
| `DELETE /me/enrollments/:courseId` | Remove a matrícula do usuário atual nesse curso. |
| `POST /me/photo` | FormData com campo `photo`. Aceita jpg, jpeg, png, gif e webp de até 5 MB. Valida o conteúdo, salva no volume e atualiza o Model. |
| `GET /me/photo` | Retorna a imagem. V4 baixa como blob e revoga as URLs de preview e de resposta no cleanup. |
| `GET /metrics` | Coleta interna no `nodeweb`, bloqueada no Nginx inclusive sob `/api`. |

## Pontos de integração

| Parte 2 | Ponto proposto na Parte 1 |
| --- | --- |
| Cache de usuários e cursos | `app/Services/UserService.js` e `app/Services/CourseService.js`, método `list({ page, limit })`, que delega aos Models. `resources/js/api/users.ts` e `resources/js/pages/users.tsx` são os pontos para propagar o `X-Cache` e exibir o selo. Invalidar as variantes paginadas depois da mutação confirmada. |
| Indexação e reindex | `UserService.create`, `update` e `remove`, compartilhados pelo cadastro, perfil e CRUD. `reindex` deve percorrer todas as páginas da listagem. Cada mutação e o comando usam o dispatcher, com escrita no índice reservada ao job. |
| Identidade no Socket.IO | Reaproveitar `parseCookies(header)` em `utils/parseCookies.js` e `verifyToken(token)` em `utils/authToken.js`. O JWT é `HttpOnly` e o cookie viaja no handshake. Salvar o id verificado em `socket.data.userId`. |
| Permissão de sala | `app/Services/EnrollmentService.js` exporta `isUserEnrolled(userId, courseId)`, que consulta a pivô e resolve para um booleano. Usar nas operações relativas à sala. |
| Migrations de mensagens | Adicionar `database/migrations/005_create_messages.sql`. O Command `migrate` já varre a pasta e registra migrações aplicadas em `schema_migrations`. |
| Métricas | `utils/metrics.js` já exporta `cacheHitsTotal`, `cacheMissesTotal` e `jobsDispatchedTotal`, com nomes Prometheus `cache_hits_total`, `cache_misses_total` e `jobs_dispatched_total`. O último recebe `jobsDispatchedTotal.inc({ job: nome })`. |
| Unidades novas | `createEvent`, `createJob` e `createTool` em `utils/event.js`, `utils/job.js` e `utils/tool.js`. `loadUnits(directory, suffix)` está disponível para os novos loaders. Para MCP, incluir os metadados de schema e descrição no registro mantendo `{ name, handle }` retornado pela fábrica. |
| V8 e V9 | `resources/search.html` e `resources/chat.html` já são entradas vazias do Vite. Adicionar os módulos React e usar `mountProtected` de `resources/js/components/mount.tsx`, `Paginated<T>` e `useDebounce<T>`. |

### Redes e volumes

| Serviço | Rede | Porta no host |
| --- | --- | --- |
| `nginx` | `edge-network` | Sim |
| `nodeweb` | `edge-network`, `data-network` | — |
| `nodecommand` | `data-network` | — |
| `postgres` e `prometheus` | `data-network` | — |
| `grafana` | `edge-network`, `data-network` | Sim |
| `vite-build` e `vite-dev` | `network_mode: none` | — |

`public-volume` recebe o build do Vite e o Nginx monta em `/var/www/public` somente para leitura. Postgres, uploads, Prometheus e Grafana usam volumes nomeados. `postgres_host` é o alias da `data-network` e `nodeweb_metrics:3001` é o alvo do Prometheus. Adicionar o proxy `/socket.io/` ao Nginx quando `nodewebsocket` estiver ativo.

## Validação da Parte 1

Execute as suítes HTTP e de navegador indicadas no README contra um ambiente descartável. Elas usam `http://localhost:8080` por padrão; defina `PART1_BASE_URL` para outra origem local. Endereços usam `name`, `district` e `city`, cursos usam `name` e `professor`, e o multipart envia o campo `photo`. O login usa `URLSearchParams` e o servidor responde com `Set-Cookie`.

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

## Resultados da validação

A validação de 13/12/2026 partiu de volumes novos no projeto Compose descartável `unifaat-parte1-test`. O Grafana usou a porta local 13000 e o Nginx a 18080 nessa execução.

| Verificação | Resultado observado |
| --- | --- |
| `docker compose down -v`, `up -d --build`, `migrate` e `seed` | Os volumes descartáveis foram recriados e o Nginx voltou a servir o build. As quatro migrations foram aplicadas. Reexecutar `migrate` em uma subida já migrada informou banco atualizado; o `seed` voltou a rodar com as duas contas e as matrículas. |
| `npx tsc --noEmit` | Zero erros. |
| `node --test tests/parte-1.test.mjs` | 8 testes aprovados, incluindo escopo de perfil e endereços, paginação e upload. |
| `node --test tests/parte-1.browser.test.mjs` | 8 testes aprovados no Edge, incluindo V1 a V7 e logout. |
| JWT expirado e bcrypt | Um token expirado retornou 401 com mensagem de expiração e `Max-Age=0`. Os dois usuários de demonstração têm hashes bcrypt no Postgres. |
| Persistência da foto | Após reiniciar `nodeweb`, a rota `GET /me/photo` devolveu os mesmos bytes enviados antes do restart. |
| `docker network inspect unifaat-parte1-test_edge-network` | `nginx`, `nodeweb`, `grafana`. |
| `docker network inspect unifaat-parte1-test_data-network` | `nodeweb`, `grafana`, `postgres`, `prometheus`. `nodecommand` está configurado nessa rede e conecta ao banco durante `migrate` e `seed`. |
| Host, Nginx e Node | TCP do host para `127.0.0.1:5432` recusado. Em `nginx`, `nc -w 2 postgres_host 5432` retornou `bad address`. Em `nodeweb`, TCP para `postgres_host:5432` conectou. |
| Prometheus e Grafana | Alvo `http://nodeweb_metrics:3001/metrics` em estado `up`, contadores obrigatórios registrados e coleta HTTP acessível somente pela rede de dados. No Grafana, três painéis provisionados e tráfego positivo em `GET /users`. [Captura do dashboard](evidencias/grafana-parte-1.png). |
| Vite | `/@vite/client` retornou HTTP 200 no loopback do `vite-dev`. Uma edição temporária de `search.html` e a restauração chegaram ao Nginx pelo build em modo watch, com polling para o bind mount do Docker Desktop. |
