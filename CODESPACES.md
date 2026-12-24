# Menjalankan Invoice BAS di GitHub Codespaces

GitHub repository menyimpan source code. Aplikasi Invoice BAS memakai Next.js server-side (Auth, middleware, server components, dan RPC Supabase), jadi tidak bisa dijalankan sebagai website aktif hanya dengan GitHub Pages.

## Cara membuka preview dari GitHub

1. Buka repository: https://github.com/bangunanabidsejahterasoq-hash/bas_invoicing
2. Klik **Code → Codespaces → Create codespace on main**.
3. Tunggu instalasi dependency selesai.
4. Pada terminal Codespaces, jalankan:
   `npm run dev -- --hostname 0.0.0.0`
5. Buka tab **Ports**, lalu buka port **3000**. Jika ingin membagikan preview, ubah port visibility menjadi **Public**. Jangan publikasikan Codespace berisi data atau secrets.
6. Preview hanya aktif selama Codespace berjalan.

## Supabase environment

Jangan commit file `.env.local`. Tambahkan environment variables ke Codespaces Secrets atau buat `.env.local` di dalam Codespace:

```env
NEXT_PUBLIC_SUPABASE_URL=https://dvplezzcsolohjbquadp.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_usWSvdNdTo5ntnVoBB1BaA_MG_YiJGl
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Gunakan hanya publishable key di browser. Jangan pernah menaruh service_role/secret key di source code, Codespaces public port, atau variabel NEXT_PUBLIC.

## Build check

GitHub Actions menjalankan `npm install` dan `npm run build` pada setiap push ke branch main dan pull request. Build check tidak memerlukan kredensial Supabase produksi.
