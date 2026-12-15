# TAQTIX <-> Hermes Chief of AI Integration (Opsi B + C)

Dokumen ini menjelaskan implementasi arsitektur **Opsi B + C** untuk menghubungkan backend **TAQTIX** dengan **Hermes Chief of AI** secara **strict read-only**, aman, teraudit, dan portabel (bisa dijalankan lokal di Mac maupun dipindah ke VPS).

---

## 1. Arsitektur yang Diimplementasikan

```text
Hermes Chief of AI / Specialist Agents
        │
        ▼ (MCP STDIO lokal di Mac, atau Streamable HTTP /mcp di VPS)
┌──────────────────────────────────────────────────────────┐
│  packages/taqtix-mcp (@taqtix/mcp)                       │
│  ├─ MCP Tools Layer (Opsi C): 11 read-only tools         │
│  └─ Middleware Client (Opsi B): GET-only, auth, timeout, │
│     request-id correlation, & structured audit log       │
└──────────────────────────────────────────────────────────┘
        │
        ▼ (HTTPS + Header: X-Hermes-Api-Key)
┌──────────────────────────────────────────────────────────┐
│  TAQTIX Backend — HermesModule (/v1/hermes/*)            │
│  ├─ HermesReadOnlyGuard (GET/HEAD only, timing-safe key) │
│  ├─ HermesAuditInterceptor (X-Request-Id & JSON log)     │
│  └─ Swagger/OpenAPI Docs (/docs & /docs-json)            │
└──────────────────────────────────────────────────────────┘
```

---

## 2. Daftar Endpoint API Read-Only TAQTIX

Seluruh endpoint berada di bawah prefix `/v1/hermes/*`, wajib menyertakan header:
`X-Hermes-Api-Key: <HERMES_API_KEY>` (atau `Authorization: Bearer <HERMES_API_KEY>`),
dan menolak semua method mutasi (`POST`, `PUT`, `PATCH`, `DELETE`) dengan `403 Forbidden`.

| Endpoint | Kegunaan |
|---|---|
| `GET /v1/hermes/health` | Cek koneksi, validitas API key, dan mode environment (`sandbox`/`production`) |
| `GET /v1/hermes/overview` | Ringkasan eksekutif platform (EO, event, order, tiket, check-in, GMV, platform fee, settlement) |
| `GET /v1/hermes/events` | Daftar event beserta status publikasi (`DRAFT`/`PUBLISHED`/`ENDED`/`CANCELLED`), kuota, dan sales |
| `GET /v1/hermes/events/:idOrSlug` | Detail event lengkap per kategori tiket, revenue online & kas, dan settlement |
| `GET /v1/hermes/sales-report` | Laporan penjualan teragregasi (`groupBy=day|week|month|event`, filter `from`, `to`, `eventId`, `organizerId`) |
| `GET /v1/hermes/organizers` | Daftar EO, status verifikasi akun, paket plan, performa penjualan, & settlement (rekening dimask) |
| `GET /v1/hermes/orders` | Daftar order & status transaksi (`PAID`, `PENDING`, `EXPIRED`, `CANCELLED`, `REFUNDED`) |
| `GET /v1/hermes/payments-settlements` | Ringkasan pembayaran DOKU & batch settlement pencairan EO |
| `GET /v1/hermes/attendance` | Laporan check-in & kehadiran per event |
| `GET /v1/hermes/revenue` | Rincian GMV, internet fee, estimasi platform fee 5%, diskon, kas POS, dan provider pembayaran |
| `GET /v1/hermes/tickets/lookup` | Pencarian status tiket/order untuk monitoring (tanpa mengekspos raw QR JWT) |

### Dokumentasi Resmi OpenAPI / Swagger
Setelah backend TAQTIX berjalan (lokal atau produksi):
- **Swagger UI interaktif:** `GET /docs` (contoh lokal: `http://localhost:3001/docs`)
- **OpenAPI JSON schema:** `GET /docs-json` (bisa langsung di-import ke Postman atau dibaca agent)

---

## 3. Daftar MCP Tools (`@taqtix/mcp`)

Package `packages/taqtix-mcp` membungkus seluruh endpoint di atas menjadi MCP Tools read-only:

- `taqtix_health_check`
- `get_platform_overview`
- `get_event_sales`
- `list_events`
- `get_event_detail`
- `list_organizers`
- `list_orders`
- `get_payments_and_settlements`
- `get_attendance_report`
- `get_revenue_and_fees`
- `lookup_ticket`

---

## 4. Panduan Setup & Pengujian Lokal (Mac)

### A. Konfigurasi TAQTIX Backend
1. Buat secret random yang kuat (contoh via terminal):
   ```bash
   openssl rand -hex 32
   ```
2. Tambahkan ke `backend/.env`:
   ```env
   HERMES_API_KEY="taq_hermes_ro_<hasil_openssl_rand>"
   ```
   *(Tips: Untuk rotasi key tanpa downtime, pisahkan dengan koma: `key_baru,key_lama`)*
3. Jalankan backend & cek Swagger di `http://localhost:3001/docs`.
4. Tes endpoint via `curl`:
   ```bash
   curl -H "X-Hermes-Api-Key: taq_hermes_ro_<key_anda>" \
     http://localhost:3001/v1/hermes/overview
   ```

### B. Build & Jalankan MCP Server Lokal di Mac (Mode STDIO)
```bash
pnpm install
pnpm --filter @taqtix/mcp build
```

Konfigurasi MCP untuk Hermes (arahkan ke file build `packages/taqtix-mcp/dist/index.js`):
```json
{
  "mcpServers": {
    "taqtix": {
      "command": "node",
      "args": [
        "/Users/syamsul/Documents/Coding/Project/Project-Taqtix/packages/taqtix-mcp/dist/index.js"
      ],
      "env": {
        "TAQTIX_API_BASE_URL": "http://localhost:3001/v1",
        "TAQTIX_HERMES_API_KEY": "taq_hermes_ro_<key_anda>",
        "MCP_TRANSPORT": "stdio"
      }
    }
  }
}
```
> Untuk membaca data live produksi secara read-only dari Mac sebelum pindah ke VPS, cukup ubah `TAQTIX_API_BASE_URL` ke `https://api.taqtix.id/v1` dengan `HERMES_API_KEY` yang sesuai di server produksi.

---

## 5. Deployment Portabel ke VPS (Mode Streamable HTTP)

Saat Hermes dipindahkan ke VPS nanti, tidak ada kode yang perlu diubah:
1. Set `packages/taqtix-mcp/.env`:
   ```env
   TAQTIX_API_BASE_URL=https://api.taqtix.id/v1
   TAQTIX_HERMES_API_KEY=taq_hermes_ro_<key_anda>
   MCP_TRANSPORT=http
   MCP_HTTP_PORT=3400
   MCP_HTTP_HOST=127.0.0.1
   MCP_HTTP_AUTH_TOKEN=<token_internal_antar_service>
   ```
2. Jalankan `pnpm --filter @taqtix/mcp start:http` (misalnya lewat PM2), lalu arahkan Hermes ke endpoint MCP `http://127.0.0.1:3400/mcp`.
