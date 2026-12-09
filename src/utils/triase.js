/**
 * Triase gejala tiga tingkat berbasis aturan (Laporan Akhir TB Mate, bab 4.4.1).
 * Sumber aturan: PNPK Tata Laksana TB (Kemenkes 2019) dan panduan efek samping obat TB (CDC).
 *
 *   merah  -> tanda bahaya, diteruskan ke kader DAN tenaga kesehatan
 *   kuning -> didampingi kader, tetap dipantau
 *   hijau  -> keluhan umum, cukup edukasi
 *
 * Keluhan kuning naik ke merah bila muncul 3 atau lebih sekaligus, atau berulang
 * (sudah pernah dilaporkan pada laporan sebelumnya).
 *
 * Catatan: di aplikasi nyata, backend wajib menjalankan aturan yang sama dan hasil
 * backend yang dipakai. Aturan ini perlu divalidasi dokter spesialis paru.
 */

export const GEJALA = {
  merah: [
    'Batuk bercampur darah',
    'Sesak napas',
    'Kulit atau mata menguning',
    'Urine gelap/feses pucat',
    'Gatal-gatal/bintik merah di kulit',
    'Penglihatan kabur/berubah',
    'Demam 3 hari atau lebih',
  ],
  kuning: [
    'Mual/muntah',
    'Nafsu makan menurun',
    'Nyeri/panas di ulu hati',
    'Nyeri sendi',
    'Kesemutan/rasa terbakar di tangan atau kaki',
    'Nyeri dada saat bernapas/batuk',
    'Demam kurang dari 3 hari',
    'Berkeringat dingin dimalam hari',
    'Berat badan menurun',
    'Benjolan di leher',
  ],
  hijau: [
    'Batuk berdahak',
    'Mudah lelah',
    'Urine/keringat/air mata oranye kemerahan',
    'Lainnya',
  ],
};

/** Urutan tampil di form Lapor Keluhan. */
export const DAFTAR_GEJALA = [
  'Batuk berdahak', 'Batuk bercampur darah', 'Sesak napas', 'Nyeri dada saat bernapas/batuk',
  'Demam kurang dari 3 hari', 'Demam 3 hari atau lebih', 'Berkeringat dingin dimalam hari',
  'Berat badan menurun', 'Mudah lelah', 'Benjolan di leher', 'Mual/muntah', 'Nafsu makan menurun',
  'Nyeri/panas di ulu hati', 'Nyeri sendi', 'Kesemutan/rasa terbakar di tangan atau kaki',
  'Gatal-gatal/bintik merah di kulit', 'Kulit atau mata menguning', 'Urine gelap/feses pucat',
  'Penglihatan kabur/berubah', 'Urine/keringat/air mata oranye kemerahan', 'Lainnya',
];

const LEVEL = {
  merah: {
    tingkat: 'Berat',
    penanganan: 'Kader & tenaga kesehatan',
    saran: 'Laporanmu sudah diteruskan ke kader pendamping dan tenaga kesehatan. Segera hubungi pendampingmu atau datang ke faskes.',
  },
  kuning: {
    tingkat: 'Sedang',
    penanganan: 'Kader pendamping',
    saran: 'Kader pendampingmu akan menghubungimu dalam 1×24 jam. Tetap minum obat sesuai jadwal dan laporkan lagi bila keluhan bertambah.',
  },
  hijau: {
    tingkat: 'Ringan',
    penanganan: 'Edukasi',
    saran: 'Keluhan ini umumnya tidak berbahaya. Baca info lengkapnya di Pusat Edukasi dan laporkan lagi bila keluhan bertambah.',
  },
};

const SARAN_ORANYE = 'Urine, keringat, atau air mata berwarna oranye kemerahan adalah efek rifampisin dan tidak berbahaya. Tetap lanjutkan minum obat.';

/**
 * @param {string[]} keluhan  gejala yang dipilih pasien
 * @param {string[][]} sebelumnya  daftar keluhan dari laporan sebelumnya (untuk cek berulang)
 * @returns {{ level, tingkat, penanganan, saran, alasan }}
 */
export function triase(keluhan, sebelumnya = []) {
  const merah = keluhan.filter((k) => GEJALA.merah.includes(k));
  const kuning = keluhan.filter((k) => GEJALA.kuning.includes(k));
  const pernah = new Set(sebelumnya.flat());
  const berulang = kuning.filter((k) => pernah.has(k));

  let level = 'hijau';
  let alasan = 'Keluhan umum';
  if (merah.length) {
    level = 'merah';
    alasan = `Tanda bahaya: ${merah.join(', ')}`;
  } else if (kuning.length >= 3) {
    level = 'merah';
    alasan = 'Beberapa keluhan muncul bersamaan';
  } else if (berulang.length) {
    level = 'merah';
    alasan = `Keluhan berulang: ${berulang.join(', ')}`;
  } else if (kuning.length) {
    level = 'kuning';
    alasan = `Perlu dipantau: ${kuning.join(', ')}`;
  }

  const hasil = { level, ...LEVEL[level], alasan };
  if (level === 'hijau' && keluhan.includes('Urine/keringat/air mata oranye kemerahan')) hasil.saran = SARAN_ORANYE;
  return hasil;
}
