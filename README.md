# Prova 2 de Frontend · UNIFAAT

Portal acadêmico com usuários, endereços, cursos e matrículas. A Parte 1 inclui API com autenticação por cookie, sete telas React, build do Vite no Docker e observabilidade com Prometheus e Grafana.

## Integrantes

| Integrante | Nome completo e RA | GitHub | Responsabilidade combinada |
| --- | --- | --- | --- |
| 1 | A preencher | `mtmaciel1` (confirmar integrante) | Redis, filas, busca, chat, MCP e PR de entrega |
| 2 | Nicolas De Jesus Silva · RA a preencher | `NxcolasDev` | Base Docker, API, observabilidade e V1 a V7 |

## Como rodar do zero

Pré-requisito para a aplicação: Docker com Compose v2. Clone o repositório e entre na pasta.

```sh
git clone https://github.com/mtmaciel1/unifaat-prova-2-frontend.git
cd unifaat-prova-2-frontend
```

Copie `.env.example` para `.env` com `cp .env.example .env` no Linux/macOS ou `Copy-Item .env.example .env` no PowerShell. Preencha os três valores em branco: `JWT_SECRET`, `POSTGRES_PASSWORD` e `GRAFANA_ADMIN_PASSWORD`. Use valores diferentes. Para HTTP local, mantenha `COOKIE_SECURE=false`. Em HTTPS, configure `COOKIE_SECURE=true`.

```sh
docker compose up -d --build
docker compose run --rm nodecommand node _command.js migrate
docker compose run --rm nodecommand node _command.js seed
```

Abra `http://localhost:8080`. Os logins locais são `teste@teste.com` e `teste2@teste.com`, ambos com a senha de demonstração `123456`. As duas contas têm matrículas em Arquitetura Web e Banco de Dados. O container efêmero `nodecommand` encerra normalmente após listar os comandos quando sobe sem argumentos.

O Grafana fica em `http://localhost:3000`, com usuário `admin` e senha `GRAFANA_ADMIN_PASSWORD` do `.env`. Abra o dashboard **Acadêmico | Observabilidade**. Gere tráfego navegando pelas telas e aguarde a coleta. O painel de cache passa a ter dados quando a Parte 2 integrar o Redis. Se uma porta do host já estiver ocupada, ajuste `APP_PORT` ou `GRAFANA_PORT` no `.env`.

## Validação

Com a aplicação e os dados de teste rodando, use Node.js 22.12 ou superior para a checagem de tipos e as suítes. O build de arquivos públicos ocorre no container `vite-build`.

```sh
npm ci
npx tsc --noEmit
npm run test:parte1
npx playwright install chromium
node --test tests/parte-1.browser.test.mjs
```

Os testes usam contas e registros descartáveis. Para usar Edge ou Chrome já instalado, defina `PART1_BROWSER_CHANNEL=msedge` ou `chrome`. Se `APP_PORT` for diferente de 8080, defina `PART1_BASE_URL` com a URL local. O [roteiro de validação](docs/handoff.md#validação-da-parte-1) cobre o Docker, a persistência e o Grafana.

### Evidências da Parte 1

- [Dashboard Grafana com tráfego real de teste](docs/evidencias/grafana-parte-1.png).
- [Resultados dos testes de rede, Vite, API e navegador](docs/handoff.md#resultados-da-validação).

## Documentação

- [Modelo de dados](docs/modelo.md)
- [Arquitetura e redes](docs/arquitetura.md)
- [Passagem para a Parte 2, rotas e Services](docs/handoff.md)
- [Conferência do enunciado e pendências da Parte 2](docs/relatorio-prova-2.md)
