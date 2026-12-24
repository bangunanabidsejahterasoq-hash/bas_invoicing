# Invoice BAS — PT. Bangunan Abid Sejahtera

Aplikasi invoice berbasis Next.js + Supabase untuk menggantikan Google Sheets / Apps Script.

## Teknologi
- Next.js App Router + TypeScript + Tailwind CSS
- Supabase Auth, PostgreSQL, Storage
- PDF A4 langsung diunduh dari halaman invoice
- Halaman verifikasi publik menggunakan RPC terbatas (tidak membuka tabel invoice ke publik)

## Menjalankan lokal
1. Gunakan Node.js 20.9 atau lebih baru.
2. Salin `.env.example` menjadi `.env.local`.
3. Isi:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
4. Jalankan `npm install`, lalu `npm run dev`.
5. Buka http://localhost:3000.

**Jangan** masukkan `service_role` atau secret key ke variabel `NEXT_PUBLIC_*`.

## Supabase
Project yang terhubung: `bas_invoicing` (ref `dvplezzcsolohjbquadp`).

Schema yang digunakan:
- `public.invoices`
- `public.invoice_items`
- `public.company_settings`
- RPC `public.verify_invoice(text)` untuk pemeriksaan publik
- RPC `public.update_invoice(uuid,jsonb,jsonb)` untuk menyimpan perubahan invoice secara atomik
- Storage buckets `company-assets` (public read) dan `invoice-pdfs` (private)

Data migrasi yang sudah dimasukkan: 13 invoice, 23 baris barang, 13 Verification ID unik.

Semua tabel memakai RLS. Akses admin memerlukan claim JWT `app_metadata.role = "admin"`; jangan gunakan `user_metadata` untuk role.

## Membuat akun admin pertama
Project Supabase yang baru terhubung belum memiliki user Auth. Buat akun pertama di Supabase Dashboard:
1. Authentication → Users → Add user.
2. Masukkan email dan password admin, lalu buat user.
3. Salin UUID user tersebut.
4. Buka SQL Editor dan jalankan (ganti UUID):
   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
     || jsonb_build_object('role', 'admin')
   where id = 'UUID-USER-ADMIN';
   ```
5. Login melalui aplikasi dengan email/password tersebut. Jika role baru saja diubah, logout/login kembali agar JWT diperbarui.

## Vercel environment variables
Atur tiga variabel berikut pada Vercel untuk Production, Preview, dan Development:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL` = domain Vercel aplikasi (mis. `https://nama-project.vercel.app`)

## Fitur
- Login admin, dashboard, daftar dan pencarian invoice.
- Input invoice dengan banyak item, nomor urut manual, bulan Romawi, tahun.
- Edit invoice tanpa mengubah Verification ID.
- Hapus invoice beserta detailnya.
- Deposit dan sisa deposit hanya ditampilkan jika deposit lebih dari nol.
- Rekening BASF / BASA / BASC / NONE.
- Pengaturan identitas, logo, rekening, dan penanggung jawab.
- PDF invoice A4 dan QR verifikasi publik.
