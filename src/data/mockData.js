/**
 * Data contoh (mock) sesuai isi desain Figma.
 * Bentuk objek di sini = bentuk JSON yang diharapkan dari backend.
 * Lihat docs/API.md untuk penjelasan tiap field.
 */

import { DAFTAR_GEJALA } from '../utils/triase.js';

// Foto di folder public/ diawali BASE_URL supaya tetap tampil saat di-deploy di subfolder (GitHub Pages)
const img = (nama) => `${import.meta.env.BASE_URL}images/${nama}`;

export const pasien = {
  id: 'TB-2024-0042',
  nama: 'Alya Putri',
  email: 'alyaputri@gmail.com',
  role: 'pasien',
  fase: 'Fase Lanjutan',
  hariKe: 120,
  foto: img('foto-profil.jpg'),
  telepon: '+62 812-3450-0042',
  tanggalLahir: '2004-03-12',
  gender: 'Perempuan',
  alamat: 'Jl. Pulau Kapuk, Gang I No 20, Surabaya',
};

export const reminderDosis = {
  jam: '07:00',
  obat: 'Isoniazid (300mg) + Rifampisin (600mg)',
  aturan: 'Diminum saat perut kosong / sebelum makan',
};

export const progresPengobatan = {
  persen: 67,
  faseAktif: 'Fase Lanjutan',
  tanggalMulai: '2026-03-01',
  hariBerjalan: 120,
  totalHari: 180,
  fase: [
    { nama: 'Fase Intensif', durasi: '2 bulan - 4 obat', status: 'selesai' },
    { nama: 'Fase Lanjutan', durasi: '4 bulan - 2 obat', status: 'berjalan' },
  ],
};

export const jadwalHariIni = [
  {
    sesi: 'Pagi',
    jam: '07:00',
    obat: [
      { nama: 'Isoniazid', aturan: 'Sebelum Makan', dosis: '300 Mg' },
      { nama: 'Rifampisin', aturan: 'Sebelum Makan', dosis: '600 Mg' },
    ],
  },
  {
    sesi: 'Malam',
    jam: '21:00',
    obat: [{ nama: 'Vitamin B6', aturan: 'Sesudah Makan', dosis: '10 Mg' }],
  },
];

export const notifikasi = [
  {
    id: 1,
    tipe: 'obat',
    judul: 'Segera minum obat hari ini!',
    isi: 'Hari baru, semangat baru untuk sembuh. Jangan lupa minum obat tepat waktu hari ini agar tubuhmu makin pulih.',
    tanggal: '9 Agustus 2026',
    jam: '07.00 WIB',
  },
  {
    id: 2,
    tipe: 'obat',
    judul: 'Segera minum obat hari ini!',
    isi: 'Hari baru, semangat baru untuk sembuh. Jangan lupa minum obat tepat waktu hari ini agar tubuhmu makin pulih.',
    tanggal: '8 Agustus 2026',
    jam: '06.45 WIB',
  },
  {
    id: 3,
    tipe: 'kontrol',
    judul: 'Jangan Lupa Jadwal Kontrol Besok, Ya!',
    isi: 'Kehadiran pada jadwal kontrol sangat penting untuk mengevaluasi progres pemulihan Anda. Pastikan Anda datang ke faskes besok, ya.',
    tanggal: '8 Agustus 2026',
    jam: '08.00 WIB',
  },
];

/** status per tanggal di bulan Agustus 2026: diminum | terlewat | hari-ini */
export const kalenderKepatuhan = {
  bulan: 'Agustus',
  tahun: 2026,
  status: {
    1: 'diminum', 2: 'diminum', 3: 'diminum', 4: 'diminum', 5: 'terlewat',
    6: 'diminum', 7: 'diminum', 8: 'diminum', 9: 'hari-ini',
  },
};

export const statistikKepatuhan = { totalDiminum: 171, terlewat: 1, kepatuhan: 98 };

export const detailKepatuhan = {
  statistik: { totalDiminum: 234, terlewat: 6, kepatuhan: 50 },
  hari: [
    { hari: 'Sab', tgl: '01' }, { hari: 'Min', tgl: '02' }, { hari: 'Sen', tgl: '03' },
    { hari: 'Sel', tgl: '04' }, { hari: 'Rab', tgl: '05' }, { hari: 'Kam', tgl: '06' },
    { hari: 'Jum', tgl: '07' },
  ],
  jadwal: {
    '05': [
      {
        sesi: 'Pagi', jam: '07.00', status: 'diminum',
        obat: [
          { nama: 'Isoniazid', aturan: 'Sebelum Makan', dosis: '300 Mg' },
          { nama: 'Rifampisin', aturan: 'Sebelum Makan', dosis: '600 Mg' },
        ],
      },
      {
        sesi: 'Malam', jam: '21.00', status: 'terlewat',
        obat: [{ nama: 'Vitamin B6', aturan: 'Sesudah Makan', dosis: '10 Mg' }],
      },
    ],
  },
};

export const jadwalKontrol = {
  stokHampirHabis: true,
  tanggal: 'Kamis, 14 Agt 2026',
  jam: 'Pukul 08:00 – 12:00 WIB',
  sisaHari: 5,
  lokasi: 'Rumah Sakit Universitas Airlangga',
  detailLokasi: 'Resepsionis, Lantai 1',
};

// Daftar gejala & kelompok triasenya ada di src/utils/triase.js
export const daftarKeluhan = DAFTAR_GEJALA;

export const laporan = [
  {
    id: 1,
    judul: 'Keluhan TB',
    tanggal: '7 Agt 2026',
    jam: '07.00 WIB',
    tingkat: 'Berat',
    keluhan: ['Mual/muntah', 'Nyeri/panas di ulu hati', 'Gatal-gatal/bintik merah di kulit'],
    catatan: 'Rasa mual muncul sekitar 30 menit setelah minum obat 4 tablet sekaligus. Belum sampai muntah tapi ulu hati perih.',
    foto: null,
  },
  {
    id: 2,
    judul: 'Keluhan TB',
    tanggal: '6 Agt 2026',
    jam: '13.00 WIB',
    tingkat: 'Sedang',
    keluhan: ['Batuk berdahak', 'Nyeri dada saat bernapas/batuk', 'Demam kurang dari 3 hari'],
    catatan: 'Batuk dahak masih ada terutama saat bangun tidur pagi dan malam hari.',
    foto: null,
  },
  {
    id: 3,
    judul: 'Keluhan TB',
    tanggal: '4 Agt 2026',
    jam: '07.00 WIB',
    tingkat: 'Ringan',
    keluhan: ['Batuk berdahak'],
    catatan: 'Batuknya cuma sesekali kalau malam hari atau pas udara dingin, tapi tidak sampai mengganggu tidur.',
    foto: null,
  },
];

export const faskes = {
  nama: 'Poli TB RS Universitas Airlangga',
  telepon: '(031) 5820280',
};

export const pendamping = {
  nama: 'Bu Rara Rahayu',
  peran: 'Kader TB/PMO',
  instansi: 'RS Universitas Airlangga',
  foto: img('foto-profil.jpg'),
  whatsapp: '6281234567890',
  telepon: '081234567890',
  catatan: {
    isi: 'Alya menunjukkan kemajuan yang baik. Tetap semangat ya, kita pantau terus sampai tuntas! 💪',
    oleh: 'Bu Rara',
    tanggal: '1 Agustus 2026',
  },
  riwayatKunjungan: [
    { tanggal: '15 Juli 2026', catatan: 'Kunjungan rutin mingguan. Kondisi baik.' },
    { tanggal: '15 Juni 2026', catatan: 'Kunjungan rutin. Edukasi minum obat.' },
  ],
};

export const artikel = [
  {
    id: 'kepatuhan-minum-obat',
    kategori: 'Pengobatan',
    judul: 'Mengapa Kepatuhan Minum Obat Sangat Penting?',
    penulis: 'Sari Wijaya',
    tanggal: '10 Juli 2026',
    warna: ['#2f8f86', '#9fd7cf'],
    gambar: img('artikel-pengobatan.jpg'),
    kutipan:
      'Minum obat bukan sekadar rutin harian, melainkan komitmen untuk memberikan tubuh kesempatan terbaik dalam menyembuhkan diri dan mencegah risiko komplikasi yang lebih berat.',
    bagian: [
      {
        judul: 'Memastikan Efektivitas Pengobatan secara Maksimal',
        isi: 'Setiap obat dirancang dengan dosis dan jadwal tertentu agar kadar zat aktif di dalam tubuh tetap stabil. Jika Anda sering terlewat atau menghentikan dosis sebelum waktunya, kerja obat menjadi tidak optimal dan proses penyembuhan bisa terhambat atau bahkan berulang dari awal.',
      },
      {
        judul: 'Mencegah Risiko Resistensi Obat',
        isi: 'Khususnya pada penggunaan antibiotik atau obat penyakit kronis seperti TBC, ketidakpatuhan dapat membuat bakteri atau virus menjadi kebal (resisten). Akibatnya, obat yang sama tidak akan efektif lagi di kemudian hari dan memerlukan pengobatan yang lebih panjang.',
      },
      {
        judul: 'Mencegah Komplikasi dan Efek Samping Berbahaya',
        isi: 'Mengonsumsi obat secara teratur sesuai anjuran dokter membantu mengendalikan penyakit sehingga tidak berkembang menjadi kondisi yang lebih parah. Kepatuhan juga meminimalkan risiko efek samping akibat dosis yang tidak teratur.',
      },
    ],
  },
  {
    id: 'efek-samping',
    kategori: 'Efek Samping',
    judul: 'Mengenal dan Mengatasi Efek Samping Pengobatan TB',
    penulis: 'Sari Wijaya',
    tanggal: '10 Juli 2026',
    warna: ['#3d6f8f', '#b6d3e4'],
    kutipan:
      'Efek samping obat TBC adalah hal yang wajar terjadi. Mengenali gejalanya dan tahu cara mengatasinya akan membuat perjalanan pengobatanmu terasa lebih nyaman hingga sembuh total.',
    bagian: [
      {
        judul: 'Warna Urine Mengoranye dan Mual Ringan',
        isi: 'Obat TBC seperti Rifampisin dapat menyebabkan warna urine, keringat, atau air mata berubah menjadi kemerahan/oranye. Ini adalah hal yang normal dan tidak berbahaya. Jika muncul mual ringan, Anda bisa meminum obat bersama makanan ringan atau sebelum tidur untuk mengurangi rasa tidak nyaman.',
      },
      {
        judul: 'Nyeri Sendi dan Pegal-Pegal',
        isi: 'Beberapa pasien merasakan nyeri sendi ringan di pagi hari. Perbanyak minum air putih, lakukan peregangan ringan, dan sampaikan keluhan ini kepada kader atau tenaga kesehatan saat kontrol.',
      },
      {
        judul: 'Kapan Harus Segera Berkonsultasi ke Dokter',
        isi: 'Segera hubungi fasilitas kesehatan jika muncul kulit atau mata menguning, ruam kulit yang parah, gangguan penglihatan, atau muntah terus-menerus. Jangan menghentikan obat sendiri tanpa arahan dokter.',
      },
    ],
  },
  {
    id: 'asupan-bergizi',
    kategori: 'Gaya Hidup',
    judul: 'Pentingnya Jaga Asupan Makan yang bergizi Selama Pengobatan TB',
    penulis: 'Sari Wijaya',
    tanggal: '10 Juli 2026',
    warna: ['#5d8a3a', '#cfe4b6'],
    gambar: img('artikel-gizi.jpg'),
    kutipan:
      'Makanan bergizi bukan hanya pelengkap, melainkan bahan bakar utama bagi sistem imun tubuh untuk melawan bakteri TBC dan mempercepat proses pemulihan jaringan paru-paru.',
    bagian: [
      {
        judul: 'Mempercepat Pemulihan Berat Badan dan Jaringan Paru',
        isi: 'Infeksi TBC sering kali menyebabkan penurunan berat badan secara drastis akibat pembakaran energi tubuh yang berlebih. Mengonsumsi makanan tinggi protein (seperti telur, ikan, dan tempe) serta kalori seimbang membantu memperbaiki sel-sel paru yang rusak dan mengembalikan berat badan ideal.',
      },
      {
        judul: 'Memperkuat Daya Tahan Tubuh Menghadapi Obat',
        isi: 'Obat TBC dapat memberikan beban kerja pada hati. Asupan sayur dan buah yang kaya vitamin serta antioksidan membantu tubuh lebih kuat menjalani pengobatan jangka panjang.',
      },
      {
        judul: 'Mengurangi Efek Samping Obat pada Pencernaan',
        isi: 'Makan dalam porsi kecil tapi sering dan menghindari makanan terlalu berminyak dapat membantu mengurangi rasa mual dan perih di lambung selama pengobatan.',
      },
    ],
  },
];

export const cerita = [
  {
    id: 1,
    penulis: 'Andika Jaya',
    tanggal: '26 Juli 2026',
    dilihat: 120,
    suka: 70,
    komentar: 5,
    isi: 'Awal terdiagnosis TBC, saya sempat merasa lelah dan ingin berhenti minum obat karena mual berlebihan. Namun, dengan rutin berdiskusi dengan sesama pejuang TB di Komunitas dan bimbingan PMO, saya bisa konsisten menyelesaikan pengobatan 6 bulan hingga dinyatakan sembuh total.',
    lanjutan:
      'Dari pengalaman ini, saya menyadari bahwa perjuangan melawan TBC bukan hanya soal disiplin fisik, tetapi juga kekuatan mental yang butuh dirawat bersama. Bagi teman-teman yang saat ini sedang berada di titik terendah atau merasa mual dan lelah setiap kali melihat obat, percayalah bahwa rasa tidak nyaman itu hanya sementara. Jangan ragu untuk terbuka dan bercerita kepada sesama pejuang di sini, karena dukungan yang menguatkan, perjalanan pengobatan yang terasa berat akan menjadi jauh lebih ringan hingga kita semua bisa mencapai garis akhir kesembuhan.',
    balasan: [
      { penulis: 'Rina Putri', isi: 'Sangat menginspirasi, Mas Jaya! Terima kasih sudah berbagi. Saya yang baru masuk bulan ke-2 pengobatan jadi makin semangat untuk sembuh.' },
      { penulis: 'Siti Rahmawati', isi: 'Keren banget! Rasa mualnya memang menyiksa di awal, tapi cerita ini membuktikan kalau kita pasti bisa melewatinya. Tetap sehat selalu, Mas!' },
      { penulis: 'Arhan Pratama', isi: 'Selamat atas kesembuhannya! Komunitas dan dukungan sesama pejuang TB memang sangat membantu mental kita saat merasa jenuh.' },
      { penulis: 'Dewi Lestari', isi: 'Membaca ini bikin terharu sekaligus optimis.' },
    ],
  },
  {
    id: 2,
    penulis: 'Rina Kartika',
    tanggal: '20 Juli 2026',
    dilihat: 90,
    suka: 50,
    komentar: 10,
    isi: 'Menjalani pengobatan TBC sambil bekerja bukan hal yang mudah. Efek samping dan rasa lemas sering membuat patah semangat. Berkat dukungan sesama penyintas TB yang saling mengingatkan jadwal minum obat, saya tersadarkan untuk terus bertahan hingga akhirnya bisa beraktivitas normal kembali.',
    lanjutan: '',
    balasan: [],
  },
  {
    id: 3,
    penulis: 'Dimas Pratama',
    tanggal: '20 Juli 2026',
    dilihat: 89,
    suka: 50,
    komentar: 10,
    isi: 'Awalnya saya merasa terisolasi dan malu saat dinyatakan positif TBC. Setelah bergabung di grup peer support, saya sadar bahwa TBC bisa disembuhkan dan saya tidak berjuang sendirian. Saling berbagi tips mengatasi efek samping obat membantu saya melewati masa pemulihan dengan lebih tenang.',
    lanjutan: '',
    balasan: [],
  },
];

/* =========================================================
   AKUN DEMO — dipakai untuk klasifikasi peran saat login.
   Backend nanti menentukan peran dari tabel user (kolom `role`).
   Kata sandi semua akun demo: tbmate123
   ========================================================= */
export const PASSWORD_DEMO = 'tbmate123';

export const akunDemo = [
  { email: 'alyaputri@gmail.com', role: 'pasien', user: pasien },
  {
    email: 'rararahayu@gmail.com',
    role: 'kader',
    user: {
      id: 'KDR-0007', nama: 'Rara Rahayu', email: 'rararahayu@gmail.com', role: 'kader',
      instansi: 'RS Universitas Airlangga', telepon: '+62 812-3456-7890', wilayah: 'Kelurahan Sukolilo', foto: null,
    },
  },
  {
    email: 'ratnaindah@gmail.com',
    role: 'nakes',
    user: {
      id: 'NKS-0001', nama: 'dr. Ratna Indah', email: 'ratnaindah@gmail.com', role: 'nakes',
      jabatan: 'Petugas Monitoring TB', faskes: 'RSUA Surabaya', faskesLengkap: 'RS Universitas Airlangga', foto: null,
    },
  },
];

/** Preferensi akun (menu Pengaturan Notifikasi & Bahasa). */
export const preferensiAkun = {
  pengingatObat: true, pengingatKontrol: true, pesanKader: true, forum: false,
  jamPengingat: '07:00', suaraAlarm: true, bahasa: 'id',
  // mode privat & offline
  samarkanNotifikasi: true, aksesPendamping: true, modeOffline: true,
};

/** Pertanyaan umum (menu Bantuan & FAQ). */
export const faq = [
  { q: 'Bagaimana cara konfirmasi minum obat?', a: 'Buka menu Pengobatan, tekan "Konfirmasi Minum Obat", lalu rekam video singkat saat kamu meminum obat. Video akan diverifikasi oleh kader atau tenaga kesehatan.' },
  { q: 'Saya lupa minum obat, apa yang harus dilakukan?', a: 'Segera minum obat begitu ingat, kecuali sudah mendekati jadwal dosis berikutnya. Laporkan juga ke kader pendamping lewat menu Dukungan > Pendamping Saya.' },
  { q: 'Bagaimana cara melaporkan efek samping?', a: 'Buka menu Kesehatan, pilih "Lapor Keluhan", centang keluhan yang kamu rasakan, tambahkan catatan atau foto, lalu kirim. Keluhan berat akan langsung diteruskan ke faskes.' },
  { q: 'Apakah data saya aman?', a: 'Data kamu hanya bisa dilihat oleh kader pendamping dan tenaga kesehatan di faskes tempat kamu berobat. Kami tidak membagikan data kepada pihak lain tanpa izinmu.' },
  { q: 'Bagaimana cara mengganti kader pendamping?', a: 'Hubungi faskes tempat kamu berobat. Petugas di faskes dapat memindahkan pendampingan ke kader lain di wilayahmu.' },
  { q: 'Alarm pengingat tidak berbunyi, kenapa?', a: 'Pastikan notifikasi TB Mate diizinkan di pengaturan HP dan pengingat obat aktif di menu Profil > Pengaturan Notifikasi.' },
];
