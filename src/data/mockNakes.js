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
  intensif: 928, lanjutan: 164, ltfu: 42, kasusSukses: 42,
};

/** tipe: 'dosis' | 'efek' */
export const telemetri = [
  { id: 1, tipe: 'dosis', pasien: 'Pak Slamet', isi: 'Melewatkan dosis pagi (3 hari berturut-turut)', waktu: '2 menit lalu' },
  { id: 2, tipe: 'efek', pasien: 'Bu Marlina', isi: 'Melaporkan mual hebat & pusing berat', waktu: '10 menit lalu' },
  { id: 3, tipe: 'dosis', pasien: 'Pak Rudi', isi: 'Tidak ada konfirmasi VDOT 7 hari', waktu: '1 jam lalu' },
  { id: 4, tipe: 'efek', pasien: 'Bu Siti', isi: 'Ruam kulit & gatal setelah minum obat', waktu: '2 jam lalu' },
  { id: 5, tipe: 'dosis', pasien: 'Bu Dewi', isi: 'Jadwal kontrol terlewat', waktu: '3 jam lalu' },
];

/** risiko: 'tinggi' | 'perhatian' | 'normal' */
export const intervensi = [
  { id: 'TB-RSUA-882', nama: 'Pak Slamet', usia: 45, risiko: 'tinggi', masalah: 'Lewat 3 Dosis Berturut-turut', fase: 'Fase Intensif', kader: 'Bu Yuli', wilayah: 'Wilayah A', sumber: 'Mobile App & Tap & VDOT Sync', waktu: '2 jam lalu' },
  { id: 'TB-RSUA-124', nama: 'Bu Marlina', usia: 38, risiko: 'perhatian', masalah: 'Efek Samping: Mual & Pusing Berat', fase: 'Fase Intensif', kader: 'Pak Dodi', wilayah: 'Wilayah B', sumber: 'Symptom Tracker App', waktu: '15 menit lalu' },
  { id: 'TB-RSUA-457', nama: 'Pak Rudi', usia: 52, risiko: 'tinggi', masalah: 'LTFU - Tidak Respon 7 Hari', fase: 'Fase Lanjutan', kader: 'Bu Sari', wilayah: 'Wilayah C', sumber: 'Kader Report', waktu: '1 hari lalu' },
  { id: 'TB-RSUA-390', nama: 'Bu Dewi', usia: 29, risiko: 'perhatian', masalah: 'Jadwal Kontrol Terlewat', fase: 'Fase Intensif', kader: 'Bu Yuli', wilayah: 'Wilayah A', sumber: 'VDOT Reminder Miss', waktu: '3 jam lalu' },
  { id: 'TB-RSUA-178', nama: 'Pak Sugeng', usia: 61, risiko: 'normal', masalah: 'Pemeriksaan Rutin', fase: 'Fase Lanjutan', kader: 'Pak Bima', wilayah: 'Wilayah D', sumber: 'Auto-check VDOT', waktu: '1 jam lalu' },
  { id: 'TB-RSUA-401', nama: 'Pak Budi', usia: 34, risiko: 'normal', masalah: 'Pemeriksaan Rutin', fase: 'Fase Intensif', kader: 'Bu Yuli', wilayah: 'Wilayah A', sumber: 'VDOT App', waktu: '30 menit lalu' },
  { id: 'TB-RSUA-089', nama: 'Bu Siti', usia: 42, risiko: 'tinggi', masalah: 'Efek Samping: Ruam Kulit', fase: 'Fase Intensif', kader: 'Pak Dodi', wilayah: 'Wilayah B', sumber: 'Symptom Tracker', waktu: '2 jam lalu' },
  { id: 'TB-RSUA-232', nama: 'Bu Ani', usia: 55, risiko: 'normal', masalah: 'Kontrol Rutin', fase: 'Fase Lanjutan', kader: 'Bu Sari', wilayah: 'Wilayah C', sumber: 'Kader Report', waktu: '1 jam lalu' },
];

export const pasien = intervensi.map((p, i) => ({
  ...p,
  kepatuhan: [67, 57, 14, 71, 100, 100, 39, 86][i],
}));

export const kader = [
  { id: 'K-01', nama: 'Bu Yuli', status: 'Kunjungan Rumah', wilayah: 'Wilayah A', pasien: 18, bergabung: 'Jan 2024', sukses: 94, telepon: '6281200000001' },
  { id: 'K-02', nama: 'Pak Dodi', status: 'Aktif Online', wilayah: 'Wilayah B', pasien: 15, bergabung: 'Mar 2024', sukses: 88, telepon: '6281200000002' },
  { id: 'K-03', nama: 'Bu Sari', status: 'Kunjungan Rumah', wilayah: 'Wilayah C', pasien: 17, bergabung: 'Feb 2024', sukses: 93, telepon: '6281200000003' },
  { id: 'K-04', nama: 'Pak Bima', status: 'Aktif Online', wilayah: 'Wilayah D', pasien: 16, bergabung: 'Jan 2024', sukses: 96, telepon: '6281200000004' },
  { id: 'K-05', nama: 'Bu Rina', status: 'Istirahat', wilayah: 'Wilayah E', pasien: 12, bergabung: 'Apr 2024', sukses: 87, telepon: '6281200000005' },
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
