# TB Mate — Aplikasi (Frontend)

Frontend aplikasi mobile **TB Mate**, pendamping pengobatan Tuberkulosis untuk **Pasien TB** dan **Kader/PMO**.
Dibangun dengan **React + Vite** dan tampil seperti aplikasi ponsel (di layar besar ditampilkan dalam bingkai HP).

Desain mengikuti Figma halaman **"Iterasi 3 - FINAL PROTOTYPE MOBILE"**.

> Repo ini khusus **aplikasi mobile**. Versi web/dashboard dibuat di repo terpisah.

---

## Cara menjalankan

Butuh [Node.js](https://nodejs.org) versi 18 ke atas.

```bash
npm install
npm run dev
```

Buka http://localhost:5173 di browser. Supaya tampilannya seperti di HP, buka DevTools (F12) lalu aktifkan mode perangkat (Ctrl+Shift+M).

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Membuat versi produksi di folder `dist/` |
| `npm run preview` | Menjalankan hasil build |

### Login untuk mencoba

Selama backend belum tersambung, aplikasi memakai **data contoh (mock)**. Isi email dan kata sandi apa saja di halaman Masuk, lalu pilih peran **Pasien TB**.

---

## Status fitur

| Peran | Fitur | Status |
| --- | --- | --- |
| Umum | Splash, Daftar, Masuk, Pilih Peran | ✅ |
| Pasien | Beranda (cek kondisi harian, reminder dosis, progres, jadwal obat) | ✅ |
| Pasien | Alarm minum obat & Notifikasi | ✅ |
| Pasien | Pengobatan (video minum obat, kalender kepatuhan, jadwal kontrol) | ✅ |
| Pasien | Kesehatan (lapor keluhan + foto, riwayat laporan, kontak faskes) | ✅ |
| Pasien | Dukungan (edukasi & artikel, forum peer support, pendamping) | ✅ |
| Pasien | Profil & statistik kepatuhan, Asisten TB | ✅ |
| Kader/PMO | Beranda, Pasien Dampingan, Follow-up, Kunjungan, Profil | ⏳ tahap berikutnya |

---

## Struktur folder

```
src/
├── App.jsx              # Daftar semua halaman (routing)
├── main.jsx             # Titik masuk aplikasi
├── components/          # Komponen yang dipakai ulang (TopBar, BottomNav, Modal, dll.)
├── context/
│   └── AuthContext.jsx  # Menyimpan data user yang sedang login
├── data/
│   └── mockData.js      # Data contoh = bentuk JSON yang diharapkan dari backend
├── pages/
│   ├── auth/            # Splash, Masuk, Daftar, Pilih Peran
│   ├── pasien/          # Semua halaman peran Pasien
│   └── kader/           # Halaman peran Kader (sementara placeholder)
├── services/
│   ├── api.js           # ⭐ SATU-SATUNYA tempat request ke backend
│   └── useApi.js        # Hook untuk memanggil API dari halaman
└── styles/              # CSS global (warna, font) dan CSS per fitur
```

---

## Untuk tim Backend 👋

Frontend **sudah siap disambungkan**. Yang perlu dilakukan:

1. Baca **[docs/API.md](docs/API.md)**. Di sana ada daftar endpoint, method, dan contoh JSON request/response yang dipakai frontend.
2. Bentuk data yang diharapkan sama persis dengan isi [`src/data/mockData.js`](src/data/mockData.js).
3. Untuk mencoba frontend dengan backend kalian:
   ```bash
   cp .env.example .env
   # lalu isi di .env:
   VITE_API_BASE_URL=http://localhost:8000/api
   ```
   Jalankan ulang `npm run dev`. Semua request sekarang menuju backend, bukan ke data mock.
4. Aktifkan **CORS** di backend untuk origin `http://localhost:5173`.

Autentikasi memakai **Bearer token**. Setelah login/daftar, frontend menyimpan `token` lalu mengirimnya di header `Authorization: Bearer <token>` pada setiap request.

---

## Alur kerja Git (untuk anggota tim)

```bash
git pull                       # ambil perubahan terbaru dulu
git checkout -b fitur/nama-fitur
# ... ubah kode ...
git add .
git commit -m "feat: deskripsi singkat"
git push -u origin fitur/nama-fitur
```

Lalu buat **Pull Request** di GitHub supaya dicek sebelum digabung ke `main`.

Format pesan commit: `feat:` untuk fitur baru, `fix:` untuk perbaikan, `docs:` untuk dokumentasi, `chore:` untuk pengaturan proyek.
