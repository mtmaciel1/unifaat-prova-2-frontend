# Prova 2 · Frontend · UNIFAAT 2026.2

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | Matheus de Paula | 6325065 | https://github.com/mtmaciel1 | Redis (cache-aside e selo na V2), RabbitMQ e workers por fila, Elasticsearch (busca, reindex e V8), chat com Socket.IO (V9), servidor MCP, testes finais, documentação e PR. |
| 2 | Nicolas De Jesus Silva | 6325171 | https://github.com/NxcolasDev | Base Docker e redes, API com autenticação por cookie e rotas `/me`, modelo de dados, upload, observabilidade (Prometheus e Grafana), tipagem e telas V1 a V7. |

## Tema

Portal acadêmico em que alunos se cadastram, mantêm seus endereços, se matriculam em cursos e conversam no chat de cada curso. Entidades: `User`, `Address`, `Course`, `Enrollment` e `Message`. Relação 1×N: `User` → `Address`. Relação N×N: `User` ↔ `Course` pela pivot `Enrollment`. Imagem: campo `photo` da entidade `User`.

## Como rodar (do zero)

Pré-requisito: Docker com Compose v2.

```sh
git clone https://github.com/mtmaciel1/unifaat-prova-2-frontend.git
cd unifaat-prova-2-frontend
cp .env.example .env
docker compose up -d --build
docker compose run --rm nodecommand node _command.js migrate
docker compose run --rm nodecommand node _command.js seed
docker compose run --rm nodecommand node _command.js reindex
```

No PowerShell, troque o `cp` por `Copy-Item .env.example .env`.

Variáveis do `.env` que **precisam ser preenchidas** antes do `up`, cada uma com um valor diferente: `JWT_SECRET`, `POSTGRES_PASSWORD`, `RABBITMQ_PASSWORD` e `GRAFANA_ADMIN_PASSWORD`. As demais já vêm com valor padrão. Para HTTP local, mantenha `COOKIE_SECURE=false`.

O Elasticsearch leva cerca de um minuto para ficar saudável, e o `up` espera por ele. O `migrate` aplica as cinco migrations, o `seed` cria os dados de demonstração e o `reindex` despacha um `SyncElasticJob` por usuário para montar o índice de busca. Se uma porta do host já estiver ocupada, ajuste `APP_PORT`, `GRAFANA_PORT` ou `MCP_PORT` no `.env`.

## Endereços

| O que | URL |
| --- | --- |
| Aplicação (Nginx) | http://localhost:8080 |
| Grafana | http://localhost:3000 (usuário `admin`, senha `GRAFANA_ADMIN_PASSWORD` do `.env`), dashboard **Acadêmico \| Observabilidade** |
| Painel do RabbitMQ | não publicado: o RabbitMQ fica só na `data-network` |
| Servidor MCP | http://localhost:3003/mcp |

## Usuário de teste

E-mail: `teste@teste.com` · Senha: `123456`

Segunda conta, para testar o chat em duas abas: `teste2@teste.com` · Senha: `123456`. As duas estão matriculadas em Arquitetura Web e Banco de Dados, que são as salas do chat.

## Como provar cada servidor

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| Redes (fronteira e dados) | `docker network inspect unifaat-prova-2-frontend_edge-network` e `..._data-network` | containers de cada rede, iguais à tabela do briefing ([saída](#redes)) |
| Banco escondido | `nc -zv localhost 5432` (Windows: `curl -v telnet://localhost:5432`) | recusa; o mesmo vale para 9200 e 6379 |
| Nginx sem acesso aos dados | `docker compose exec nginx nc -zv -w 2 postgres_host 5432` | `bad address` |
| `nodeweb` como ponte | `docker compose exec nodeweb nc -zv -w 2 postgres_host 5432` | `succeeded` |
| Volume de estáticos | `docker compose down -v && docker compose up -d --build` | o site volta sozinho |
| Fila e worker | `docker compose logs nodeworker-sync-elastic nodeworker-save-message` | `SyncElasticJob concluído` e `SaveMessageJob concluído` ([saída](#workers)) |
| Websocket | duas abas logadas (contas diferentes) na mesma sala do Chat | mensagem, lista de online e "digitando…" nas duas ([print](#chat-em-duas-abas)) |
| Elasticsearch | tela **Busca** com `brunno` (erro de digitação) | encontra Bruno de Teste |
| Cache Redis | abrir **Usuários** e apertar F5; ou `curl -i` na listagem duas vezes | selo e cabeçalho `X-Cache: MISS` e depois `HIT`; volta a `MISS` após editar um usuário |
| MCP | `curl` do `tools/list` (abaixo) | as 3 Tools ([saída](#mcp)) |
| Observabilidade | painel do Grafana | gráficos com tráfego, erros e acerto do cache ([print](#grafana)) |

Para o `curl` do cache, entre pelo navegador, copie o valor do cookie `auth_token` (DevTools → Application → Cookies) e rode duas vezes:

```sh
curl -i -s http://localhost:8080/api/users -H "Cookie: auth_token=VALOR_DO_COOKIE" | grep -i x-cache
```

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## O que não ficou pronto

Nada.

## Telas

| Tela | Arquivo | O que faz |
| --- | --- | --- |
| V1 | `login.html` | Login e cadastro. |
| V2 | `users.html` | Lista paginada de usuários com selo `Cache HIT` ou `Cache MISS`, lido do cabeçalho `X-Cache`. |
| V3 | `profile.html` | Edição do perfil pelo `/me`. |
| V4 | `photo.html` | Upload da foto com preview. |
| V5 | `addresses.html` | CRUD dos meus endereços. |
| V6 | `courses.html` | CRUD de cursos. |
| V7 | `enrollments.html` | Matrícula com checkboxes (N×N). |
| V8 | `search.html` | Busca no Elasticsearch com debounce de 300 ms e tolerância a erro de digitação. |
| V9 | `chat.html` | Chat em tempo real por curso, com usuários online e "digitando…". |

## Servidores

- **Redis:** cache-aside em `GET /users` e `GET /courses`, com chave por página e limite, TTL de `CACHE_TTL` segundos e invalidação em cadastro, edição e exclusão. A resposta traz `X-Cache: HIT` ou `MISS` e incrementa `cache_hits_total` e `cache_misses_total`.
- **RabbitMQ e workers:** `utils/dispatch.js` envia `{ job, payload }` para a fila e incrementa `jobs_dispatched_total`. Cada fila tem o seu container: `nodeworker-save-message` executa o `SaveMessageJob` e `nodeworker-sync-elastic` executa o `SyncElasticJob`.
- **Elasticsearch:** índice `users` com `id`, `name` e `email`, nunca a senha. Só o `SyncElasticJob` escreve nele. `GET /search/users?q=` exige o cookie e usa `multi_match` com `fuzziness`.
- **Websocket:** `_websocket.js` autentica o handshake pelo cookie `auth_token` e guarda o usuário em `socket.data.userId`. Os três Events (`chat:join`, `chat:message`, `chat:typing`) publicam no exchange fanout `chat-exchange`; cada servidor consome a própria fila dinâmica. A mensagem é gravada pelo worker, nunca pelo Event.
- **MCP:** `_mcp.js` registra as Tools `buscar_usuarios`, `listar_cursos` e `ultimas_mensagens_da_sala`, que reaproveitam `SearchService`, `CourseService` e `MessageService`. Para conectar no VS Code, o repositório já traz `.vscode/mcp.json`.

## Evidências

### Containers

Saída de `docker compose ps` após a subida do zero: [containers.txt](docs/evidencias/containers.txt). Só `nginx` (8080), `grafana` (3000) e `nodemcp` (3003) publicam portas.

### Redes

Comandos da seção 7.1 do briefing, executados após `docker compose down -v` e `up -d --build`. O host de teste é Windows; como o Git Bash não traz `nc`, o teste do host usou `curl telnet://`. No Linux ou macOS, o equivalente é `nc -zv localhost 5432`. Arquivo completo: [rede.txt](docs/evidencias/rede.txt).

```text
## 1. docker network inspect (containers em cada rede)

$ docker network inspect unifaat-prova-2-frontend_edge-network --format '{{range .Containers}}{{println .Name}}{{end}}'

unifaat-prova-2-frontend-grafana-1
unifaat-prova-2-frontend-nginx-1
unifaat-prova-2-frontend-nodemcp-1
unifaat-prova-2-frontend-nodeweb-1
unifaat-prova-2-frontend-nodewebsocket-1

$ docker network inspect unifaat-prova-2-frontend_data-network --format '{{range .Containers}}{{println .Name}}{{end}}'

unifaat-prova-2-frontend-elasticsearch-1
unifaat-prova-2-frontend-grafana-1
unifaat-prova-2-frontend-nodemcp-1
unifaat-prova-2-frontend-nodeweb-1
unifaat-prova-2-frontend-nodewebsocket-1
unifaat-prova-2-frontend-nodeworker-save-message-1
unifaat-prova-2-frontend-nodeworker-sync-elastic-1
unifaat-prova-2-frontend-postgres-1
unifaat-prova-2-frontend-prometheus-1
unifaat-prova-2-frontend-rabbitmq-1
unifaat-prova-2-frontend-redis-1

## 2. Host -> portas de dados (devem RECUSAR)
$ curl -sv --max-time 3 telnet://localhost:5432
* connect to ::1 port 5432 from :: port 58013 failed: Connection refused
* connect to 127.0.0.1 port 5432 from 0.0.0.0 port 58014 failed: Connection refused
$ curl -sv --max-time 3 telnet://localhost:9200
* connect to ::1 port 9200 from :: port 58015 failed: Connection refused
* connect to 127.0.0.1 port 9200 from 0.0.0.0 port 58016 failed: Connection refused
$ curl -sv --max-time 3 telnet://localhost:6379
* connect to ::1 port 6379 from :: port 58017 failed: Connection refused
* connect to 127.0.0.1 port 6379 from 0.0.0.0 port 58018 failed: Connection refused

## 3. Nginx -> Postgres (deve FALHAR)
$ docker compose exec nginx nc -zv -w 2 postgres_host 5432
nc: bad address 'postgres_host'

## 4. nodeweb -> Postgres (deve CONECTAR)
$ docker compose exec nodeweb nc -zv -w 2 postgres_host 5432
Connection to postgres_host (172.19.0.3) 5432 port [tcp/*] succeeded!
```

O `nodecommand` não aparece no `inspect` porque só existe enquanto um comando roda (`docker compose run --rm`); ele é declarado apenas na `data-network`. Os containers do Vite usam `network_mode: none` e não entram em nenhuma das duas redes.

### Workers

Logs dos dois workers depois de editar o perfil (dispara `SyncElasticJob`) e enviar uma mensagem no chat (dispara `SaveMessageJob`). Arquivo completo: [workers.txt](docs/evidencias/workers.txt).

```text
nodeworker-save-message-1  | Worker ouvindo a fila save-message. Jobs carregados: SaveMessageJob, SyncElasticJob.
nodeworker-save-message-1  | [save-message] SaveMessageJob concluído {"courseId":1,"userId":1,"text":"Mensagem de teste do README","createdAt":"2026-12-14T22:06:18.995Z"}
nodeworker-sync-elastic-1  | Worker ouvindo a fila sync-elastic. Jobs carregados: SaveMessageJob, SyncElasticJob.
nodeworker-sync-elastic-1  | [sync-elastic] SyncElasticJob concluído {"userId":1}
```

### Chat em duas abas

Duas contas na sala Arquitetura Web, com a lista de online e as mensagens chegando nas duas janelas.

![Chat com duas abas](docs/evidencias/chat-duas-abas.png)

### MCP

`tools/list` (saída completa em [mcp-tools-list.txt](docs/evidencias/mcp-tools-list.txt)):

```sh
curl -s -X POST http://localhost:3003/mcp -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

```text
event: message
data: {"result":{"tools":[ ... 3 tools ... ]},"jsonrpc":"2.0","id":1}

Resumo das tools devolvidas (nome, argumentos e description):

- buscar_usuarios(termo: string, pagina?: integer)
  Procura usuários cadastrados no portal pelo nome ou pelo e-mail, tolerando erros de digitação (busca no Elasticsearch). Devolve id, nome e e-mail, nunca a senha. Use quando a pergunta citar uma pessoa ou parte de um nome ou e-mail, como "quem é a Ana?" ou "existe alguém chamado Bruno?". Não use para listar cursos (use listar_cursos) nem para ler conversas do chat (use ultimas_mensagens_da_sala).

- listar_cursos(pagina?: integer)
  Lista os cursos do catálogo do portal, com id, nome e docente, em páginas de até 20 cursos. Use quando perguntarem quais cursos existem, quem dá aula em um curso, ou quando precisar descobrir o id de um curso antes de ler o chat dele. Não use para procurar pessoas (use buscar_usuarios) nem para ler mensagens (use ultimas_mensagens_da_sala).

- ultimas_mensagens_da_sala(curso_id: integer, quantidade?: integer)
  Devolve as últimas mensagens do chat de um curso (cada curso é uma sala), da mais antiga para a mais nova, com autor, texto e horário. Use quando perguntarem o que está sendo conversado, o que alguém disse ou qual foi a última mensagem de uma sala. Precisa do id do curso: se souber só o nome, chame listar_cursos antes. Não use para procurar pessoas (use buscar_usuarios) nem para listar cursos.
```

`tools/call` da Tool `buscar_usuarios` com o termo escrito errado, `brunno` ([mcp-tools-call.txt](docs/evidencias/mcp-tools-call.txt)):

```sh
curl -s -X POST http://localhost:3003/mcp -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_usuarios","arguments":{"termo":"brunno"}}}'
```

```text
event: message
data: {"result":{"content":[{"type":"text","text":"..."}]},"jsonrpc":"2.0","id":2}

Conteúdo do campo text:

{
  "page": 1,
  "limit": 10,
  "total": 1,
  "next": null,
  "data": [
    {
      "id": 2,
      "name": "Bruno de Teste",
      "email": "teste2@teste.com"
    }
  ]
}
```

Pergunta feita à IA (GitHub Copilot, modo Agent, conectado pelo `.vscode/mcp.json`): *"Quais cursos existem no portal e quem é o docente de Banco de Dados?"*. A IA escolheu sozinha a Tool `listar_cursos` do servidor `unifaat-prova-2` e respondeu Pedro Lima.

![IA escolhendo a Tool listar_cursos](docs/evidencias/mcp-ia-escolhe-tool.png)

### Grafana

Dashboard com requisições por rota, taxa de erro e taxa de acerto do cache já alimentada pelo Redis.

![Dashboard do Grafana](docs/evidencias/grafana-parte-2.png)

## Validação

Com a aplicação e os dados de teste rodando, use Node.js 22.12 ou superior para a checagem de tipos e as suítes da Parte 1.

```sh
npm ci
npx tsc --noEmit
npm run test:parte1
npx playwright install chromium
node --test tests/parte-1.browser.test.mjs
```

Os testes usam contas e registros descartáveis. Para usar Edge ou Chrome já instalado, defina `PART1_BROWSER_CHANNEL=msedge` ou `chrome`. Se `APP_PORT` for diferente de 8080, defina `PART1_BASE_URL` com a URL local.

## Outros documentos

- [Arquitetura, entrypoints, redes e caminho do chat](docs/arquitetura.md)
- [Modelo de dados](docs/modelo.md)
- [Passagem da Parte 1 para a Parte 2, rotas e Services](docs/handoff.md)
- [Conferência do enunciado](docs/relatorio-prova-2.md)
