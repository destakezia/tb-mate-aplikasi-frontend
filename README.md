# TB Mate — Frontend (Aplikasi HP + Dashboard Web)

Frontend **TB Mate**, platform pendamping pengobatan Tuberkulosis untuk tiga pengguna. Repo ini berisi **dua aplikasi** yang memakai **satu backend** (kontrak di [`docs/API.md`](docs/API.md)):

| Folder | Aplikasi | Pengguna | Teknologi |
| --- | --- | --- | --- |
| `/` (root) | **Aplikasi HP** (tampil seperti HP, bisa dibungkus APK dengan Capacitor) | Pasien & Kader | React 18 + JavaScript + Vite |
| [`web/`](web/) | **Dashboard Faskes** (web desktop) | Tenaga kesehatan | React 19 + TypeScript + Tailwind + Vite |

Masing-masing berdiri sendiri (punya `package.json` sendiri), jadi tim aplikasi HP dan tim web bisa bekerja bersamaan tanpa saling bentrok. Panduan dashboard web: [`web/README.md`](web/README.md).

Ringkasan pengguna:

| Peran | Tampilan | Untuk apa |
| --- | --- | --- |
| **Pasien TB** | Aplikasi HP | Pengingat & konfirmasi minum obat, lapor keluhan, edukasi, forum |
| **Kader / PMO** | Aplikasi HP | Memantau pasien dampingan, follow-up, jadwal & hasil kunjungan rumah |
| **Tenaga Kesehatan** | Dashboard web (folder [`web/`](web/)) | Memantau seluruh pasien faskes, intervensi, kader, laporan SITB |

Desain aplikasi HP mengikuti Figma **"Iterasi 3 - FINAL PROTOTYPE MOBILE"**; dashboard web mengikuti Figma **"Dashboard - FINAL PROTOTYPE DASHBOARD"**.

---

## Cara menjalankan

Butuh [Node.js](https://nodejs.org) versi 20 ke atas.

**Aplikasi HP (pasien & kader)**
```bash
npm install
npm run dev          # http://localhost:5173
```

**Dashboard web (tenaga kesehatan)**
```bash
cd web
npm install
cp .env.example .env
npm run dev          # http://localhost:5173 (jalankan salah satu saja, atau ubah port)
```

Pintasan dari root: `npm run web:install`, `npm run web:dev`, `npm run web:build`. Aplikasi HP tampil dalam bingkai HP.

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Membuat versi produksi di folder `dist/` |
| `npm run preview` | Menjalankan hasil build |

### Demo online (GitHub Pages)

Setiap push ke `main`, workflow [`.github/workflows/deploy-web-demo.yml`](.github/workflows/deploy-web-demo.yml) membangun kedua aplikasi menjadi satu situs yang **terhubung ke backend online** `https://tb-mate-api.vercel.app` (data sungguhan, sama untuk HP dan dashboard):

| Alamat | Isi |
| --- | --- |
| `https://destakezia.github.io/tb-mate-aplikasi-frontend/` | Aplikasi HP (pasien & kader) |
| `https://destakezia.github.io/tb-mate-aplikasi-frontend/dashboard/` | Dashboard Faskes (tenaga kesehatan) |

**Sekali saja, oleh pemilik repo:** *Settings → Pages → Build and deployment → Source: GitHub Actions*, lalu jalankan ulang workflow (tab *Actions*). Tanpa ini deploy gagal dengan `Failed to create deployment (status: 404)`.

Repo ini **private**. Di akun GitHub gratis, Pages hanya bisa untuk repo public; untuk repo private pemilik butuh GitHub Pro/Team. Pilihannya: upgrade akun, jadikan repo public, atau deploy ke hosting lain (mis. Vercel/Netlify) dengan perintah build yang sama seperti di workflow. Situs Pages selalu bisa dibuka publik walaupun repo-nya private.

Alamat backend diatur di `env.TB_MATE_API` pada workflow. Isi dengan `""` untuk kembali ke data contoh (mock) tanpa backend. Akun demo di versi online: email seperti tabel di bawah, kata sandi **bukan** `tbmate123` melainkan sandi demo yang dibagikan pemilik backend.

Versi Pages memakai hash router (alamat seperti `/#/pasien/beranda`) karena hosting statis tidak bisa membuka `/pasien/beranda` secara langsung. Untuk mencoba build yang sama di komputer sendiri: `VITE_BASE=/tb-mate-aplikasi-frontend/ VITE_ROUTER=hash npm run build`.

### Akun untuk mencoba

Saat dijalankan lokal tanpa backend (`VITE_API_BASE_URL` kosong), aplikasi memakai **data contoh (mock)**. **Peran ditentukan dari email** yang dipakai masuk:

| Email | Kata sandi | Masuk sebagai | Halaman awal |
| --- | --- | --- | --- |
| `alyaputri@gmail.com` | `tbmate123` | Pasien TB | `/pasien/beranda` |
| `rararahayu@gmail.com` | `tbmate123` | Kader / PMO | `/kader/beranda` |
| `ratnaindah@gmail.com` | `tbmate123` | Tenaga Kesehatan | **Dashboard web** ([`web/`](web/)), bukan aplikasi HP |

- Kata sandi `tbmate123` hanya untuk **data contoh** dan backend lokal. Jangan dipakai untuk akun sungguhan atau server yang bisa diakses orang lain.
- Akun tenaga kesehatan **ditolak** di aplikasi HP dengan pesan agar memakai Dashboard Faskes.
- Akun baru bisa dibuat di halaman **Daftar**, lalu memilih peran Pasien atau Kader. Akun tenaga kesehatan tidak bisa dibuat sendiri (dibuat admin faskes).

---

## Fitur yang sudah dibuat

### Umum
- Bumper pembuka (logo, nama, dan gambaran singkat aplikasi), perkenalan 3 halaman saat pertama kali dibuka
- Daftar, Masuk, Pilih Peran, **Lupa sandi** (email → kode verifikasi → sandi baru)
- **Login dengan klasifikasi peran dari email** → diarahkan otomatis ke halaman sesuai peran
- Halaman dilindungi sesuai peran (pasien tidak bisa membuka halaman kader, dst.)

### Pasien TB
| Menu | Fitur |
| --- | --- |
| Beranda | Cek kondisi harian (+ pop-up sesuai kondisi), reminder dosis, alarm minum obat, progres pengobatan, jadwal obat hari ini, notifikasi |
| Pengobatan | Konfirmasi minum obat dengan video yang direkam langsung di aplikasi (atau diunggah), kalender kepatuhan + detail per hari, jadwal kontrol & ambil obat |
| Kesehatan | Lapor keluhan TB + foto, riwayat laporan, kontak faskes |
| Dukungan | Pusat edukasi & artikel, forum peer support (baca, posting anonim), pendamping saya |
| Profil | Statistik kepatuhan, **Profil Saya** (edit data diri), Pengaturan Notifikasi, Bahasa, Keamanan Akun (ganti sandi), Kebijakan Privasi, Bantuan & FAQ, keluar akun, Asisten TB (chatbot) |

### Kader / PMO
| Menu | Fitur |
| --- | --- |
| Beranda | Sapaan, tugas tersisa & butuh tindak lanjut, ringkasan pasien, checklist tugas hari ini, inbox urgensi |
| Tugas | Detail tugas + tandai selesai, buat tugas baru |
| Inbox Urgensi | Filter Darurat/Sedang/Ringan, tombol hubungi pasien |
| Panggilan | Layar video call (timer, mic, kamera, speaker, tambah peserta) → pop-up **Lapor Follow-Up** |
| Pasien | Cari & filter pasien dampingan; detail pasien dengan tab **Kepatuhan Obat, Keluhan TB, Jadwal Faskes, Follow-up** |
| Follow-up | Form lapor hasil follow-up (pilih pasien, tanggal, jam, catatan, foto), riwayat follow-up |
| Kunjungan | Kalender kunjungan, tambah/edit jadwal, navigasi ke rumah pasien (buka Google Maps), catat hasil lewat **cerita suara** atau **formulir manual**, riwayat & detail kunjungan |
| Profil | Performa pendampingan, Profil Saya, Wilayah Kerja, Pengaturan Notifikasi, Bahasa, Keamanan Akun, Kebijakan Privasi, Bantuan & FAQ, keluar |

### Tenaga Kesehatan

Seluruh fitur tenaga kesehatan ada di **dashboard web** (folder [`web/`](web/)): login & pilih akses, dashboard dengan live telemetry, intervensi (eskalasi medis, re-assign), manajemen pasien & kader, laporan SITB, pengaturan. Daftar lengkap di [`web/README.md`](web/README.md).

---

## Riwayat pengerjaan

| Tahap | Yang dikerjakan |
| --- | --- |
| 1 | Setup proyek React + Vite, design token warna & font dari Figma |
| 2 | Halaman auth: splash, daftar, masuk, pilih peran |
| 3 | Pasien: beranda, alarm, notifikasi |
| 4 | Pasien: pengobatan, video minum obat, kalender kepatuhan |
| 5 | Pasien: kesehatan, lapor keluhan, riwayat laporan |
| 6 | Pasien: dukungan (edukasi, artikel, forum, pendamping) |
| 7 | Pasien: profil, statistik, asisten TB |
| 8 | Dokumentasi kontrak API untuk backend |
| 9 | Login dengan klasifikasi peran dari email (pasien / kader / tenaga kesehatan) |
| 10 | Seluruh fitur Kader/PMO |
| 11 | Dashboard web Tenaga Kesehatan |
| 12 | Penyesuaian ulang tampilan Kader & Tenaga Kesehatan agar sama dengan Figma |
| 13 | Bumper pembuka & perkenalan, lupa sandi, halaman menu profil, modal Detail/VDOT/Eskalasi dashboard sesuai Figma |

Detail tiap tahap bisa dilihat di tab **Commits** GitHub.

---

## Struktur folder

```
web/                        # Dashboard Faskes (aplikasi terpisah, lihat web/README.md)
.github/workflows/          # CI: demo aplikasi HP + dashboard web ke GitHub Pages
docs/API.md                 # KONTRAK API untuk SEMUA aplikasi (pasien, kader, nakes)
src/                        # Aplikasi HP (pasien & kader)
├── App.jsx                 # Daftar semua halaman aplikasi HP (routing) + pengaman per peran
├── main.jsx                # Titik masuk aplikasi
├── components/             # Komponen yang dipakai ulang
│   ├── kader/              #   badge status, pemilih tanggal, input foto
├── context/AuthContext.jsx # Menyimpan user yang sedang login
├── data/
│   ├── mockData.js         # Data contoh pasien + akun demo
│   └── mockKader.js        # Data contoh kader
├── pages/
│   ├── auth/               # Bumper, Perkenalan, Masuk, Daftar, Lupa Sandi, Pilih Peran
│   ├── akun/               # Menu profil bersama pasien & kader (Profil Saya, Notifikasi, dst.)
│   ├── pasien/             # Halaman peran Pasien
│   └── kader/              # Halaman peran Kader/PMO
├── services/
│   ├── api.js              # SATU-SATUNYA tempat request ke backend
│   └── useApi.js           # Hook untuk memanggil API dari halaman
├── utils/                  # Helper peran & tanggal
└── styles/                 # CSS global + CSS per fitur
```

---

## Untuk tim Backend

Frontend **sudah siap disambungkan**. Yang perlu dilakukan:

1. Baca **[docs/API.md](docs/API.md)**: daftar semua endpoint (Auth, Pasien, Kader, Tenaga Kesehatan), method, contoh JSON request/response, dan ringkasan tabel & logika yang dibutuhkan.
2. Bentuk data aplikasi HP sama persis dengan isi folder [`src/data/`](src/data/); bentuk data dashboard web didefinisikan di [`web/src/api/contract.ts`](web/src/api/contract.ts) (contoh isi: [`web/src/api/mock/`](web/src/api/mock/)).
3. **Peran user**: kirim `user.role` (`pasien` | `kader` | `nakes` | `null`) di response login. Aplikasi HP hanya menerima `pasien`/`kader`; akun `nakes` dipakai di dashboard web (login dengan `portal: "nakes"`).
4. Untuk mencoba frontend dengan backend:
   ```bash
   cp .env.example .env
   # isi di .env:
   VITE_API_BASE_URL=http://localhost:8000/api
   ```
   Jalankan ulang `npm run dev`. Semua request sekarang menuju backend, bukan data mock. Untuk dashboard web, ubah `web/.env` (`VITE_USE_MOCK=false` dan `VITE_API_BASE_URL`).
5. Aktifkan **CORS** untuk origin `http://localhost:5173`.

Autentikasi memakai **Bearer token**: setelah login/daftar, frontend menyimpan `token` lalu mengirimnya di header `Authorization: Bearer <token>`.

Yang masih perlu keputusan tim (belum tersambung): login Google, push notification, panggilan video sungguhan, peta sungguhan, dan sinkronisasi SITB. Detailnya di bagian akhir [docs/API.md](docs/API.md).

---

## Alur kerja Git (untuk anggota tim)

- **Tim aplikasi HP** bekerja di folder `src/` (root); **tim web** bekerja di folder `web/`. Karena terpisah, jarang bentrok.
- **Perubahan kontrak API** (`docs/API.md`) sebaiknya dibahas bersama: itu satu-satunya titik temu ketiga peran dan backend.

```bash
git pull                       # ambil perubahan terbaru dulu
git checkout -b fitur/nama-fitur
# ... ubah kode ...
git add .
git commit -m "feat: deskripsi singkat"
git push -u origin fitur/nama-fitur
```

Lalu buat **Pull Request** di GitHub supaya dicek sebelum digabung ke `main`.

Format pesan commit: `feat:` fitur baru, `fix:` perbaikan, `style:` tampilan, `docs:` dokumentasi, `chore:` pengaturan proyek.
