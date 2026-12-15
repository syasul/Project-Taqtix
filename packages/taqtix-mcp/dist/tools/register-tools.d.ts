import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TaqtixMiddlewareClient } from '../middleware/taqtix-client.js';
/**
 * Mendaftarkan seluruh MCP Tools read-only TAQTIX untuk Hermes Chief of AI dan specialist agents.
 */
export declare function registerTaqtixTools(server: McpServer, client: TaqtixMiddlewareClient): void;
