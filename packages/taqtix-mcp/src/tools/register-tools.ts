import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { TaqtixMiddlewareClient } from '../middleware/taqtix-client.js';

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

function registerReadOnlyTool<Shape extends z.ZodRawShape>(
  server: McpServer,
  name: string,
  title: string,
  description: string,
  inputShape: Shape,
  handler: (args: z.infer<z.ZodObject<Shape>>) => Promise<unknown>,
) {
  const inputSchema = z.object(inputShape);
  server.registerTool(
    name,
    {
      title,
      description,
      inputSchema: inputSchema as any,
      annotations: READ_ONLY_ANNOTATIONS,
    },
    (async (args: any) => {
      try {
        const result = await handler(args);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (err: any) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                {
                  success: false,
                  tool: name,
                  statusCode: err?.statusCode ?? 500,
                  error:
                    err?.message || 'Terjadi kesalahan saat memanggil TAQTIX API',
                  details: err?.details,
                },
                null,
                2,
              ),
            },
          ],
        };
      }
    }) as any,
  );
}

/**
 * Mendaftarkan seluruh MCP Tools read-only TAQTIX untuk Hermes Chief of AI dan specialist agents.
 */
export function registerTaqtixTools(
  server: McpServer,
  client: TaqtixMiddlewareClient,
) {
  registerReadOnlyTool(
    server,
    'taqtix_health_check',
    'TAQTIX API Health Check',
    'Memeriksa konektivitas, kredensial read-only Hermes, serta status environment (sandbox/production) backend TAQTIX.',
    {},
    async () => client.get('/hermes/health'),
  );

  registerReadOnlyTool(
    server,
    'get_platform_overview',
    'TAQTIX Platform Overview',
    'Mengambil ringkasan KPI platform TAQTIX secara menyeluruh: jumlah EO (aktif/pending), event (published/draft/ended), order, tiket terjual, rate check-in, omzet kotor (GMV), kas POS, biaya platform, dan settlement.',
    {
      from: z
        .string()
        .optional()
        .describe('Tanggal awal filter ISO 8601 (opsional, misal 2026-12-01)'),
      to: z
        .string()
        .optional()
        .describe('Tanggal akhir filter ISO 8601 (opsional, misal 2026-12-31)'),
    },
    async ({ from, to }) => client.get('/hermes/overview', { from, to }),
  );

  registerReadOnlyTool(
    server,
    'get_event_sales',
    'TAQTIX Event Sales Report',
    'Mengambil laporan penjualan tiket & omzet teragregasi (harian, mingguan, bulanan, atau per event) dalam periode tertentu.',
    {
      from: z
        .string()
        .optional()
        .describe('Tanggal awal periode (YYYY-MM-DD atau ISO 8601)'),
      to: z
        .string()
        .optional()
        .describe('Tanggal akhir periode (YYYY-MM-DD atau ISO 8601)'),
      groupBy: z
        .enum(['day', 'week', 'month', 'event'])
        .optional()
        .describe('Cara pengelompokan data: day, week, month, atau event'),
      eventId: z.string().optional().describe('Filter ID event tertentu'),
      organizerId: z
        .string()
        .optional()
        .describe('Filter ID Event Organizer tertentu'),
    },
    async (args) => client.get('/hermes/sales-report', args),
  );

  registerReadOnlyTool(
    server,
    'list_events',
    'TAQTIX Events List',
    'Menampilkan daftar event beserta status publikasi (DRAFT/PUBLISHED/ENDED/CANCELLED), organizer, kuota tiket, tiket terjual, check-in, dan omzet.',
    {
      status: z
        .enum(['DRAFT', 'PUBLISHED', 'ENDED', 'CANCELLED'])
        .optional()
        .describe('Filter status publikasi event'),
      search: z.string().optional().describe('Kata kunci judul, slug, atau lokasi'),
      organizerId: z.string().optional().describe('Filter organizerId tertentu'),
      from: z.string().optional().describe('Filter tanggal mulai acara minimum'),
      to: z.string().optional().describe('Filter tanggal mulai acara maksimum'),
      page: z.number().int().min(1).optional().describe('Halaman (default 1)'),
      limit: z
        .number()
        .int()
        .min(1)
        .max(100)
        .optional()
        .describe('Jumlah item per halaman (maks 100)'),
    },
    async (args) => client.get('/hermes/events', args),
  );

  registerReadOnlyTool(
    server,
    'get_event_detail',
    'TAQTIX Event Detail',
    'Membaca detail lengkap satu event (berdasarkan Event ID UUID atau slug URL), termasuk kategori tiket, sisa kuota, metrik penjualan, check-in, dan settlement.',
    {
      idOrSlug: z.string().min(1).describe('UUID event atau slug event'),
    },
    async ({ idOrSlug }) =>
      client.get(`/hermes/events/${encodeURIComponent(idOrSlug)}`),
  );

  registerReadOnlyTool(
    server,
    'list_organizers',
    'TAQTIX Event Organizers List',
    'Menampilkan daftar Event Organizer (EO), status akun (pending/active/suspended), paket plan, jumlah event, omzet, dan status settlement.',
    {
      status: z
        .enum(['pending', 'active', 'suspended'])
        .optional()
        .describe('Filter status verifikasi/akun EO'),
      search: z.string().optional().describe('Cari nama, slug, atau email EO'),
      page: z.number().int().min(1).optional().describe('Halaman'),
      limit: z.number().int().min(1).max(100).optional().describe('Limit per halaman'),
    },
    async (args) => client.get('/hermes/organizers', args),
  );

  registerReadOnlyTool(
    server,
    'list_orders',
    'TAQTIX Orders & Transactions List',
    'Menampilkan daftar order dan status transaksi (PAID, PENDING, EXPIRED, CANCELLED, REFUNDED), metode pembayaran, nomor faktur, serta rincian item tiket.',
    {
      eventId: z.string().optional().describe('Filter eventId'),
      organizerId: z.string().optional().describe('Filter organizerId'),
      status: z
        .enum(['PENDING', 'PAID', 'EXPIRED', 'CANCELLED', 'REFUNDED'])
        .optional()
        .describe('Filter status transaksi order'),
      from: z.string().optional().describe('Tanggal transaksi awal'),
      to: z.string().optional().describe('Tanggal transaksi akhir'),
      page: z.number().int().min(1).optional().describe('Halaman'),
      limit: z.number().int().min(1).max(100).optional().describe('Limit per halaman'),
    },
    async (args) => client.get('/hermes/orders', args),
  );

  registerReadOnlyTool(
    server,
    'get_payments_and_settlements',
    'TAQTIX Payments & Settlements',
    'Mengambil status transaksi pembayaran gateway (DOKU) serta ringkasan dan daftar settlement pencairan dana ke EO.',
    {
      paymentStatus: z
        .enum(['PENDING', 'SUCCESS', 'FAILED', 'EXPIRED'])
        .optional()
        .describe('Filter status pembayaran'),
      settlementStatus: z
        .enum(['pending', 'processing', 'paid'])
        .optional()
        .describe('Filter status settlement EO'),
      organizerId: z.string().optional().describe('Filter organizerId'),
      from: z.string().optional().describe('Tanggal awal'),
      to: z.string().optional().describe('Tanggal akhir'),
      page: z.number().int().min(1).optional().describe('Halaman'),
      limit: z.number().int().min(1).max(100).optional().describe('Limit per halaman'),
    },
    async (args) => client.get('/hermes/payments-settlements', args),
  );

  registerReadOnlyTool(
    server,
    'get_attendance_report',
    'TAQTIX Check-In & Attendance Report',
    'Mengambil laporan kehadiran (check-in vs tiket valid belum scan vs ditransfer vs diblokir) per event.',
    {
      eventId: z.string().optional().describe('Filter eventId tertentu'),
      from: z.string().optional().describe('Filter tanggal acara mulai minimum'),
      to: z.string().optional().describe('Filter tanggal acara mulai maksimum'),
      page: z.number().int().min(1).optional().describe('Halaman'),
      limit: z.number().int().min(1).max(100).optional().describe('Limit per halaman'),
    },
    async (args) => client.get('/hermes/attendance', args),
  );

  registerReadOnlyTool(
    server,
    'get_revenue_and_fees',
    'TAQTIX Revenue & Platform Fees Breakdown',
    'Mengambil rincian pendapatan platform TAQTIX: penjualan tiket online, kas POS, internet fee, estimasi platform fee, diskon voucher/promo, settlement, dan distribusi provider pembayaran.',
    {
      from: z.string().optional().describe('Tanggal awal (opsional)'),
      to: z.string().optional().describe('Tanggal akhir (opsional)'),
    },
    async (args) => client.get('/hermes/revenue', args),
  );

  registerReadOnlyTool(
    server,
    'lookup_ticket',
    'TAQTIX Read-Only Ticket Lookup',
    'Mencari status tiket/order untuk monitoring operasional menggunakan Ticket ID, Order ID, kode gelang, atau No Faktur (TAQTIX-ORD-...) tanpa mengekspos raw signed QR JWT.',
    {
      query: z
        .string()
        .min(1)
        .describe('Ticket ID, Order ID, wristbandCode, atau No Faktur'),
    },
    async ({ query }) => client.get('/hermes/tickets/lookup', { query }),
  );
}
