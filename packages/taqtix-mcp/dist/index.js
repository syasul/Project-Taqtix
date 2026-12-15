#!/usr/bin/env node
import * as http from 'node:http';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createTaqtixMcpServer } from './server.js';
import { loadLocalEnvFile } from './middleware/taqtix-client.js';
loadLocalEnvFile();
async function startStdio() {
    const { server, client } = createTaqtixMcpServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    process.stderr.write(`[taqtix-mcp] Berjalan pada mode STDIO (target=${client.getBaseUrl()})\n`);
}
async function startStreamableHttp() {
    const port = Number(process.env.MCP_HTTP_PORT || 3400);
    const host = process.env.MCP_HTTP_HOST || '127.0.0.1';
    const requiredAuthToken = (process.env.MCP_HTTP_AUTH_TOKEN || '').trim();
    const { client } = createTaqtixMcpServer();
    const httpServer = http.createServer(async (req, res) => {
        const reqUrl = req.url || '/';
        if (reqUrl === '/health' && req.method === 'GET') {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                status: 'ok',
                transport: 'streamable-http',
                targetApi: client.getBaseUrl(),
                readOnly: true,
            }));
            return;
        }
        if (requiredAuthToken) {
            const auth = req.headers['authorization'] || '';
            if (auth !== `Bearer ${requiredAuthToken}`) {
                res.writeHead(401, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Unauthorized MCP HTTP client' }));
                return;
            }
        }
        if (reqUrl.startsWith('/mcp')) {
            const chunks = [];
            for await (const chunk of req) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            const rawBody = Buffer.concat(chunks).toString('utf8');
            let parsedBody = undefined;
            if (rawBody) {
                try {
                    parsedBody = JSON.parse(rawBody);
                }
                catch {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid JSON body' }));
                    return;
                }
            }
            const { server } = createTaqtixMcpServer(client);
            const transport = new StreamableHTTPServerTransport({
                sessionIdGenerator: undefined,
            });
            res.on('close', () => {
                transport.close().catch(() => { });
                server.close().catch(() => { });
            });
            await server.connect(transport);
            await transport.handleRequest(req, res, parsedBody);
            return;
        }
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not Found' }));
    });
    httpServer.listen(port, host, () => {
        process.stderr.write(`[taqtix-mcp] Berjalan pada mode Streamable HTTP http://${host}:${port}/mcp (target=${client.getBaseUrl()})\n`);
    });
}
const mode = (process.env.MCP_TRANSPORT || 'stdio').toLowerCase();
if (mode === 'http') {
    startStreamableHttp().catch((err) => {
        process.stderr.write(`[taqtix-mcp] Fatal HTTP error: ${err?.message || err}\n`);
        process.exit(1);
    });
}
else {
    startStdio().catch((err) => {
        process.stderr.write(`[taqtix-mcp] Fatal STDIO error: ${err?.message || err}\n`);
        process.exit(1);
    });
}
