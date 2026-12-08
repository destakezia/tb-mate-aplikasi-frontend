# TB Mate — Aplikasi (Frontend)

Frontend **TB Mate**, platform pendamping pengobatan Tuberkulosis untuk tiga pengguna:

| Peran | Tampilan | Untuk apa |
| --- | --- | --- |
| **Pasien TB** | Aplikasi HP | Pengingat & konfirmasi minum obat, lapor keluhan, edukasi, forum |
| **Kader / PMO** | Aplikasi HP | Memantau pasien dampingan, follow-up, jadwal & hasil kunjungan rumah |
| **Tenaga Kesehatan** | Dashboard web | Memantau seluruh pasien faskes, intervensi, kader, laporan SITB |

Dibangun dengan **React + Vite**. Desain mengikuti Figma halaman **"Iterasi 3 - FINAL PROTOTYPE MOBILE"** (termasuk bagian *Dashboard* untuk tenaga kesehatan).

---

## Cara menjalankan

Butuh [Node.js](https://nodejs.org) versi 18 ke atas.

```bash
npm install
npm run dev
```

Buka http://localhost:5173. Aplikasi pasien & kader tampil dalam bingkai HP; dashboard tenaga kesehatan tampil lebar.

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan |
| `npm run build` | Membuat versi produksi di folder `dist/` |
| `npm run preview` | Menjalankan hasil build |

### Akun untuk mencoba

Selama backend belum tersambung, aplikasi memakai **data contoh (mock)**. **Peran ditentukan dari email** yang dipakai masuk:

| Email | Kata sandi | Masuk sebagai | Halaman awal |
| --- | --- | --- | --- |
| `alyaputri@gmail.com` | `tbmate123` | Pasien TB | `/pasien/beranda` |
| `rararahayu@gmail.com` | `tbmate123` | Kader / PMO | `/kader/beranda` |
| `ratnaindah@gmail.com` | `tbmate123` | Tenaga Kesehatan | `/nakes/dashboard` |

- Dashboard tenaga kesehatan juga punya halaman login sendiri: **`/nakes/masuk`**.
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
| Pengobatan | Konfirmasi minum obat dengan video, kalender kepatuhan + detail per hari, jadwal kontrol & ambil obat |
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

### Tenaga Kesehatan (dashboard web)
| Menu | Fitur |
| --- | --- |
| Masuk | Login akun institusi, lupa kata sandi, pilih akses & faskes |
| Dashboard | Statistik utama, live telemetry feed (pratinjau **Video VDOT**), daftar prioritas intervensi, tren kepatuhan + LTFU (grafik), beban kerja kader, impor dari SITB, notifikasi & menu akun di header |
| Intervensi | Tabel pasien eskalasi, filter & cari, modal **Detail** pasien, form **Eskalasi Medis**, **Re-assign kader**, paginasi |
| Manajemen Pasien | Ringkasan per fase, cari/filter, detail pasien, tambah pasien |
| Manajemen Kader | Daftar kader + kinerja, panel Profile Kader (performa, distribusi ulang), hubungi via WhatsApp, tambah & ubah data kader |
| Laporan | Grafik tren 6 bulan, distribusi fase, unduh template laporan SITB |
| Pengaturan | Info faskes (bisa disimpan), koneksi & integrasi, preferensi sistem (toggle), audit log, akun & ganti kata sandi |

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
src/
├── App.jsx                 # Daftar semua halaman (routing) + pengaman per peran
├── main.jsx                # Titik masuk aplikasi
├── components/             # Komponen yang dipakai ulang
│   ├── kader/              #   badge status, pemilih tanggal, input foto
│   └── nakes/              #   layout dashboard (sidebar + header), grafik
├── context/AuthContext.jsx # Menyimpan user yang sedang login
├── data/
│   ├── mockData.js         # Data contoh pasien + akun demo
│   ├── mockKader.js        # Data contoh kader
│   └── mockNakes.js        # Data contoh dashboard faskes
├── pages/
│   ├── auth/               # Bumper, Perkenalan, Masuk, Daftar, Lupa Sandi, Pilih Peran
│   ├── akun/               # Menu profil bersama pasien & kader (Profil Saya, Notifikasi, dst.)
│   ├── pasien/             # Halaman peran Pasien
│   ├── kader/              # Halaman peran Kader/PMO
│   └── nakes/              # Halaman dashboard Tenaga Kesehatan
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
2. Bentuk data yang diharapkan sama persis dengan isi folder [`src/data/`](src/data/).
3. **Peran user**: kirim `user.role` (`pasien` | `kader` | `nakes` | `null`) di response login. Frontend mengarahkan user berdasarkan nilai ini.
4. Untuk mencoba frontend dengan backend:
   ```bash
   cp .env.example .env
   # isi di .env:
   VITE_API_BASE_URL=http://localhost:8000/api
   ```
   Jalankan ulang `npm run dev`. Semua request sekarang menuju backend, bukan data mock.
5. Aktifkan **CORS** untuk origin `http://localhost:5173`.

Autentikasi memakai **Bearer token**: setelah login/daftar, frontend menyimpan `token` lalu mengirimnya di header `Authorization: Bearer <token>`.

Yang masih perlu keputusan tim (belum tersambung): login Google, push notification, panggilan video sungguhan, peta sungguhan, dan sinkronisasi SITB. Detailnya di bagian akhir [docs/API.md](docs/API.md).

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

Format pesan commit: `feat:` fitur baru, `fix:` perbaikan, `style:` tampilan, `docs:` dokumentasi, `chore:` pengaturan proyek.
