import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TaqtixMiddlewareClient } from './middleware/taqtix-client.js';
export declare function createTaqtixMcpServer(client?: TaqtixMiddlewareClient): {
    server: McpServer;
    client: TaqtixMiddlewareClient;
};
