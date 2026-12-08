/**
 * Data contoh peran KADER / PMO (sesuai Figma).
 * Bentuk objek di sini = bentuk JSON yang diharapkan dari backend (lihat docs/API.md bagian Kader).
 */

/** status: 'prioritas' | 'perhatian' | 'normal' */
export const pasienDampingan = [
  {
    id: 'TB-2024-0042', nama: 'Alya Putri', usia: 22, gender: 'Perempuan', status: 'prioritas',
    fase: 'Fase Lanjutan', hariKe: 120, totalHari: 180, mulai: '1 Mar 2026', kepatuhan: 54,
    konfirmasiTerakhir: '4 hari lalu', telepon: '6281234500042',
    alamat: 'Jl. Pulau Kapuk, Gang I No 20', faskes: 'RS Universitas Airlangga',
    statistik: { totalDiminum: 234, terlewat: 6, kepatuhan: 50 },
  },
  {
    id: 'TB-2024-0051', nama: 'Ahmad Fauzi', usia: 28, gender: 'Laki-Laki', status: 'perhatian',
    fase: 'Fase Intensif', hariKe: 38, totalHari: 180, mulai: '3 Jul 2026', kepatuhan: 74,
    konfirmasiTerakhir: 'Hari ini', telepon: '6281234500051',
    alamat: 'Jl. Kaputih IIIC No 1', faskes: 'RS Universitas Airlangga',
    statistik: { totalDiminum: 28, terlewat: 10, kepatuhan: 74 },
  },
  {
    id: 'TB-2024-0063', nama: 'Teguh Prasetyo', usia: 24, gender: 'Laki-Laki', status: 'normal',
    fase: 'Fase Intensif', hariKe: 12, totalHari: 180, mulai: '29 Jul 2026', kepatuhan: 86,
    konfirmasiTerakhir: 'Hari ini', telepon: '6281234500063',
    alamat: 'Jl. Keputih Tegal No 8', faskes: 'Puskesmas Sukolilo',
    statistik: { totalDiminum: 10, terlewat: 2, kepatuhan: 86 },
  },
  {
    id: 'TB-2024-0019', nama: 'Ratna Dewi', usia: 30, gender: 'Perempuan', status: 'normal',
    fase: 'Fase Lanjutan', hariKe: 150, totalHari: 180, mulai: '12 Mar 2026', kepatuhan: 100,
    konfirmasiTerakhir: 'Hari ini', telepon: '6281234500019',
    alamat: 'Jl. Arif Rahman Hakim No 12', faskes: 'RS Universitas Airlangga',
    statistik: { totalDiminum: 150, terlewat: 0, kepatuhan: 100 },
  },
  {
    id: 'TB-2024-0027', nama: 'Yuliana Putri', usia: 32, gender: 'Perempuan', status: 'normal',
    fase: 'Fase Lanjutan', hariKe: 90, totalHari: 180, mulai: '11 Mei 2026', kepatuhan: 100,
    konfirmasiTerakhir: 'Hari ini', telepon: '6281234500027',
    alamat: 'Jl. Medokan Semampir No 3', faskes: 'Puskesmas Sukolilo',
    statistik: { totalDiminum: 90, terlewat: 0, kepatuhan: 100 },
  },
];

export const tugasHariIni = [
  { id: 1, jam: '08.00', judul: 'Melakukan kunjungan ke rumah Alya Putri', lokasi: 'Jl. Kaputih IIIC, NO 1', deskripsi: 'Pantau langsung pasien minum obat pagi dan cek stok obat yang tersisa.', selesai: true },
  { id: 2, jam: '12.00', judul: 'Jemput pasien yang baru terindikasi TB ke puskesmas', lokasi: 'Puskesmas Sukolilo', deskripsi: 'Ambil stok OAT untuk 3 pasien fase lanjutan di bagian farmasi.', selesai: false },
  { id: 3, jam: '16.00', judul: 'Melakukan agenda penyuluhan kepada warga', lokasi: 'Balai Warga Sukolilo', deskripsi: 'Sosialisasi gejala TB dan pentingnya pengobatan tuntas kepada warga RW 03.', selesai: false },
  { id: 4, jam: '20.30', judul: 'Memastikan semua pasien meminum obat malam', lokasi: '', deskripsi: 'Ingatkan jadwal minum obat malam dan tanyakan keluhan mual.', selesai: false },
];

/** tingkat: 'darurat' | 'sedang' | 'ringan' */
export const inboxUrgensi = [
  { id: 1, pasienId: 'TB-2024-0042', nama: 'Alya Putri', jam: '07:00', tingkat: 'darurat', judul: 'Telat minum obat', isi: 'Telat minum obat pada pagi ini, pukul 07:00' },
  { id: 2, pasienId: 'TB-2024-0051', nama: 'Ahmad Fauzi', jam: '07:00', tingkat: 'darurat', judul: 'Gejala berat', isi: 'Mengalami gejala berat berupa batuk berdahak disertai darah dan mual-mual' },
  { id: 3, pasienId: 'TB-2024-0063', nama: 'Teguh Prasetyo', jam: '07:00', tingkat: 'sedang', judul: 'Efek samping', isi: 'Mengalami pusing dan mual-mual disertai demam' },
  { id: 4, pasienId: 'TB-2024-0019', nama: 'Ratna Dewi', jam: '07:00', tingkat: 'ringan', judul: 'Efek samping ringan', isi: 'Badan meriang dan air kencing berwarna merah' },
];

export const kalenderPasien = {
  bulan: 'Agustus', tahun: 2026,
  status: { 1: 'diminum', 2: 'diminum', 3: 'diminum', 4: 'diminum', 5: 'terlewat', 6: 'diminum', 7: 'terlewat', 8: 'terlewat', 9: 'hari-ini' },
};

export const riwayatMinum = [
  { tanggal: 'Minggu, 9 Agustus 2026', status: 'menunggu', keterangan: 'Menunggu konfirmasi pasien' },
  { tanggal: 'Sabtu, 8 Agustus 2026', status: 'terlewat', keterangan: 'Tidak ada konfirmasi' },
  { tanggal: 'Jumat, 7 Agustus 2026', status: 'terlewat', keterangan: 'Tidak ada konfirmasi' },
  { tanggal: 'Kamis, 6 Agustus 2026', status: 'diminum', keterangan: 'Obat diminum pukul 07.12 (video terverifikasi)' },
  { tanggal: 'Rabu, 5 Agustus 2026', status: 'terlewat', keterangan: 'Tidak ada konfirmasi' },
];

export const keluhanPasien = [
  { id: 1, tanggal: '7 Agt 2026', jam: '07.00 WIB', tingkat: 'Berat', keluhan: ['Batuk berdarah', 'Mual/muntah'], catatan: 'Batuk berdahak disertai sedikit darah sejak 2 hari lalu.', foto: null },
  { id: 2, tanggal: '3 Agt 2026', jam: '19.20 WIB', tingkat: 'Sedang', keluhan: ['Pusing', 'Demam'], catatan: 'Pusing setelah minum obat malam.', foto: null },
];

export const jadwalFaskesPasien = {
  bulan: 'Agustus', tahun: 2026, tanggalKontrol: 14,
  tanggal: 'Kamis, 14 Agt 2026', jam: 'Pukul 08:00 – 12:00 WIB', sisaHari: 5,
  lokasi: 'RS Universitas Airlangga', detailLokasi: 'Resepsionis, Lantai 1',
};

export const followUp = [
  { id: 1, pasienId: 'TB-2024-0042', nama: 'Alya Putri', tanggal: '10 Agustus 2026', jam: '08:00 WIB', catatan: 'Pasien lupa minum obat karena begadang. Sudah diingatkan dan dipasang alarm tambahan di HP.', foto: null },
  { id: 2, pasienId: 'TB-2024-0051', nama: 'Ahmad Fauzi', tanggal: '8 Agustus 2026', jam: '16:30 WIB', catatan: 'Keluhan batuk darah dilaporkan ke dokter. Pasien dijadwalkan kontrol lebih awal.', foto: null },
];

/** status: 'terjadwal' | 'selesai' */
export const kunjungan = [
  { id: 1, pasienId: 'TB-2024-0042', nama: 'Alya Putri', alamat: 'Jl. Pulau Kapuk, Gang I No 20', tanggal: '2026-08-19', jam: '09:00', status: 'terjadwal', prioritas: 'prioritas', jarak: '1.4 km', waktuMotor: '5 Menit', waktuJalan: '18 Menit' },
  { id: 2, pasienId: 'TB-2024-0051', nama: 'Ahmad Fauzi', alamat: 'Jl. Kaputih IIIC No 1', tanggal: '2026-08-19', jam: '13:00', status: 'terjadwal', prioritas: 'perhatian', jarak: '2.1 km', waktuMotor: '8 Menit', waktuJalan: '26 Menit' },
  { id: 3, pasienId: 'TB-2024-0027', nama: 'Yuliana Putri', alamat: 'Jl. Medokan Semampir No 3', tanggal: '2026-08-21', jam: '10:00', status: 'terjadwal', prioritas: 'normal', jarak: '3.0 km', waktuMotor: '10 Menit', waktuJalan: '38 Menit' },
  {
    id: 4, pasienId: 'TB-2024-0042', nama: 'Alya Putri', alamat: 'Jl. Pulau Kapuk, Gang I No 20', tanggal: '2026-08-05', jam: '09:00', status: 'selesai', prioritas: 'prioritas', jarak: '1.4 km',
    hasil: {
      kondisi: 'Pasien tampak lemas, batuk masih ada namun berkurang. Obat tersisa 10 butir.',
      hambatan: ['Efek samping obat', 'Lupa minum obat'],
      rekomendasi: 'Pasang alarm tambahan dan libatkan ibu pasien sebagai pengingat minum obat.',
      foto: null,
    },
  },
  {
    id: 5, pasienId: 'TB-2024-0019', nama: 'Ratna Dewi', alamat: 'Jl. Arif Rahman Hakim No 12', tanggal: '2026-08-03', jam: '15:00', status: 'selesai', prioritas: 'normal', jarak: '2.6 km',
    hasil: { kondisi: 'Kondisi baik, tidak ada keluhan.', hambatan: ['Tidak ada hambatan'], rekomendasi: 'Lanjutkan pengobatan sesuai jadwal.', foto: null },
  },
];

export const hambatanKunjungan = [
  'Efek samping obat', 'Lupa minum obat', 'Masalah ekonomi/transportasi', 'Stigma keluarga/orang sekitar', 'Tidak ada hambatan',
];

export const profilKader = {
  id: 'KDR-0007', nama: 'Rara Rahayu', peran: 'Kader/PMO', instansi: 'RS Universitas Airlangga',
  telepon: '+62 812-3456-7890', email: 'rararahayu@gmail.com', wilayah: 'Kelurahan Sukolilo, Surabaya',
  performa: { pasienDampingan: 18, followUpSelesai: 87, kunjunganBulanIni: 12, targetKunjungan: 16 },
};
