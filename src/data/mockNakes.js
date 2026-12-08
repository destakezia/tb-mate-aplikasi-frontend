/**
 * Data contoh dashboard TENAGA KESEHATAN / faskes (sesuai Figma "Dashboard").
 * Bentuk objek = bentuk JSON yang diharapkan dari backend (lihat docs/API.md bagian Nakes).
 */

export const faskes = {
  kode: '3578011001', nama: 'RSUA Surabaya', namaLengkap: 'RS Universitas Airlangga',
  alamat: 'Jl. Prof. Dr. Moestopo No.6-8, Surabaya', telepon: '(031) 5501234', email: 'rsua@sby.go.id',
  penanggungJawab: 'dr. Ratna Indah, Sp.P',
};

export const ringkasan = {
  pasienAktif: 1092, kepatuhan: 88.4, kepatuhanDelta: 2.1, risikoTinggi: 14, kaderAktif: 48,
  intensif: 928, lanjutan: 164, ltfu: 42, kasusSukses: 42, rataPasienKader: 15,
  followUpKader: 6,
};

/**
 * Feed aktivitas dari aplikasi pasien & kader.
 * tipe: 'vdot' | 'efek' | 'dosis' | 'sync' | 'verif'
 * status: 'terverifikasi' | 'diteruskan' | 'tersinkron' | null
 */
export const telemetri = [
  { id: 1, tipe: 'vdot', pasien: 'Pak Budi', pasienId: 'TB-RSUA-031', isi: 'Mengirim bukti Video VDOT — Konsumsi Pagi', waktu: '2 menit lalu', status: 'terverifikasi', video: true },
  { id: 2, tipe: 'efek', pasien: 'Alya Putri', pasienId: 'TB-RSUA-092', isi: 'Batuknya parah hingga sesak nafas dan berdarah', waktu: '5 menit lalu', status: 'diteruskan' },
  { id: 3, tipe: 'sync', pasien: 'Pak Agus', pasienId: 'TB-RSUA-058', isi: '1-Tap Offline Sync — Data diterima dari penyimpanan lokal', waktu: '12 menit lalu', status: 'tersinkron' },
  { id: 4, tipe: 'verif', pasien: 'Bu Ratna', pasienId: 'TB-RSUA-057', isi: 'Verifikasi VDOT selesai — Kepatuhan minggu ini 100%', waktu: '20 menit lalu', status: 'terverifikasi' },
  { id: 5, tipe: 'dosis', pasien: 'Pak Rudi', pasienId: 'TB-RSUA-457', isi: 'Tidak ada konfirmasi minum obat selama 7 hari', waktu: '1 jam lalu', status: 'diteruskan' },
  { id: 6, tipe: 'efek', pasien: 'Bu Marlina', pasienId: 'TB-RSUA-124', isi: 'Melaporkan mual hebat & pusing berat setelah minum obat', waktu: '2 jam lalu', status: null },
];

/** Hari pada kartu "Kepatuhan dosis minggu ini". */
export const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

/** risiko: 'tinggi' | 'perhatian' | 'normal' */
const DATA_INTERVENSI = [
  {
    id: 'TB-RSUA-092', nama: 'Alya Putri', usia: 22, risiko: 'tinggi', masalah: 'Lewat 6 Dosis Berturut-turut', fase: 'Fase Intensif', kader: 'Bu Rara', wilayah: 'Wilayah A', sumber: 'Mobile App 1-Tap & VDOT Sync', waktu: '2 jam lalu',
    alamat: 'Jl. Pulau Kapuk, Gang I No 20, Surabaya', telepon: '6281234500042', terakhirDipantau: '4 hari lalu',
    dosisMinggu: [true, true, false, false, false, false, false],
    efekSamping: [{ tanggal: '8 Agt', isi: 'Batuk berdahak disertai darah' }, { tanggal: '6 Agt', isi: 'Mual dan sesak nafas' }],
    catatanKader: 'Pasien sering begadang dan lupa minum obat pagi. Keluarga sudah diminta ikut mengingatkan.',
  },
  {
    id: 'TB-RSUA-124', nama: 'Bu Marlina', usia: 38, risiko: 'perhatian', masalah: 'Efek Samping: Mual & Pusing Berat', fase: 'Fase Intensif', kader: 'Pak Dodi', wilayah: 'Wilayah B', sumber: 'Symptom Tracker App', waktu: '45 menit lalu',
    alamat: 'Jl. Kaputih IIIC No 1, Surabaya', telepon: '6281234500124', terakhirDipantau: 'Hari ini',
    dosisMinggu: [true, true, true, true, false, true, true],
    efekSamping: [{ tanggal: '9 Agt', isi: 'Mual hebat dan pusing berat' }],
    catatanKader: 'Obat tetap diminum, tetapi pasien merasa pusing 1 jam setelahnya.',
  },
  {
    id: 'TB-RSUA-457', nama: 'Pak Rudi', usia: 52, risiko: 'tinggi', masalah: 'LTFU - Tidak Respon 7 Hari', fase: 'Fase Lanjutan', kader: 'Bu Sari', wilayah: 'Wilayah C', sumber: 'Kader Report', waktu: '1 hari lalu',
    alamat: 'Jl. Keputih Tegal No 8, Surabaya', telepon: '6281234500457', terakhirDipantau: '7 hari lalu',
    dosisMinggu: [false, false, false, false, false, false, false],
    efekSamping: [],
    catatanKader: 'Rumah kosong saat dikunjungi dua kali. Nomor telepon tidak aktif.',
  },
  {
    id: 'TB-RSUA-390', nama: 'Bu Dewi', usia: 29, risiko: 'perhatian', masalah: 'Jadwal Konsul Terlewat', fase: 'Fase Intensif', kader: 'Bu Yuli', wilayah: 'Wilayah A', sumber: 'VDOT Reminder Miss', waktu: '3 jam lalu',
    alamat: 'Jl. Arif Rahman Hakim No 12, Surabaya', telepon: '6281234500390', terakhirDipantau: 'Kemarin',
  },
  { id: 'TB-RSUA-089', nama: 'Bu Siti', usia: 42, risiko: 'tinggi', masalah: 'Efek Samping: Ruam Kulit', fase: 'Fase Intensif', kader: 'Pak Dodi', wilayah: 'Wilayah B', sumber: 'Symptom Tracker App', waktu: '2 jam lalu' },
  { id: 'TB-RSUA-882', nama: 'Pak Slamet', usia: 45, risiko: 'tinggi', masalah: 'Lewat 3 Dosis Berturut-turut', fase: 'Fase Intensif', kader: 'Bu Rara', wilayah: 'Wilayah A', sumber: 'Mobile App 1-Tap', waktu: '4 jam lalu' },
  { id: 'TB-RSUA-310', nama: 'Pak Hendra', usia: 47, risiko: 'tinggi', masalah: 'Hasil Sputum Belum Konversi', fase: 'Fase Intensif', kader: 'Pak Bima', wilayah: 'Wilayah D', sumber: 'Input Faskes', waktu: '5 jam lalu' },
  { id: 'TB-RSUA-266', nama: 'Pak Joko', usia: 36, risiko: 'perhatian', masalah: 'Video VDOT Tidak Jelas', fase: 'Fase Lanjutan', kader: 'Bu Rina', wilayah: 'Wilayah E', sumber: 'VDOT App', waktu: '6 jam lalu' },
  { id: 'TB-RSUA-178', nama: 'Pak Sugeng', usia: 61, risiko: 'normal', masalah: 'Pemeriksaan Rutin', fase: 'Fase Lanjutan', kader: 'Pak Bima', wilayah: 'Wilayah D', sumber: 'Auto-check VDOT', waktu: '1 jam lalu' },
  { id: 'TB-RSUA-031', nama: 'Pak Budi', usia: 34, risiko: 'normal', masalah: 'Pemeriksaan Rutin', fase: 'Fase Intensif', kader: 'Bu Yuli', wilayah: 'Wilayah A', sumber: 'VDOT App', waktu: '30 menit lalu' },
  { id: 'TB-RSUA-232', nama: 'Bu Ani', usia: 55, risiko: 'normal', masalah: 'Kontrol Rutin', fase: 'Fase Lanjutan', kader: 'Bu Sari', wilayah: 'Wilayah C', sumber: 'Kader Report', waktu: '1 jam lalu' },
];

/** Lengkapi kolom detail yang tidak diisi di atas (supaya modal Detail selalu punya data). */
export const intervensi = DATA_INTERVENSI.map((p) => ({
  alamat: 'Kec. Sukolilo, Surabaya', telepon: '6281234500000', terakhirDipantau: 'Hari ini',
  dosisMinggu: p.risiko === 'normal' ? [true, true, true, true, true, true, true] : [true, true, true, false, true, false, false],
  efekSamping: [], catatanKader: 'Belum ada catatan dari kader.',
  ...p,
}));

export const pasien = intervensi.map((p, i) => ({
  ...p,
  kepatuhan: [29, 86, 0, 71, 57, 43, 64, 79, 100, 100, 93][i],
}));

export const kader = [
  { id: 'K-01', nama: 'Bu Rara', status: 'Kunjungan Rumah', wilayah: 'Wilayah A', pasien: 18, bergabung: 'Jan 2024', sukses: 94, telepon: '6281200000001', email: 'rararahayu@tbmate.id', bulanAktif: 12, kunjunganHariIni: 2, kunjunganSelesai: 2 },
  { id: 'K-02', nama: 'Pak Dodi', status: 'Aktif Online', wilayah: 'Wilayah B', pasien: 15, bergabung: 'Mar 2024', sukses: 88, telepon: '6281200000002', email: 'dodi@tbmate.id', bulanAktif: 10, kunjunganHariIni: 1, kunjunganSelesai: 0 },
  { id: 'K-03', nama: 'Bu Sari', inisial: 'SR', status: 'Kunjungan Rumah', wilayah: 'Wilayah C', pasien: 14, bergabung: 'Feb 2024', sukses: 91, telepon: '6281200000003', email: 'sari@tbmate.id', bulanAktif: 11, kunjunganHariIni: 1, kunjunganSelesai: 1 },
  { id: 'K-04', nama: 'Pak Bima', status: 'Aktif Online', wilayah: 'Wilayah D', pasien: 16, bergabung: 'Jan 2024', sukses: 96, telepon: '6281200000004', email: 'bima@tbmate.id', bulanAktif: 12, kunjunganHariIni: 0, kunjunganSelesai: 0 },
  { id: 'K-05', nama: 'Bu Rina', inisial: 'RI', status: 'Istirahat', wilayah: 'Wilayah E', pasien: 12, bergabung: 'Apr 2024', sukses: 87, telepon: '6281200000005', email: 'rina@tbmate.id', bulanAktif: 9, kunjunganHariIni: 0, kunjunganSelesai: 0 },
  { id: 'K-06', nama: 'Bu Yuli', status: 'Aktif Online', wilayah: 'Wilayah A', pasien: 13, bergabung: 'Mei 2024', sukses: 90, telepon: '6281200000006', email: 'yuli@tbmate.id', bulanAktif: 8, kunjunganHariIni: 0, kunjunganSelesai: 0 },
];

export const ringkasanKader = { total: 48, kunjunganHariIni: 4, rataSukses: 94, tidakAktif: 2 };

/** Tren kepatuhan 6 bulan (%) dan jumlah LTFU. */
export const tren = {
  bulan: ['Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt'],
  semua: [84, 85, 85.5, 86, 87, 88.4],
  intensif: [80, 82, 83, 83.5, 85, 86],
  lanjutan: [88, 89, 89, 90, 91, 92],
  ltfu: [12, 10, 11, 9, 10, 8],
};

export const templateSitb = [
  { id: 'tb07', kode: 'TB07', nama: 'Register Pasien TB', info: '1.092 catatan · Excel (.xlsx)' },
  { id: 'tb05', kode: 'TB05', nama: 'Konversi Sputum', info: '856 catatan · Excel (.xlsx)' },
  { id: 'tb11', kode: 'TB11', nama: 'Laporan Hasil Pengobatan', info: '385 catatan · Excel (.xlsx)' },
  { id: 'tb12', kode: 'TB12', nama: 'Laporan Triwulan', info: 'Periode Jul-Agt 2026 · PDF + Excel' },
];

export const integrasi = [
  { nama: 'Sinkronisasi SITB Nasional', status: 'Terhubung' },
  { nama: 'VDOT Server', status: 'Online' },
  { nama: 'Mobile App Backend', status: 'Online' },
  { nama: 'Backup Server', status: 'Aktif' },
];

export const preferensi = { notifikasiPushDarurat: true, sinkronOtomatis: true, wajibVdot: false };

export const auditLog = [
  { waktu: '9 Agt 2026 08:12', user: 'dr. Ratna Indah', aksi: 'Eskalasi medis pasien TB-RSUA-882' },
  { waktu: '9 Agt 2026 07:40', user: 'dr. Ratna Indah', aksi: 'Re-assign kader untuk TB-RSUA-457 ke Bu Sari' },
  { waktu: '8 Agt 2026 16:05', user: 'Sistem', aksi: 'Sinkronisasi SITB berhasil (1.092 catatan)' },
  { waktu: '8 Agt 2026 10:21', user: 'dr. Ratna Indah', aksi: 'Ekspor laporan TB07' },
];
