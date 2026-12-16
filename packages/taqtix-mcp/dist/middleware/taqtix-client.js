import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
/**
 * Memuat file .env lokal secara aman tanpa menimpa environment variable sistem yang sudah ada.
 */
export function loadLocalEnvFile(envPaths = []) {
    const candidates = envPaths.length > 0
        ? envPaths
        : [
            path.resolve(process.cwd(), '.env'),
            path.resolve(import.meta.dirname, '../../.env'),
        ];
    for (const filePath of candidates) {
        if (!fs.existsSync(filePath))
            continue;
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            for (const rawLine of content.split(/\r?\n/)) {
                const line = rawLine.trim();
                if (!line || line.startsWith('#'))
                    continue;
                const eqIdx = line.indexOf('=');
                if (eqIdx <= 0)
                    continue;
                const key = line.slice(0, eqIdx).trim();
                let val = line.slice(eqIdx + 1).trim();
                if ((val.startsWith('"') && val.endsWith('"')) ||
                    (val.startsWith("'") && val.endsWith("'"))) {
                    val = val.slice(1, -1);
                }
                if (!(key in process.env)) {
                    process.env[key] = val;
                }
            }
        }
        catch {
            // Abaikan error baca .env agar fallback ke process.env tetap berjalan
        }
    }
}
export function normalizeBaseUrl(rawUrl) {
    const trimmed = rawUrl.trim().replace(/\/+$/, '');
    if (!trimmed)
        return 'http://localhost:3001/v1';
    if (/\/v1$/i.test(trimmed))
        return trimmed;
    return `${trimmed}/v1`;
}
export class TaqtixApiError extends Error {
    statusCode;
    details;
    constructor(message, statusCode, details) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'TaqtixApiError';
    }
}
/**
 * Opsi B — API Middleware Client (Read-Only):
 * Menangani autentikasi X-Hermes-Api-Key, validasi method GET, timeout,
 * audit logging ke stderr (stdio-safe), dan normalisasi payload JSON TAQTIX.
 */
export class TaqtixMiddlewareClient {
    baseUrl;
    apiKey;
    timeoutMs;
    fetchImpl;
    auditSink;
    constructor(config) {
        loadLocalEnvFile();
        this.baseUrl = normalizeBaseUrl(config?.baseUrl ??
            process.env.TAQTIX_API_BASE_URL ??
            'http://localhost:3001/v1');
        this.apiKey = (config?.apiKey ??
            process.env.TAQTIX_HERMES_API_KEY ??
            process.env.TAQTIX_API_KEY ??
            '').trim();
        this.timeoutMs = Number(config?.timeoutMs ?? process.env.TAQTIX_HTTP_TIMEOUT_MS ?? 15000);
        this.fetchImpl = config?.fetchImpl ?? fetch;
        this.auditSink =
            config?.auditSink ??
                ((entry) => {
                    process.stderr.write(`[TAQTIX-MCP-AUDIT] ${JSON.stringify(entry)}\n`);
                });
    }
    getBaseUrl() {
        return this.baseUrl;
    }
    /**
     * Mengirim request HTTP GET read-only terautentikasi ke backend TAQTIX.
     */
    async get(endpointPath, query) {
        if (!this.apiKey) {
            throw new TaqtixApiError('TAQTIX_HERMES_API_KEY belum diset. Konfigurasikan key read-only pada environment MCP server.', 401);
        }
        const cleanPath = endpointPath.startsWith('/')
            ? endpointPath
            : `/${endpointPath}`;
        const url = new URL(`${this.baseUrl}${cleanPath}`);
        if (query) {
            for (const [key, val] of Object.entries(query)) {
                if (val !== undefined && val !== null && String(val).trim() !== '') {
                    url.searchParams.set(key, String(val));
                }
            }
        }
        const requestId = crypto.randomUUID();
        const startedAt = Date.now();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeoutMs);
        try {
            const response = await this.fetchImpl(url.toString(), {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${this.apiKey}`,
                    'X-Hermes-Api-Key': this.apiKey,
                    'X-Request-Id': requestId,
                    'User-Agent': 'taqtix-mcp/1.0.0',
                },
                signal: controller.signal,
            });
            const text = await response.text();
            let body = null;
            try {
                body = text ? JSON.parse(text) : null;
            }
            catch {
                body = text;
            }
            const durationMs = Date.now() - startedAt;
            this.auditSink({
                timestamp: new Date().toISOString(),
                requestId,
                method: 'GET',
                endpoint: cleanPath,
                query: Object.fromEntries(url.searchParams.entries()),
                status: response.status,
                durationMs,
            });
            if (!response.ok) {
                const errMessage = body?.message ||
                    body?.error?.message ||
                    `HTTP ${response.status} dari TAQTIX API`;
                throw new TaqtixApiError(errMessage, response.status, body);
            }
            return body;
        }
        catch (err) {
            if (err instanceof TaqtixApiError) {
                throw err;
            }
            const durationMs = Date.now() - startedAt;
            const isAbort = err?.name === 'AbortError';
            this.auditSink({
                timestamp: new Date().toISOString(),
                requestId,
                method: 'GET',
                endpoint: cleanPath,
                status: isAbort ? 504 : 502,
                durationMs,
                error: err?.message || 'Network failure',
            });
            throw new TaqtixApiError(isAbort
                ? `Timeout (${this.timeoutMs}ms) saat menghubungi TAQTIX API (${cleanPath})`
                : `Gagal menghubungi TAQTIX API (${cleanPath}): ${err?.message || err}`, isAbort ? 504 : 502);
        }
        finally {
            clearTimeout(timer);
        }
    }
}
