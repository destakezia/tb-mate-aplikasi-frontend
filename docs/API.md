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

---

## Detail

### Auth

**POST `/auth/register`**
```json
// request
{ "nama": "Alya Putri", "email": "alyaputri@gmail.com", "password": "rahasia123" }
// response
{ "token": "eyJhbGciOi...", "user": { "id": "TB-2024-0042", "nama": "Alya Putri", "email": "alyaputri@gmail.com", "role": null } }
```

**POST `/auth/login`**
```json
// request
{ "email": "alyaputri@gmail.com", "password": "rahasia123" }
// response: sama seperti register. Isi `role` jika user sudah pernah memilih peran.
```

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
| `video` | file (video/*) | Rekaman pasien meminum obat |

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

**GET `/master/keluhan`**: array string, contoh `["Batuk berdahak", "Sesak napas", "Demam"]`

**GET `/pasien/laporan`**: array berisi:
```json
{
  "id": 1, "judul": "Keluhan TB", "tanggal": "7 Agt 2026", "jam": "07.00 WIB",
  "tingkat": "Berat",
  "keluhan": ["Mual/muntah"], "catatan": "Rasa mual muncul…", "foto": "https://…/foto.jpg"
}
```
`tingkat`: `"Ringan" | "Sedang" | "Berat"`. Tingkatnya **ditentukan backend**.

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
`warna` = 2 warna gradasi untuk sampul. Kalau backend nanti punya gambar sampul, tambahkan field `gambar` (URL), nanti frontend menyesuaikan.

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
  "fase": "Fase Lanjutan", "hariKe": 120, "foto": null,
  "statistik": { "totalDiminum": 171, "terlewat": 1, "kepatuhan": 98 }
}
```

---

## Belum ada di frontend (catatan untuk nanti)

- Endpoint peran **Kader/PMO** (daftar pasien dampingan, follow-up, kunjungan) akan ditambahkan saat halaman Kader dibuat.
- **Login Google** (butuh Google OAuth client ID dari backend).
- **Push notification / alarm** sungguhan (butuh service worker atau dibungkus aplikasi native).
