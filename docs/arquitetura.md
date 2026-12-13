# Arquitetura da Parte 1

```mermaid
flowchart LR
    Browser[Navegador]
    subgraph Edge[edge-network]
        Nginx[nginx :80]
    end
    subgraph Bridge[edge-network e data-network]
        Web[nodeweb · _web.js · Controllers e Middlewares]
        Grafana[grafana :3000]
    end
    subgraph Data[data-network interna]
        Command[nodecommand · _command.js · Commands]
        Postgres[postgres :5432]
        Prom[prometheus :9090]
    end
    subgraph Vite[Containers isolados com network_mode none]
        Build[vite-build · build em modo watch]
        Dev[vite-dev · HMR em loopback]
    end
    Static[(public-volume)]
    Uploads[(uploads-volume)]
    Browser -->|localhost 8080| Nginx
    Browser -->|localhost 3000| Grafana
    Nginx -->|API sem prefixo| Web
    Web --> Postgres
    Web --- Uploads
    Command --> Postgres
    Build --> Static
    Static -->|somente leitura| Nginx
    Prom -->|coleta em nodeweb_metrics 3001| Web
    Grafana --> Prom
```

Os únicos pontos publicados no host são o Nginx e o Grafana. O Postgres, o Prometheus e o Grafana têm volumes nomeados próprios. A porta de métricas do Node é vinculada ao endereço da `data-network`; as duas URLs de métricas no Nginx retornam 404. O HMR fica disponível no loopback do `vite-dev`; o navegador usa o build em modo watch servido pelo Nginx.

Na Parte 2, atualizar este documento quando `_websocket.js`, `_worker.js` e `_mcp.js` passarem a ter containers ativos e o caminho completo do chat existir no Compose. A [passagem](handoff.md) indica as interfaces de integração.
