# Arquitetura

O diagrama segue o `docker-compose.yml`: cada caixa é um serviço do Compose e cada seta é uma conexão real.

```mermaid
flowchart LR
    Browser[Navegador]
    IA[IA ou harness MCP]

    subgraph Edge[edge-network · fronteira]
        Nginx[nginx :8080 publicada]
    end

    subgraph Bridge[edge-network e data-network · ponte]
        Web[nodeweb · _web.js · Controllers e Middlewares]
        WS[nodewebsocket · _websocket.js · Events]
        MCP[nodemcp · _mcp.js · Tools · :3003 publicada]
        Grafana[grafana :3000 publicada]
    end

    subgraph Data[data-network interna · sem portas publicadas]
        Command[nodecommand · _command.js · Commands]
        WSave[nodeworker-save-message · _worker.js --queue=save-message · Jobs]
        WSync[nodeworker-sync-elastic · _worker.js --queue=sync-elastic · Jobs]
        Postgres[(postgres)]
        Redis[(redis)]
        Rabbit[(rabbitmq)]
        Elastic[(elasticsearch)]
        Prom[prometheus]
    end

    subgraph Vite[network_mode none]
        Build[vite-build · build em modo watch]
        Dev[vite-dev · HMR em loopback]
    end

    Static[(public-volume)]
    Uploads[(uploads-volume)]

    Browser -->|HTTP| Nginx
    Browser -->|dashboards| Grafana
    IA -->|POST /mcp| MCP
    Build -->|escreve| Static
    Static -->|somente leitura| Nginx
    Nginx -->|/api/ sem prefixo| Web
    Nginx -->|/socket.io/| WS
    Web --> Postgres
    Web -->|cache-aside| Redis
    Web -->|busca| Elastic
    Web -->|SyncElasticJob| Rabbit
    Web --- Uploads
    Command --> Postgres
    Command -->|reindex| Rabbit
    MCP --> Postgres
    MCP --> Elastic
    Rabbit -->|fila save-message| WSave
    Rabbit -->|fila sync-elastic| WSync
    WSave --> Postgres
    WSync --> Postgres
    WSync --> Elastic
    Prom -->|nodeweb_metrics:3001| Web
    Prom -->|nodewebsocket_metrics:3001| WS
    Grafana --> Prom
```

## Entrypoints e unidades de execução

| Entrypoint | Container | Unidade | Loader |
| --- | --- | --- | --- |
| `_web.js` | `nodeweb` | Controllers e Middlewares em `app/Http` | `loadControllers` |
| `_websocket.js` | `nodewebsocket` | Events em `app/Events/Chat` (`chat:join`, `chat:message`, `chat:typing`) | `loadEvents` |
| `_worker.js --queue=...` | `nodeworker-save-message`, `nodeworker-sync-elastic` | Jobs em `app/Jobs` (`SaveMessageJob`, `SyncElasticJob`) | `loadJobs` |
| `_command.js` | `nodecommand` | Commands em `app/Commands` (`migrate`, `seed`, `reindex`) | `loadCommands` |
| `_mcp.js` | `nodemcp` | Tools em `app/Tools` (`buscar_usuarios`, `listar_cursos`, `ultimas_mensagens_da_sala`) | `loadTools` |

Os loaders varrem as pastas: para adicionar uma unidade basta criar o arquivo. Toda regra de negócio fica em `app/Services`, reaproveitada por Controllers, Events, Jobs, Commands e Tools.

## Caminho de uma mensagem do chat

```mermaid
sequenceDiagram
    participant A as Navegador A
    participant WS as nodewebsocket
    participant EX as chat-exchange (fanout)
    participant Q as fila dinâmica do servidor
    participant B as Navegadores da sala
    participant SM as fila save-message
    participant W as nodeworker-save-message
    participant PG as Postgres

    A->>WS: chat:message com courseId e text, JWT do cookie no handshake
    WS->>EX: publica room, event e data
    EX->>Q: copia para a fila exclusiva de cada servidor websocket
    Q->>B: io.to(room).emit('chat:message')
    WS->>SM: dispatch SaveMessageJob
    SM->>W: consome o Job
    W->>PG: MessageService.save
```

O Event não grava no banco: ele publica no exchange e despacha o Job. Só o worker da fila `save-message` persiste a mensagem. Do mesmo jeito, só o `SyncElasticJob` escreve no índice `users`; cadastro, edição, exclusão e o `reindex` apenas despacham o Job.

## Redes e portas

| Container | `edge-network` | `data-network` | Porta publicada |
| --- | --- | --- | --- |
| `nginx` | sim | não | 8080 |
| `vite-build`, `vite-dev` | não | não | não |
| `nodeweb`, `nodewebsocket` | sim | sim | não |
| `nodemcp` | sim | sim | 3003 |
| `nodeworker-save-message`, `nodeworker-sync-elastic`, `nodecommand` | não | sim | não |
| `postgres`, `rabbitmq`, `elasticsearch`, `redis` | não | sim | não |
| `prometheus` | não | sim | não |
| `grafana` | sim | sim | 3000 |

A `data-network` é `internal: true`. O painel do RabbitMQ não é publicado. As métricas do Node ficam em uma porta ligada só ao endereço da `data-network`, e o Nginx responde 404 para `/metrics` e `/api/metrics`.
