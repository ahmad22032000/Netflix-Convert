# Netflix Order Manager (`order-manager/`)

Modul terpisah untuk mengelola nomor order, konfigurasi perangkat, kuota,
status layanan, referensi internal non-rahasia, **cookie Netflix terenkripsi (1 per order)**,
pembuatan link login (nftoken) dari cookie tersebut, redemption, dan riwayat.

Modul ini **tidak** mengimpor atau memodifikasi aplikasi lama di root repo
(`index.html`, `api/`, `lib/`, dst.). Fitur lama tetap utuh.

## Stack

- Next.js App Router + TypeScript strict
- Tailwind CSS + shadcn/ui
- Supabase (PostgreSQL + Auth)
- Zod

## Struktur

```
order-manager/
├── src/app/            # halaman & route handler ( / , /order , /admin/* , /api/extract )
├── src/components/     # UI + form
├── src/lib/            # supabase client, sesi, validasi, rate limit, crypto, admin actions, netflix-token
├── supabase/migrations # SQL: schema, RLS, RPC, seed, cookie columns
├── tests/              # node:test untuk logika murni
└── .env.example
```

## Environment Variables

Salin `.env.example` menjadi `.env.local` lalu isi:

| Variabel | Keterangan |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key (hanya server) |
| `ADMIN_EMAILS` | allowlist email admin, dipisah koma |
| `SESSION_SECRET` | string acak minimal 32 karakter |
| `COOKIE_ENCRYPTION_KEY` | **64 karakter hex (32 byte)** untuk AES-256-GCM enkripsi cookie |
| `NEXT_PUBLIC_APP_URL` | URL aplikasi |

Isi lewat file lokal atau dashboard Vercel/Supabase. Jangan kirim secret ke chat.

## Setup Supabase

1. Buat project di dashboard Supabase.
2. Jalankan migration berurutan:

   ```bash
   supabase link --project-ref <project-ref>
   supabase db push
   ```

   Atau tempel manual di SQL Editor Supabase, berurutan `001` → `005`.

3. Buat akun admin di Authentication → Users (email + password).
4. Masukkan email tersebut ke `ADMIN_EMAILS`.
5. Saat admin login pertama kali, baris `admin_users` dibuat otomatis oleh `requireAdmin()`.

Seed `004_seed_data.sql` mengisi NF001–NF005.

## Menjalankan Lokal

```bash
cd order-manager
npm install
npm run dev        # http://localhost:3001
```

## Alur Pelanggan

1. `/` — masukkan nomor order (NF001–NF005).
2. Valid → sesi aman (cookie HttpOnly) → redirect ke `/order`.
3. `/order` — dashboard: nomor, status, kuota, perangkat diizinkan, status layanan.
4. Jika cookie Netflix sudah diisi admin → tombol **Link TV/HP/Laptop** tersedia.
5. Klik tombol → server:
   - cek sesi, rate limit, status order, kuota, perangkat
   - ambil cookie terenkripsi order → dekripsi di server
   - minta token ke Netflix (endpoint iOS/Argo)
   - bangun link `https://netflix.com/<path>?nftoken=...`
   - potong kuota atomik (RPC `redeem_quota` + idempotency key)
6. Pelanggan terima link → buka di browser/aplikasi Netflix resmi.

## Panel Admin

- `/admin/login` — login Supabase Auth (hanya email di `ADMIN_EMAILS`).
- `/admin` — dashboard ringkasan.
- `/admin/orders` — daftar, edit, arsip, ubah kuota.
- `/admin/orders/new` — buat order baru.
- `/admin/orders/[id]` — detail: edit field, **isi/ganti/hapus cookie Netflix** (terenkripsi, event log tanpa nilai).
- `/admin/activity` — riwayat 200 aktivitas terakhir.

## Pengujian

```bash
npm run typecheck
npm run test       # node:test (sesi, validasi, enkripsi)
npm run build
```

Test aplikasi lama (dari root repo) juga harus tetap lulus:

```bash
node test_device_flow.js
node test_backend_devices.js
node test_account_auth.js
```

## Deploy (manual oleh pemilik)

Deploy adalah keputusan manual. Dari folder `order-manager/`:

```bash
vercel
# atau: vercel --prod
```

Isi environment variables di dashboard Vercel sebelum deploy.
Jangan deploy dari root repo dengan `vercel.json` lama.

## Keamanan

- Anon role tanpa policy RLS: akses tabel langsung selalu ditolak.
- Pelanggan memakai sesi HMAC HttpOnly cookie; server memakai service role setelah validasi.
- Admin diverifikasi server-side (`ADMIN_EMAILS` + `admin_users`), bukan sekadar UI.
- Redemption & extract atomik via RPC `redeem_quota` dengan row lock + idempotency key.
- Cookie Netflix: 1 per order, terenkripsi AES-256-GCM, hanya server, tidak pernah di-log/URL/response.
- `service_reference` dibatasi format `REF-...`.
- Device vocab modul baru: `tv|phone|laptop` (berbeda dari lama `web|mobile|tv`).
