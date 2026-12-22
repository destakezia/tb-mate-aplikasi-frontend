# Kontrak API — TB Mate (Aplikasi)

Dokumen ini berisi daftar endpoint yang **dipanggil frontend**. Implementasinya ada di [`src/services/api.js`](../src/services/api.js).
Contoh isi data lengkap ada di [`src/data/mockData.js`](../src/data/mockData.js).

## Aturan umum

- Base URL diatur lewat `VITE_API_BASE_URL` (contoh: `http://localhost:8000/api`).
- Request dan response memakai **JSON**, kecuali upload file yang memakai `multipart/form-data`.
- Endpoint selain `/auth/login` dan `/auth/register` wajib menyertakan header:
  ```
  Authorization: Bearer <token>
  ```
- Response boleh dibungkus `{ "data": ... }` atau langsung objeknya. Frontend menerima keduanya.
- **Keamanan:** semua token dan kata sandi di dokumen ini hanya placeholder (`<token JWT>`, `<kata sandi>`). Jangan pernah menaruh kunci API, token, atau kata sandi sungguhan di repo, termasuk folder `docs/`. Simpan di `.env` (sudah masuk `.gitignore`); kunci layanan pihak ketiga hanya disimpan di backend, bukan di variabel `VITE_*` karena nilainya ikut terbaca di file JavaScript yang dikirim ke browser.
- Jika gagal, kirim status HTTP 4xx/5xx dengan body:
  ```json
  { "message": "Email atau kata sandi salah" }
  ```
  Isi `message` akan ditampilkan ke pengguna.

## Ringkasan endpoint

| Method | Endpoint | Fungsi | Dipakai di halaman |
| --- | --- | --- | --- |
| POST | `/auth/register` | Daftar akun | Daftar |
| POST | `/auth/login` | Masuk | Masuk |
| PUT | `/auth/role` | Simpan peran (pasien/kader) | Pilih Peran |
| GET | `/auth/me` | Data user login | — |
| POST | `/auth/login` + `portal: "nakes"` | Masuk akun institusi | Dashboard: Masuk |
| GET | `/pasien/beranda` | Reminder, progres, jadwal hari ini | Beranda |
| POST | `/pasien/kondisi-harian` | Kirim kondisi hari ini | Beranda |
| GET | `/pasien/notifikasi` | Daftar notifikasi | Notifikasi |
| GET | `/pasien/pengobatan` | Konfirmasi, kalender, jadwal kontrol | Pengobatan |
| POST | `/pasien/konfirmasi-minum-obat` | Upload video minum obat | Pengobatan |
| GET | `/pasien/kepatuhan` | Statistik & detail per hari | Kalender Kepatuhan |
| GET | `/master/keluhan` | Daftar pilihan keluhan | Lapor Keluhan |
| GET | `/pasien/laporan` | Riwayat laporan keluhan | Kesehatan, Riwayat |
| POST | `/pasien/laporan` | Kirim laporan keluhan + foto | Lapor Keluhan |
| GET | `/pasien/faskes` | Kontak fasilitas kesehatan | Kesehatan |
| GET | `/edukasi/artikel?kategori=` | Daftar artikel | Pusat Edukasi |
| GET | `/edukasi/artikel/:id` | Detail artikel | Artikel |
| GET | `/forum/cerita?q=` | Daftar cerita forum | Forum |
| GET | `/forum/cerita/:id` | Detail cerita + balasan | Cerita |
| POST | `/forum/cerita` | Posting cerita (anonim) | Posting Cerita |
| GET | `/pasien/pendamping` | Data kader pendamping | Pendamping Saya |
| GET | `/pasien/profil` | Profil + statistik kepatuhan | Profil |
| POST | `/auth/lupa-sandi` | Kirim kode verifikasi ke email `{ email }` | Lupa Sandi (HP & dashboard) |
| POST | `/auth/lupa-sandi/verifikasi` | Cek kode 6 angka `{ email, kode }` → `{ resetToken }` | Lupa Sandi |
| POST | `/auth/lupa-sandi/reset` | Simpan sandi baru `{ resetToken, password }` | Lupa Sandi |
| PUT | `/auth/sandi` | Ganti sandi saat login `{ lama, baru }` | Keamanan Akun, Pengaturan dashboard |
| PUT | `/akun/profil` | Ubah data diri `{ nama, telepon, alamat, tanggalLahir, gender }` | Profil Saya |
| POST | `/akun/foto` | Ganti foto profil (`multipart/form-data`, field `foto`, JPG/PNG/WEBP) → user dengan `foto` = URL baru | Profil Saya, Pengaturan dashboard |
| DELETE | `/akun/foto` | Hapus foto profil → user dengan `foto: null` | Profil Saya, Pengaturan dashboard |
| GET | `/akun/preferensi` | Preferensi notifikasi & bahasa | Pengaturan Notifikasi, Bahasa |
| PUT | `/akun/preferensi` | Simpan preferensi (sebagian field) | Pengaturan Notifikasi, Bahasa |
| GET | `/master/faq` | Daftar pertanyaan umum `[{ q, a }]` | Bantuan & FAQ |
| POST | `/akun/bantuan` | Kirim pesan ke tim dukungan `{ pesan }` | Bantuan & FAQ |

---

## Detail

### Auth

**POST `/auth/register`**
```json
// request
{ "nama": "Alya Putri", "email": "alyaputri@gmail.com", "password": "<kata sandi>" }
// response
{ "token": "<token JWT>", "user": { "id": "TB-2024-0042", "nama": "Alya Putri", "email": "alyaputri@gmail.com", "role": null } }
```

**POST `/auth/login`**
```json
// request
{ "email": "alyaputri@gmail.com", "password": "<kata sandi>" }
// response
{ "token": "<token JWT>", "user": { "id": "TB-2024-0042", "nama": "Alya Putri", "email": "alyaputri@gmail.com", "role": "pasien" } }
```

#### Klasifikasi peran dari email

Frontend **tidak** menebak peran sendiri. Peran diambil dari `user.role` di response login, lalu user diarahkan:

| `role` | Diarahkan ke | Keterangan |
| --- | --- | --- |
| `"pasien"` | `/pasien/beranda` | Aplikasi pasien |
| `"kader"` | `/kader/beranda` | Aplikasi kader/PMO |
| `"nakes"` | **Ditolak di aplikasi HP** (pesan: pakai Dashboard Faskes). Dashboard web ([`web/`](../web/)) mengarahkan ke Pilih Akses lalu Dashboard | Dashboard web faskes |
| `null` | `/pilih-peran` | Akun baru, belum memilih peran |

Jadi backend cukup menyimpan kolom `role` di tabel user. Akun `nakes` **dibuat oleh admin faskes** (tidak bisa dipilih sendiri di halaman Pilih Peran).

Saat login dari dashboard web, frontend mengirim `"portal": "nakes"`. Jika akun bukan `nakes`, balas status `403` dengan `{ "message": "Akun ini bukan akun tenaga kesehatan." }`.

Akun contoh untuk **mode mock**: `alyaputri@gmail.com` (pasien), `rararahayu@gmail.com` (kader), `ratnaindah@gmail.com` (nakes, hanya untuk dashboard web). Kata sandinya ada di tabel *Akun untuk mencoba* di [README](../README.md) dan hanya berlaku untuk data contoh. Backend boleh membuat akun yang sama untuk pengembangan lokal, tetapi server yang bisa diakses orang lain **tidak boleh** memakai sandi tersebut.

Pesan error yang diharapkan: `401` "Kata sandi salah.", `404` "Email belum terdaftar. Silakan daftar terlebih dahulu.", `409` (register) "Email sudah terdaftar. Silakan masuk."

**PUT `/auth/role`**
```json
// request — role: "pasien" | "kader"
{ "role": "pasien" }
// response
{ "role": "pasien" }
```

### Beranda

**GET `/pasien/beranda`**
```json
{
  "reminder": { "jam": "07:00", "obat": "Isoniazid (300mg) + Rifampisin (600mg)", "aturan": "Diminum saat perut kosong / sebelum makan" },
  "progres": {
    "persen": 67, "faseAktif": "Fase Lanjutan", "tanggalMulai": "2026-03-01",
    "hariBerjalan": 120, "totalHari": 180,
    "fase": [
      { "nama": "Fase Intensif", "durasi": "2 bulan - 4 obat", "status": "selesai" },
      { "nama": "Fase Lanjutan", "durasi": "4 bulan - 2 obat", "status": "berjalan" }
    ]
  },
  "jadwal": [
    { "sesi": "Pagi", "jam": "07:00", "obat": [ { "nama": "Isoniazid", "aturan": "Sebelum Makan", "dosis": "300 Mg" } ] }
  ],
  "adaNotifikasiBaru": true
}
```

**POST `/pasien/kondisi-harian`**
```json
// kondisi: "sehat" | "kurang_sehat" | "buruk"
{ "kondisi": "kurang_sehat" }
```

**GET `/pasien/notifikasi`**: array berisi `{ id, tipe: "obat" | "kontrol", judul, isi, tanggal, jam }`

### Pengobatan

**GET `/pasien/pengobatan`**
```json
{
  "konfirmasi": { "obat": "Isoniazid (300mg) + Rifampisin (600mg)", "sudahKonfirmasi": false },
  "kalender": { "bulan": "Agustus", "tahun": 2026, "status": { "1": "diminum", "5": "terlewat", "9": "hari-ini" } },
  "kontrol": {
    "stokHampirHabis": true, "tanggal": "Kamis, 14 Agt 2026", "jam": "Pukul 08:00 – 12:00 WIB",
    "sisaHari": 5, "lokasi": "Rumah Sakit Universitas Airlangga", "detailLokasi": "Resepsionis, Lantai 1"
  },
  "streakHari": 4
}
```

**POST `/pasien/konfirmasi-minum-obat`** (`multipart/form-data`)
| Field | Tipe | Keterangan |
| --- | --- | --- |
| `video` | file (video/*) | Rekaman pasien meminum obat. Aplikasi merekam MP4 (atau WebM) dengan suara bila mikrofon diizinkan, paling lama 1 menit dan di bawah 4 MB |

Response: `{ "ok": true, "streakHari": 4 }`

**GET `/pasien/kepatuhan`**
```json
{
  "statistik": { "totalDiminum": 234, "terlewat": 6, "kepatuhan": 50 },
  "hari": [ { "hari": "Rab", "tgl": "05" } ],
  "jadwal": {
    "05": [ { "sesi": "Pagi", "jam": "07.00", "status": "diminum", "obat": [ { "nama": "Isoniazid", "aturan": "Sebelum Makan", "dosis": "300 Mg" } ] } ]
  }
}
```

### Kesehatan

**GET `/master/keluhan`**: array string, contoh `["Batuk berdahak", "Sesak napas", "Demam kurang dari 3 hari"]`. Daftar lengkapnya ada di `src/utils/triase.js` (`DAFTAR_GEJALA`).

**GET `/pasien/laporan`**: array berisi:
```json
{
  "id": 1, "judul": "Keluhan TB", "tanggal": "7 Agt 2026", "jam": "07.00 WIB",
  "tingkat": "Berat", "level": "merah",
  "penanganan": "Kader & tenaga kesehatan",
  "alasan": "Tanda bahaya: Batuk bercampur darah",
  "saran": "Laporanmu sudah diteruskan ke kader pendamping dan tenaga kesehatan…",
  "keluhan": ["Batuk bercampur darah"], "catatan": "…", "foto": "https://…/foto.jpg"
}
```
`level`: `"hijau" | "kuning" | "merah"`, ditampilkan sebagai `tingkat` `"Ringan" | "Sedang" | "Berat"`.

**Triase tiga tingkat (wajib dijalankan backend).** Aturannya sama dengan `src/utils/triase.js`, sesuai Laporan Akhir bab 4.4.1:
- **Merah**: batuk bercampur darah, sesak napas, kulit/mata menguning, urine gelap/feses pucat, ruam/bintik merah di kulit, penglihatan kabur, demam ≥ 3 hari. Diteruskan ke Inbox Urgensi kader (label Darurat) **dan** Daftar Prioritas Intervensi faskes.
- **Kuning**: mual/muntah, nafsu makan turun, nyeri ulu hati, nyeri sendi, kesemutan, nyeri dada, demam < 3 hari, keringat malam, berat badan turun, benjolan leher. Masuk Inbox Urgensi kader.
- **Hijau**: batuk berdahak, mudah lelah, urine/keringat oranye (efek rifampisin). Cukup edukasi.
- Kuning **naik ke merah** bila ada 3 atau lebih sekaligus, atau keluhan yang sama berulang dari laporan sebelumnya.

Frontend menghitung triase yang sama hanya untuk mode mock; di produksi yang dipakai hasil dari backend. Aturan ini perlu divalidasi dokter spesialis paru.

**POST `/pasien/laporan`** (`multipart/form-data`)
| Field | Tipe | Keterangan |
| --- | --- | --- |
| `keluhan[]` | string (boleh lebih dari satu) | Keluhan yang dipilih |
| `catatan` | string | Catatan tambahan (boleh kosong) |
| `foto` | file (image/*) | Opsional |

Response: satu objek laporan (format sama seperti di atas).

**GET `/pasien/faskes`**: `{ "nama": "Poli TB RS Universitas Airlangga", "telepon": "(031) 5820280" }`

### Dukungan

**GET `/edukasi/artikel?kategori=Pengobatan`**: `kategori` opsional, salah satu dari `Pengobatan | Efek Samping | Gaya Hidup`
```json
[
  {
    "id": "kepatuhan-minum-obat", "kategori": "Pengobatan",
    "judul": "Mengapa Kepatuhan Minum Obat Sangat Penting?",
    "penulis": "Sari Wijaya", "tanggal": "10 Juli 2026",
    "warna": ["#2f8f86", "#9fd7cf"],
    "kutipan": "Minum obat bukan sekadar…",
    "bagian": [ { "judul": "Memastikan Efektivitas…", "isi": "Setiap obat dirancang…" } ]
  }
]
```
`gambar` = URL foto sampul (opsional). Kalau kosong, sampul memakai warna pertama dari `warna`.

**GET `/forum/cerita?q=`** dan **GET `/forum/cerita/:id`**
```json
{
  "id": 1, "penulis": "Andika Jaya", "tanggal": "26 Juli 2026",
  "dilihat": 120, "suka": 70, "komentar": 5,
  "isi": "Awal terdiagnosis TBC…", "lanjutan": "Dari pengalaman ini…",
  "balasan": [ { "penulis": "Rina Putri", "isi": "Sangat menginspirasi…" } ]
}
```

**POST `/forum/cerita`**: `{ "isi": "Teks cerita" }`. Cerita diposting **anonim**. Response: objek cerita baru.

**GET `/pasien/pendamping`**
```json
{
  "nama": "Bu Rara Rahayu", "peran": "Kader TB/PMO", "instansi": "RS Universitas Airlangga",
  "whatsapp": "6281234567890", "telepon": "081234567890",
  "catatan": { "isi": "Alya menunjukkan kemajuan…", "oleh": "Bu Rara", "tanggal": "1 Agustus 2026" },
  "riwayatKunjungan": [ { "tanggal": "15 Juli 2026", "catatan": "Kunjungan rutin mingguan. Kondisi baik." } ]
}
```

### Profil

**GET `/pasien/profil`**
```json
{
  "id": "TB-2024-0042", "nama": "Alya Putri", "email": "alyaputri@gmail.com",
  "fase": "Fase Lanjutan", "hariKe": 120, "foto": "https://…/foto-profil.jpg",
  "statistik": { "totalDiminum": 171, "terlewat": 1, "kepatuhan": 98 }
}
```

### Akun (menu Profil pasien & kader)

**GET `/akun/preferensi`**
```json
{ "pengingatObat": true, "pengingatKontrol": true, "pesanKader": true, "forum": false, "jamPengingat": "07:00", "suaraAlarm": true, "bahasa": "id",
  "samarkanNotifikasi": true, "aksesPendamping": true, "modeOffline": true }
```
Menu **Mode Privat & Offline** (pasien):
- `samarkanNotifikasi`: push notification tidak boleh memuat kata "TB" atau nama obat (contoh judul: "Pengingat harian").
- `aksesPendamping`: kalau `false`, endpoint kader tidak boleh mengembalikan data pengobatan pasien ini (persetujuan pasien, UU PDP No. 27/2022).
- `modeOffline`: aplikasi menyimpan konfirmasi obat & laporan di perangkat lalu mengirimnya saat online; backend perlu menerima data dengan waktu kejadian aslinya.
`bahasa`: `"id" | "jv" | "en"`. Untuk kader, field yang sama dipakai dengan arti: `pengingatObat` = inbox urgensi, `pengingatKontrol` = jadwal kunjungan, `pesanKader` = pesan dari faskes, `forum` = ringkasan mingguan.

**Lupa sandi**: kode verifikasi 6 angka dikirim ke email dan sebaiknya berlaku 10 menit. Mode mock menerima kode 6 angka apa pun.

---

## Kader / PMO

Data contoh lengkap: [`src/data/mockKader.js`](../src/data/mockKader.js). Semua endpoint butuh token user ber-role `kader`, dan hanya mengembalikan pasien **dampingan kader tersebut**.

| Method | Endpoint | Fungsi | Halaman |
| --- | --- | --- | --- |
| GET | `/kader/beranda` | Profil singkat, tugas hari ini, 2 inbox teratas, ringkasan pasien | Beranda |
| GET | `/kader/inbox` | Semua pesan urgensi | Inbox Urgensi |
| GET | `/kader/tugas/:id` | Detail tugas | Detail Tugas |
| POST | `/kader/tugas` | Buat tugas `{ judul, jam: "HH:mm", lokasi? }` | Buat Tugas |
| PATCH | `/kader/tugas/:id` | Tandai selesai `{ selesai: true }` | Beranda, Detail Tugas |
| GET | `/kader/pasien` | Daftar pasien dampingan | Pasien |
| POST | `/kader/pasien` | Daftarkan pasien baru | Pasien Baru |
| GET | `/kader/pasien/:id` | Detail + kalender + riwayat minum + keluhan + jadwal faskes + follow-up | Detail Pasien |
| GET | `/kader/follow-up?q=` | Riwayat follow-up | Riwayat Follow-Up |
| POST | `/kader/follow-up` | Lapor follow-up (multipart) | Lapor Follow-Up |
| GET | `/kader/kunjungan` | Semua kunjungan (terjadwal + selesai) | Kunjungan |
| GET | `/kader/kunjungan/:id` | Detail kunjungan | Navigasi, Detail Riwayat |
| POST | `/kader/kunjungan` | Tambah jadwal `{ pasienId, tanggal: "YYYY-MM-DD", jam: "HH:mm" }` | Tambah Jadwal |
| PUT | `/kader/kunjungan/:id` | Ubah jadwal (body sama) | Edit Jadwal |
| POST | `/kader/kunjungan/:id/hasil` | Catat hasil kunjungan (multipart) | Formulir Hasil Kunjungan |
| GET | `/master/hambatan-kunjungan` | Pilihan hambatan (array string) | Formulir Hasil Kunjungan |
| GET | `/kader/profil` | Profil + performa | Profil |

**GET `/kader/beranda`**
```json
{
  "profil": { "nama": "Rara Rahayu", "instansi": "RS Universitas Airlangga" },
  "tugas": [ { "id": 1, "jam": "08.00", "judul": "Kunjungan rumah Alya Putri", "lokasi": "Jl. Kaputih IIIC, NO 1", "deskripsi": "…", "selesai": true } ],
  "inbox": [ { "id": 1, "pasienId": "TB-2024-0042", "nama": "Alya Putri", "jam": "07:00", "tingkat": "darurat", "judul": "Telat minum obat", "isi": "…" } ],
  "jumlahInboxBaru": 2,
  "ringkasan": { "total": 5, "normal": 3, "perhatian": 1, "prioritas": 1 }
}
```
`tingkat`: `"darurat" | "sedang" | "ringan"`. Backend yang menentukan tingkat (mis. dari keluhan berat atau dosis terlewat beruntun).

**Objek pasien dampingan** (`GET /kader/pasien`)
```json
{
  "id": "TB-2024-0042", "nama": "Alya Putri", "usia": 22, "gender": "Perempuan",
  "status": "prioritas", "fase": "Fase Lanjutan", "hariKe": 120, "totalHari": 180,
  "mulai": "1 Mar 2026", "kepatuhan": 54, "konfirmasiTerakhir": "4 hari lalu",
  "telepon": "6281234500042", "alamat": "Jl. Pulau Kapuk, Gang I No 20", "faskes": "RS Universitas Airlangga",
  "statistik": { "totalDiminum": 234, "terlewat": 6, "kepatuhan": 50 }
}
```
`status`: `"prioritas" | "perhatian" | "normal"`. `telepon` format internasional tanpa `+` (dipakai untuk link WhatsApp).

**GET `/kader/pasien/:id`**: objek pasien di atas ditambah:
```json
{
  "kalender": { "bulan": "Agustus", "tahun": 2026, "status": { "1": "diminum", "5": "terlewat", "9": "hari-ini" } },
  "riwayatMinum": [ { "tanggal": "Kamis, 6 Agustus 2026", "status": "diminum", "keterangan": "Obat diminum pukul 07.12" } ],
  "keluhan": [ { "id": 1, "tanggal": "7 Agt 2026", "jam": "07.00 WIB", "tingkat": "Berat", "keluhan": ["Batuk berdarah"], "catatan": "…", "foto": null } ],
  "jadwalFaskes": { "bulan": "Agustus", "tahun": 2026, "tanggalKontrol": 14, "tanggal": "Kamis, 14 Agt 2026", "jam": "Pukul 08:00 – 12:00 WIB", "sisaHari": 5, "lokasi": "RS Universitas Airlangga", "detailLokasi": "Resepsionis, Lantai 1" },
  "followUp": [ { "id": 1, "tanggal": "10 Agustus 2026", "jam": "08:00 WIB", "catatan": "…", "foto": null } ]
}
```
`riwayatMinum[].status`: `"diminum" | "terlewat" | "menunggu"`.

**POST `/kader/follow-up`** (`multipart/form-data`)
| Field | Tipe | Keterangan |
| --- | --- | --- |
| `pasienId` | string | Wajib |
| `tanggal` | string | Contoh `9 Agustus 2026` |
| `jam` | string | `HH:mm` |
| `catatan` | string | Wajib |
| `status` | string | Wajib: `"selesai" \| "dipantau" \| "eskalasi"` |
| `foto` | file (image/*) | Opsional |

`status: "eskalasi"` meneruskan kasus ke Daftar Prioritas Intervensi faskes (risiko `tinggi`, `catatanKader` = catatan follow-up). Riwayat follow-up mengembalikan field `status` yang sama.

**POST `/kader/pasien`** (kader mendaftarkan pasien baru, JSON):
`{ nama, nik?, tanggalLahir: "YYYY-MM-DD", gender, telepon, alamat, mulai: "YYYY-MM-DD", fase, persetujuan: true }`.
Response: objek pasien dampingan baru. Pasien juga harus muncul di `/nakes/pasien` faskes kader tersebut, dan backend mengirim undangan masuk aplikasi ke nomor/email pasien.

**Objek kunjungan** (`GET /kader/kunjungan`)
```json
{
  "id": 1, "pasienId": "TB-2024-0042", "nama": "Alya Putri", "alamat": "Jl. Pulau Kapuk, Gang I No 20",
  "tanggal": "2026-08-19", "jam": "09:00", "status": "terjadwal", "prioritas": "prioritas",
  "jarak": "1.4 km", "waktuMotor": "5 Menit", "waktuJalan": "18 Menit",
  "hasil": null
}
```
Setelah dicatat, `status` menjadi `"selesai"` dan `hasil` berisi `{ "kondisi": "…", "hambatan": ["Lupa minum obat"], "rekomendasi": "…", "foto": "https://…" }`.
`jarak`/`waktu*` boleh dihitung backend (mis. dari koordinat), atau dikosongkan. Tombol "Mulai Navigasi" membuka Google Maps memakai `alamat`.

**POST `/kader/kunjungan/:id/hasil`** (`multipart/form-data`): `kondisi` (wajib), `hambatan[]` (wajib, boleh lebih dari satu), `rekomendasi`, `foto` (opsional).

> Fitur **Cerita dengan suara** memakai Web Speech API di browser (bahasa `id-ID`) untuk mengubah suara menjadi teks lalu mengisi formulir. Backend tidak perlu endpoint khusus; yang dikirim tetap formulir di atas.

**GET `/kader/profil`**
```json
{
  "nama": "Rara Rahayu", "peran": "Kader/PMO", "instansi": "RS Universitas Airlangga",
  "telepon": "+62 812-3456-7890", "email": "rararahayu@gmail.com", "wilayah": "Kelurahan Sukolilo, Surabaya",
  "performa": { "pasienDampingan": 18, "followUpSelesai": 87, "bulanAktif": 12, "kunjunganBulanIni": 12, "targetKunjungan": 16 }
}
```

---

## Tenaga Kesehatan (Dashboard web)

Dashboard ini adalah aplikasi web terpisah di folder [`web/`](../web/) (bukan bagian aplikasi HP). Data contoh lengkap: [`web/src/api/mock/`](../web/src/api/mock/); bentuk JSON-nya didefinisikan di [`web/src/api/contract.ts`](../web/src/api/contract.ts). Semua endpoint butuh token user ber-role `nakes`, dan data dibatasi ke **faskes milik user tersebut**.

| Method | Endpoint | Fungsi | Halaman |
| --- | --- | --- | --- |
| GET | `/nakes/dashboard` | Statistik, telemetri, prioritas, tren, beban kader | Dashboard |
| GET | `/nakes/intervensi?q=&risiko=` | Daftar pasien butuh intervensi | Intervensi |
| POST | `/nakes/intervensi/:pasienId/eskalasi` | Eskalasi ke dokter `{ catatan }` | Intervensi |
| POST | `/nakes/intervensi/:pasienId/reassign` | Pindah kader `{ kaderId }` | Intervensi |
| GET | `/nakes/pasien?q=&fase=` | Ringkasan + daftar pasien faskes | Manajemen Pasien |
| POST | `/nakes/pasien` | Tambah pasien | Manajemen Pasien |
| GET | `/nakes/pasien/:id` | Detail: timeline terapi, kepatuhan mingguan, riwayat follow-up | Manajemen Pasien (Detail) |
| GET | `/nakes/kader` | Ringkasan + daftar kader | Manajemen Kader |
| POST | `/nakes/kader` | Tambah kader `{ nama, wilayah, telepon, email }` | Manajemen Kader |
| PUT | `/nakes/kader/:id` | Ubah data kader `{ nama, wilayah, telepon, email, status }` | Manajemen Kader (ikon pensil) |
| POST | `/nakes/kader/:id/distribusi-ulang` | Bagi ulang pasien kader ke kader terdekat → `{ ok, dipindahkan }` | Profile Kader |
| GET | `/nakes/laporan?periode=` | Ringkasan, tren, daftar template SITB | Laporan |
| GET | `/nakes/laporan/:templateId/unduh?periode=` | **File** laporan (xlsx/csv/pdf) | Laporan |
| POST | `/nakes/sitb/impor` | Impor data dari SITB → `{ ok, jumlah }` | Dashboard |
| GET | `/nakes/pengaturan` | Info faskes, integrasi, preferensi, audit log | Pengaturan |
| PUT | `/nakes/pengaturan/faskes` | Simpan info faskes | Pengaturan |
| PUT | `/nakes/pengaturan/preferensi` | Simpan preferensi (sebagian field) | Pengaturan |

**GET `/nakes/dashboard`**
```json
{
  "ringkasan": { "pasienAktif": 1092, "kepatuhan": 88.4, "kepatuhanDelta": 2.1, "risikoTinggi": 14, "kaderAktif": 48, "intensif": 928, "lanjutan": 164, "ltfu": 42, "kasusSukses": 42, "rataPasienKader": 15, "followUpKader": 6 },
  "telemetri": [ { "id": 1, "tipe": "vdot", "pasien": "Pak Budi", "pasienId": "TB-RSUA-031", "isi": "Mengirim bukti Video VDOT — Konsumsi Pagi", "waktu": "2 menit lalu", "status": "terverifikasi", "video": true } ],
  "prioritas": [ "…objek intervensi…" ],
  "tren": { "bulan": ["Mar","Apr","Mei","Jun","Jul","Agt"], "semua": [84,85,85.5,86,87,88.4], "intensif": [], "lanjutan": [], "ltfu": [12,10,11,9,10,8] },
  "bebanKader": [ "…objek kader…" ]
}
```
`telemetri[].tipe`: `"vdot" | "efek" | "dosis" | "sync" | "verif"`; `status`: `"terverifikasi" | "diteruskan" | "tersinkron" | null`; `video: true` menampilkan tombol **Lihat** (pratinjau Video VDOT) dan disertai `videoUrl` (alamat berkas yang bisa diputar browser). Filter "Dosis Terlewat" = `tipe: "dosis"`, "Efek Samping" = `tipe: "efek"`. Idealnya feed ini real-time (WebSocket/SSE); untuk awal cukup di-polling.

**Objek intervensi / pasien faskes**
```json
{
  "id": "TB-RSUA-092", "nama": "Alya Putri", "usia": 22, "risiko": "tinggi",
  "masalah": "Lewat 6 Dosis Berturut-turut", "fase": "Fase Intensif",
  "kader": "Bu Rara", "wilayah": "Wilayah A", "sumber": "Mobile App 1-Tap & VDOT Sync", "waktu": "2 jam lalu",
  "alamat": "Jl. Pulau Kapuk, Gang I No 20, Surabaya", "telepon": "6281234500042", "terakhirDipantau": "4 hari lalu",
  "dosisMinggu": [true, true, false, false, false, false, false],
  "efekSamping": [ { "tanggal": "8 Agt", "isi": "Batuk berdahak disertai darah" } ],
  "catatanKader": "Pasien sering begadang dan lupa minum obat pagi.",
  "kepatuhan": 29
}
```
`dosisMinggu` = 7 nilai Senin–Minggu, dipakai modal **Detail**. `alamat`, `telepon`, `masalah`, `sumber` dipakai modal **Eskalasi Medis**.
`risiko`: `"tinggi" | "perhatian" | "normal"`. `kepatuhan` hanya wajib di `/nakes/pasien`. Response `/nakes/pasien` berbentuk `{ "ringkasan": {…}, "data": [ … ] }`.

**POST `/nakes/pasien`**: `{ nama, nik (16 digit), usia, gender, fase, kaderId, telepon, alamat }`.

**GET `/nakes/pasien/:id`**: objek pasien di atas ditambah:
```json
{
  "timeline": [{ "label": "Fase Intensif (2 bulan)", "waktu": "Mar – Apr 2026", "status": "selesai" }],
  "kepatuhanMingguan": [{ "minggu": "Minggu 1 Agt", "persen": 68 }],
  "followUp": [{ "id": 1, "tanggal": "10 Agustus 2026", "oleh": "Bu Rara", "catatan": "…", "status": "dipantau" }]
}
```
`timeline[].status`: `"selesai" | "berjalan" | "menunggu"`.

**Objek kader**
```json
{ "id": "K-01", "nama": "Bu Rara", "status": "Kunjungan Rumah", "wilayah": "Wilayah A", "pasien": 18, "bergabung": "Jan 2024", "sukses": 94, "telepon": "6281200000001", "email": "rararahayu@tbmate.id", "bulanAktif": 12, "kunjunganHariIni": 2, "kunjunganSelesai": 2 }
```
`status`: `"Aktif Online" | "Kunjungan Rumah" | "Istirahat"`. Response `/nakes/kader`: `{ "ringkasan": { "total", "kunjunganHariIni", "rataSukses", "tidakAktif" }, "data": [ … ] }`.

**GET `/nakes/laporan`**: `{ "ringkasan": {…}, "tren": {…}, "template": [ { "id": "tb07", "kode": "TB07", "nama": "Register Pasien TB", "info": "1.092 catatan · Excel (.xlsx)" } ] }`

**GET `/nakes/pengaturan`**
```json
{
  "faskes": { "kode": "3578011001", "nama": "RSUA Surabaya", "alamat": "…", "telepon": "(031) 5501234", "email": "rsua@sby.go.id", "penanggungJawab": "dr. Ratna Indah, Sp.P" },
  "integrasi": [ { "nama": "Sinkronisasi SITB Nasional", "status": "Terhubung" } ],
  "preferensi": { "notifikasiPushDarurat": true, "sinkronOtomatis": true, "wajibVdot": false },
  "auditLog": [ { "waktu": "9 Agt 2026 08:12", "user": "dr. Ratna Indah", "aksi": "Eskalasi medis pasien TB-RSUA-882" } ]
}
```

### Tambahan opsional untuk UI web (aman diabaikan backend)

Dashboard web memakai field/endpoint tambahan berikut supaya tampilannya selengkap Figma. Semuanya **opsional**: kalau tidak ada, UI memakai nilai bawaan (lihat `web/src/api/mappers.ts`) atau menyembunyikan bagian terkait.

| Di mana | Tambahan | Dipakai untuk |
| --- | --- | --- |
| Objek intervensi/pasien | `kaderId`, `gender` (`L`/`P`), `triase` (`merah`/`kuning`/`hijau`), `dibuatPada` & `batasWaktu` (ISO), `status` (`baru`/`ditangani_kader`/`dieskalasi`/`selesai`), `jenisTb` (`SO`/`RO`), `hariKe`, `totalHari`, `hasil`, `konfirmasiTerakhir` | Filter per kader, label "Lewat batas", progres terapi |
| `GET /nakes/pasien/:id` | `nik` (dimasking), `mulai`, `akhirFaseIntensif`, `kontrolBerikutnya`, `faktorRisiko[]`, `alasanPrioritas[]`, `regimen[{obat,dosis,waktu}]`, `statistik{diminum,terlewat,beruntun}`, `persetujuanKader`, `laporanKeluhan[{id,waktu,gejala[],triase,catatan,foto,ditanganiOleh,status}]`, `followUp[].metode` | Halaman Detail Pasien |
| `GET /nakes/pasien?kaderId=` | filter pasien per kader | Panel Profil Kader & Distribusi Ulang |
| `GET /nakes/pasien/:id/kepatuhan?bulan=YYYY-MM` | `[{ tanggal, status: "diminum"\|"terlambat"\|"terlewat"\|"belum", dikonfirmasiPada, metode }]` | Kalender kepatuhan |
| `GET /nakes/kader/:id/laporan?periode=YYYY-MM` | **File** laporan kinerja kader | Tombol "Laporan" di Profil Kader |
| Objek kader | `bergabungPada` (ISO), `followUpSelesai`, `followUpTertunda`, `kunjunganBulanIni{selesai,target}` | Grafik beban kerja, panel profil |
| `GET /nakes/dashboard` | `ringkasan.terakhirSinkron` (ISO), `telemetri[].dibuatPada`, `telemetri[].verifikasi{terverifikasi,catatan}` | Pill "Sinkron … menit lalu", pratinjau Video VDOT |
| `GET /nakes/laporan?periode=YYYY-MM` | `ringkasan` = `{ kepatuhan, kepatuhanDelta, ltfu, kohortAktif, intensifPersen, kasusSukses, intensif, lanjutan }`, `tren` sama bentuknya dengan `tren` di dashboard | Halaman Laporan |
| `GET /nakes/pasien` | `ringkasan` = `{ total, intensif, lanjutan, risikoLtfu }` | Kartu ringkasan Manajemen Pasien |
| `GET /nakes/kader` | `ringkasan` = `{ total, kunjunganHariIni, rataSukses, tidakAktif }` | Kartu ringkasan Manajemen Kader |
| `POST /nakes/intervensi/:pasienId/eskalasi` | body juga memuat `urgensi` (`segera`/`terjadwal`), `jadwal` (ISO), `dokter` | Form Eskalasi Medis |
| `POST /nakes/intervensi/:pasienId/reassign` | body juga memuat `alasan` | Modal Re-assign |
| `POST /nakes/sitb/impor` | menerima `multipart/form-data` (`file`); response boleh memuat `diperbarui`, `dilewati`, `galat[{baris,pesan}]` | Modal Import SITB |
| `GET /nakes/laporan/:templateId/unduh` | query `format=xlsx\|pdf\|csv` | Pilihan format unduhan |

Catatan bentuk respons:
- Respons boleh dibungkus `{ "data": ... }` **hanya bila itu satu-satunya key**. `GET /nakes/pasien` dan `GET /nakes/kader` yang berbentuk `{ "ringkasan": {…}, "data": […] }` dikirim apa adanya.
- `GET /nakes/intervensi` boleh berupa array langsung atau `{ "data": [...] }`. Filter lanjutan, pengurutan, dan paginasi tabel dilakukan di sisi web.
- Notifikasi (lonceng di header web) dibentuk dari `telemetri` bertipe `efek`/`dosis`; status "sudah dibaca" disimpan di browser, jadi **tidak ada endpoint notifikasi** untuk web.
- Panel kiri halaman login web memakai angka statis, jadi **tidak ada endpoint statistik publik**.
- Logout hanya membuang token di klien (tidak ada endpoint).
- Ubah profil & ganti sandi di Pengaturan web memakai `PUT /akun/profil` (`{ nama, jabatan, email }`) dan `PUT /auth/sandi` (`{ lama, baru }`) yang sama dengan aplikasi HP.

---

## Kebutuhan backend (ringkasan)

**Tabel/data utama yang dibutuhkan:**
- `users`: id, nama, email (unik), password (hash), `role` (`pasien` | `kader` | `nakes` | null), faskes_id
- `faskes`: info faskes + preferensi
- `pasien`: data medis, fase, tanggal mulai, kader pendamping (`kader_id`), faskes
- `konfirmasi_minum_obat`: per hari per sesi, status + video
- `laporan_keluhan`: keluhan[], catatan, foto, tingkat
- `tugas_kader`, `follow_up`, `kunjungan` (+ hasil kunjungan), `inbox_urgensi`
- `artikel`, `cerita_forum` + balasan
- `audit_log`

**Logika yang dikerjakan backend:**
1. Menentukan **peran** user saat login (kolom `role`).
2. Menghitung **kepatuhan** (%) dan status kalender (`diminum`/`terlewat`).
3. Menjalankan **triase tiga tingkat** keluhan (lihat bagian Kesehatan) dan menentukan **status pasien** (normal/perhatian/prioritas).
4. Membuat **inbox urgensi** untuk kader dan **daftar intervensi** untuk faskes (mis. dosis terlewat berulang, keluhan merah, follow-up berstatus eskalasi).
5. **Eskalasi berbatas waktu**: kasus yang belum ditindaklanjuti kader sampai batas waktu tingkat triasenya diteruskan otomatis ke faskes.
6. **Pengingat cadangan** lewat SMS/WhatsApp bila notifikasi aplikasi tidak dibaca; teks notifikasi mengikuti `samarkanNotifikasi`.
7. **Sinkronisasi offline**, ekspor ke SITB/SATUSEHAT (HL7 FHIR), dan **audit log** setiap akses data pasien.
8. Membatasi akses: pasien hanya datanya sendiri, kader hanya pasien dampingannya, nakes hanya faskesnya.

**Hal lain:**
- Upload file (foto, video) memakai `multipart/form-data`. Kembalikan URL file yang bisa dibuka browser.
- Aktifkan **CORS** untuk `http://localhost:5173`.
- Belum tersambung (butuh keputusan tim): **Login Google** (OAuth client ID), **push notification/alarm** sungguhan, **panggilan video** (WebRTC atau layanan pihak ketiga; sementara bisa diarahkan ke WhatsApp), **peta sungguhan** (Google Maps/Leaflet dengan koordinat pasien), dan sinkronisasi **SITB**.
