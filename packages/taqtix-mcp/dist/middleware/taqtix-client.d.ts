export interface TaqtixClientConfig {
    baseUrl: string;
    apiKey: string;
    timeoutMs: number;
    fetchImpl?: typeof fetch;
    auditSink?: (entry: Record<string, unknown>) => void;
}
/**
 * Memuat file .env lokal secara aman tanpa menimpa environment variable sistem yang sudah ada.
 */
export declare function loadLocalEnvFile(envPaths?: string[]): void;
export declare function normalizeBaseUrl(rawUrl: string): string;
export declare class TaqtixApiError extends Error {
    readonly statusCode: number;
    readonly details?: unknown | undefined;
    constructor(message: string, statusCode: number, details?: unknown | undefined);
}
/**
 * Opsi B — API Middleware Client (Read-Only):
 * Menangani autentikasi X-Hermes-Api-Key, validasi method GET, timeout,
 * audit logging ke stderr (stdio-safe), dan normalisasi payload JSON TAQTIX.
 */
export declare class TaqtixMiddlewareClient {
    private readonly baseUrl;
    private readonly apiKey;
    private readonly timeoutMs;
    private readonly fetchImpl;
    private readonly auditSink;
    constructor(config?: Partial<TaqtixClientConfig>);
    getBaseUrl(): string;
    /**
     * Mengirim request HTTP GET read-only terautentikasi ke backend TAQTIX.
     */
    get<T = unknown>(endpointPath: string, query?: Record<string, string | number | boolean | undefined | null>): Promise<T>;
}
