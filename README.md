# Prova 2 de Frontend · UNIFAAT

O repositório está na preparação da Parte 1. Consulte a [conferência do enunciado e a lista da Parte 2](docs/relatorio-prova-2.md) e o [roteiro de passagem e validação](docs/handoff.md).

## Integrantes

| Integrante | Nome completo e RA | GitHub | Responsabilidade combinada |
| --- | --- | --- | --- |
| 1 | A preencher | A confirmar | Redis, filas, busca, chat, MCP e PR de entrega |
| 2 | A preencher | A confirmar | Base Docker, API, observabilidade e V1 a V7 |

## Execução prevista da Parte 1

Quando a aplicação estiver no repositório, copie `.env.example` para `.env`, preencha os valores conforme o arquivo e execute a partir da raiz.

```sh
docker compose up -d --build
docker compose run --rm nodecommand node _command.js migrate
docker compose run --rm nodecommand node _command.js seed
```

O roteiro de testes usa `http://localhost:8080` como URL de referência. Confirme a porta publicada no Compose. As contas previstas para dados locais são `teste@teste.com` e `teste2@teste.com`, ambas com a senha de demonstração `123456`.

## Validação

Com a aplicação e os dados de teste rodando localmente, execute a suíte via Node.js 22 ou superior.

```sh
node --test tests/parte-1.test.mjs
```

A suíte usa o Nginx, contas de teste e dados descartáveis. O [roteiro de validação](docs/handoff.md#validação-da-parte-1) também cobre as telas, o Docker, a persistência, a tipagem e o Grafana. Na Parte 2, completar este README com o comando de `reindex`, portas, evidências e links para os diagramas conforme o [modelo oficial de entrega](https://github.com/luan-tavares/unifaat-2026-frontend/tree/main/aulas/prova-2).
