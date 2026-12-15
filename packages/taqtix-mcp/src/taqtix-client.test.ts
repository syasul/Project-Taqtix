import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TaqtixMiddlewareClient,
  TaqtixApiError,
  normalizeBaseUrl,
} from './middleware/taqtix-client.js';
import { createTaqtixMcpServer } from './server.js';

test('normalizeBaseUrl memastikan suffix /v1 rapi', () => {
  assert.equal(normalizeBaseUrl('http://localhost:3001'), 'http://localhost:3001/v1');
  assert.equal(normalizeBaseUrl('http://localhost:3001/v1/'), 'http://localhost:3001/v1');
  assert.equal(normalizeBaseUrl('https://api.taqtix.id/v1'), 'https://api.taqtix.id/v1');
});

test('TaqtixMiddlewareClient menolak request jika apiKey kosong', async () => {
  const client = new TaqtixMiddlewareClient({
    baseUrl: 'http://localhost:3001/v1',
    apiKey: '',
    auditSink: () => {},
  });

  await assert.rejects(
    () => client.get('/hermes/health'),
    (err: unknown) => err instanceof TaqtixApiError && err.statusCode === 401,
  );
});

test('TaqtixMiddlewareClient mengirim header X-Hermes-Api-Key dan query params via GET', async () => {
  let capturedUrl = '';
  let capturedMethod = '';
  let capturedKey = '';
  const audits: any[] = [];

  const client = new TaqtixMiddlewareClient({
    baseUrl: 'https://api.taqtix.id',
    apiKey: 'taq_hermes_test_secret',
    auditSink: (entry) => audits.push(entry),
    fetchImpl: (async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedUrl = String(input);
      capturedMethod = init?.method || '';
      const headers = (init?.headers || {}) as Record<string, string>;
      capturedKey = headers['X-Hermes-Api-Key'];
      return new Response(
        JSON.stringify({
          success: true,
          data: { totals: { totalTicketsSold: 42 } },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }) as typeof fetch,
  });

  const result = await client.get<any>('/hermes/sales-report', {
    from: '2026-12-01',
    to: '2026-12-31',
    emptyParam: undefined,
  });

  assert.equal(capturedMethod, 'GET');
  assert.equal(capturedKey, 'taq_hermes_test_secret');
  assert.equal(
    capturedUrl,
    'https://api.taqtix.id/v1/hermes/sales-report?from=2026-12-01&to=2026-12-31',
  );
  assert.equal(result.data.totals.totalTicketsSold, 42);
  assert.equal(audits.length, 1);
  assert.equal(audits[0].status, 200);
});

test('createTaqtixMcpServer mendaftarkan MCP server dengan client read-only', () => {
  const { server, client } = createTaqtixMcpServer(
    new TaqtixMiddlewareClient({
      baseUrl: 'http://localhost:3001/v1',
      apiKey: 'demo-key',
      auditSink: () => {},
    }),
  );

  assert.ok(server);
  assert.equal(client.getBaseUrl(), 'http://localhost:3001/v1');
});
