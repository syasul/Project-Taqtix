import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TaqtixMiddlewareClient } from './middleware/taqtix-client.js';
import { registerTaqtixTools } from './tools/register-tools.js';

export function createTaqtixMcpServer(client?: TaqtixMiddlewareClient): {
  server: McpServer;
  client: TaqtixMiddlewareClient;
} {
  const middlewareClient = client ?? new TaqtixMiddlewareClient();
  const server = new McpServer(
    {
      name: 'taqtix-hermes-mcp',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
      instructions:
        'Server MCP resmi TAQTIX (Read-Only) untuk Hermes Chief of AI dan agent spesialis. Seluruh tool hanya melakukan pembacaan data bisnis aktual melalui TAQTIX Hermes API Layer.',
    },
  );

  registerTaqtixTools(server, middlewareClient);
  return { server, client: middlewareClient };
}
