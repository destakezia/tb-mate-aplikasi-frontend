# TB Mate — Dashboard Faskes (Frontend Web)

> Bagian dari repo gabungan TB Mate. **Folder ini = dashboard web untuk tenaga kesehatan.** Aplikasi HP (pasien & kader) ada di root repo. Keduanya memakai **satu backend** dengan kontrak di [`../docs/API.md`](../docs/API.md).

Frontend web **Dashboard Fasilitas Kesehatan** untuk ekosistem TB Mate: pemantauan kepatuhan minum obat pasien tuberkulosis, prioritas intervensi, manajemen pasien & kader, serta laporan/ekspor SITB — sesuai prototype Figma *FINAL PROTOTYPE DASHBOARD* (Kelompok K4: Tuberkulosis dan Penyakit Menular).

> **Act Before Drop-Out** — bagian dari alur *Closed-Loop Care*: Aplikasi Pasien → Aplikasi Kader → Dashboard Faskes.

## Fitur

| Halaman | Isi |
|---|---|
| **Login** | Autentikasi token (JWT), sesi dipulihkan otomatis |
| **Dashboard** | 4 kartu ringkasan, *Live Telemetry Feed* (filter dosis terlewat / efek samping), *Daftar Prioritas Intervensi*, grafik tren kepatuhan & LTFU, beban kerja kader |
| **Intervensi** | Daftar kasus berisiko dengan filter & pencarian, batas waktu respons kader, aksi **Eskalasi Medis**, **Re-assign** kader, detail |
| **Manajemen Pasien** | Tabel pasien (cari, filter fase/status, urutkan, paginasi), **Tambah Pasien** dengan validasi |
| **Detail Pasien** | Progres terapi, kalender kepatuhan bulanan, riwayat keluhan & triase, riwayat follow-up kader, alasan prioritas, jadwal obat, timeline |
| **Manajemen Kader** | Daftar kader + status, panel profil & pasien binaan, tambah/ubah kader |
| **Laporan** | Ringkasan per periode, tren 6 bulan, distribusi fase, unduh template SITB (TB.01/TB.03/TB.04/TB.07), import SITB |
| **Pengaturan** | Profil, ubah kata sandi, info faskes (bisa disimpan), integrasi sistem, preferensi (toggle), audit log |
| Global | Pencarian pasien di topbar, notifikasi, tombol Hotline darurat, responsif (mobile/tablet/desktop) |

## Teknologi

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · TanStack Query · Axios · Recharts · lucide-react · sonner

## Menjalankan

Butuh **Node.js 20+**.

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # buka http://localhost:5173
```

Secara default `VITE_USE_MOCK=true` → web berjalan dengan **data contoh** tanpa backend. Login dengan email apa pun & kata sandi minimal 6 karakter (terisi otomatis: `nakes@rsua.id` / `tbmate123`, khusus data contoh). Isian otomatis ini hanya aktif saat `VITE_USE_MOCK=true`; dengan backend sungguhan form login kosong.

| Script | Fungsi |
|---|---|
| `npm run dev` | Server development |
| `npm run build` | Build produksi ke `dist/` |
| `npm run build:demo` | Build **satu file HTML** mandiri (data contoh) ke `dist-demo/` — untuk presentasi |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm run lint` | Lint dengan oxlint |

## Menyambungkan ke backend

1. Backend mengimplementasikan endpoint `/nakes/...` di **[`../docs/API.md`](../docs/API.md)** (bagian *Tenaga Kesehatan* + *Tambahan opsional untuk UI web*). Bentuk JSON-nya ada di [`src/api/contract.ts`](src/api/contract.ts).
2. Ubah `.env`:
   ```env
   VITE_USE_MOCK=false
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   ```
   Atau, agar bebas CORS saat development:
   ```env
   VITE_USE_MOCK=false
   VITE_API_BASE_URL=/api/v1
   VITE_DEV_PROXY_TARGET=http://localhost:8000
   ```
3. Restart `npm run dev`.

Jika nama field backend berbeda dari kontrak, cukup ubah **`src/api/contract.ts`** (bentuk JSON) dan **`src/api/mappers.ts`** (penerjemah ke tipe internal UI). Format error/pembungkus respons ada di `src/api/client.ts`. Halaman tidak perlu diubah.

## Struktur folder

```
src/
├── api/
│   ├── client.ts            # axios: base URL, token, 401, normalisasi respons/error
│   ├── contract.ts          # bentuk JSON backend (bahasa Indonesia, sesuai docs/API.md)
│   ├── mappers.ts           # JSON backend -> tipe internal UI (satu-satunya tempat penerjemahan)
│   ├── services/index.ts    # semua endpoint /nakes/... (satu tempat)
│   └── mock/                # backend tiruan (aktif bila VITE_USE_MOCK=true)
├── components/
│   ├── ui/                  # atom & molekul: Button, Badge, Card, Modal, Field, dll.
│   ├── layout/              # Sidebar, Topbar, Logo
│   ├── charts/              # grafik Recharts (palet sudah divalidasi buta warna)
│   ├── shared.tsx           # komponen domain: PriorityBadge, KaderCell, dll.
│   └── modals.tsx           # Eskalasi Medis, Re-assign, Import SITB
├── context/AuthContext.tsx  # sesi login
├── hooks/queries.ts         # React Query hooks + cache key + invalidasi setelah aksi
├── lib/                     # env, konstanta label/warna, util format tanggal & angka
├── pages/                   # satu file per halaman
└── types/index.ts           # tipe internal UI (bukan bentuk JSON backend; itu di api/contract.ts)
```

## GitHub & deploy

Workflow `../.github/workflows/deploy-web-demo.yml` otomatis membangun dashboard ke GitHub Pages setiap push ke `main`, terhubung ke backend online (`env.TB_MATE_API` di workflow; kosong = mode mock): dashboard ini tampil di `https://<pemilik>.github.io/<repo>/dashboard/`, aplikasi HP di akar situs. Pemilik repo perlu mengaktifkannya sekali di *Settings → Pages → Source: GitHub Actions*. Demo memakai hash router, jadi tidak perlu pengaturan server.

### Untuk temanmu (backend)

1. `git clone <url-repo>`, lalu `cd web && npm install`.
2. Salin `.env.example` → `.env`, ubah `VITE_USE_MOCK=false` dan `VITE_API_BASE_URL` ke alamat backend.
3. `npm run dev` — semua kebutuhan data ada di `../docs/API.md` (bentuk JSON lengkap di `src/api/contract.ts`).
4. Selama endpoint belum lengkap, jalankan dengan `VITE_USE_MOCK=true` untuk melihat bentuk data contoh (`src/api/mock/`).

## Deploy

`npm run build` menghasilkan folder `dist/` statis (bisa di Vercel, Netlify, Nginx, dsb.). Karena memakai *browser routing*, atur server agar semua path diarahkan ke `index.html` (mis. Nginx `try_files $uri /index.html;`, Vercel/Netlify rewrite ke `/index.html`). Set variabel `VITE_*` di environment build platform deploy.

## Catatan desain

- Warna (palet Tailwind v4, teal `#21968e`), tipografi (DM Sans untuk judul/angka, Inter untuk teks, JetBrains Mono untuk ID pasien), radius, dan tata letak mengikuti export Figma *FINAL PROTOTYPE DASHBOARD*; token ada di `src/index.css` (`@theme`).
- Alur: Login → Pilih Akses → Dashboard. Modal: Detail kasus, Form Eskalasi Medis, Preview Video VDOT, Re-assign, Distribusi Ulang pasien kader, Import SITB.
- Label status selalu disertai teks/ikon (tidak hanya warna); garis LTFU di grafik putus-putus agar terbaca pengguna buta warna.
- Sesuai batasan produk TB Mate: dashboard tidak mendiagnosis atau mengubah dosis; NIK ditampilkan termasking.
