# Invoice BAS — Next.js + Supabase

Aplikasi web invoice PT. BANGUNAN ABID SEJAHTERA. Menggunakan Next.js App Router, Supabase Auth/Postgres/Storage, dan PDF unduhan.

## Setup
1. Install Node.js 20.9 atau lebih baru.
2. Salin `.env.example` menjadi `.env.local`, isi URL dan publishable key dari project Supabase yang sudah ada.
3. `npm install`
4. `npm run dev`
5. Buka http://localhost:3000

Jangan masukkan `service_role` / secret key ke `.env.local` dengan awalan `NEXT_PUBLIC_`.

## Struktur data yang dipakai
- `public.invoices`: invoice header, memakai kolom migration BAS.
- `public.invoice_items`: baris barang.
- Login memakai Supabase Auth.
- Aplikasi memeriksa `user.app_metadata.role === "admin"` untuk halaman admin. Tetapkan role di Supabase Auth user app_metadata, bukan user_metadata.

## Catatan integrasi
File `supabase/schema_reference.sql` berisi definisi kolom dan kebijakan RLS referensi untuk mencocokkan database BAS. Jalankan hanya setelah memeriksa schema yang sudah ada; jangan jalankan ulang SQL pembuatan tabel di project produksi.
