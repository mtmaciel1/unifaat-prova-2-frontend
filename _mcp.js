import { once } from 'node:events'
import express from 'express'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { loadTools } from './utils/loadTools.js'

const toResult = (value) => ({ content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] })

const toError = (name, error) => {
    console.error(`Erro na Tool ${name}:`, error.message)
    return { isError: true, content: [{ type: 'text', text: `Erro ao executar ${name}: ${error.message}` }] }
}

const createServer = (tools) => {
    const server = new McpServer({ name: 'unifaat-prova-2', version: '1.0.0' })
    tools.forEach(({ name, description, input, handle }) => {
        server.registerTool(name, { description, inputSchema: input }, async (args) => {
            try {
                return toResult(await handle(args))
            } catch (error) {
                return toError(name, error)
            }
        })
    })
    return server
}

const jsonRpcError = (code, message) => ({ jsonrpc: '2.0', error: { code, message }, id: null })

const start = async () => {
    try {
        const tools = await loadTools()
        const app = express()
        app.disable('x-powered-by')
        app.use(express.json())

        app.post('/mcp', async (request, response) => {
            const server = createServer(tools)
            const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })
            response.on('close', () => {
                transport.close()
                server.close()
            })
            try {
                await server.connect(transport)
                await transport.handleRequest(request, response, request.body)
            } catch (error) {
                console.error('Falha ao atender a requisição MCP:', error)
                if (!response.headersSent) response.status(500).json(jsonRpcError(-32603, 'Erro interno.'))
            }
        })

        app.all('/mcp', (_request, response) => response.status(405).json(jsonRpcError(-32000, 'Método não permitido.')))

        const port = Number(process.env.MCP_PORT ?? 3003)
        await once(app.listen(port, '0.0.0.0'), 'listening')
        console.log(`MCP (http) ouvindo em http://0.0.0.0:${port}/mcp com ${tools.length} Tools: ${tools.map(({ name }) => name).join(', ')}.`)
    } catch (error) {
        console.error('Falha ao iniciar o MCP:', error)
        process.exit(1)
    }
}

await start()
