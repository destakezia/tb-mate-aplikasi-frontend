/**
 * ============================================================
 *  Lapisan API TB Mate
 * ============================================================
 *  Semua halaman mengambil data HANYA lewat fungsi di file ini.
 *
 *  - Jika VITE_API_BASE_URL di file .env KOSONG  -> pakai data mock
 *  - Jika VITE_API_BASE_URL DIISI (mis. http://localhost:8000/api)
 *    -> request sungguhan ke backend dengan endpoint di bawah.
 *
 *  Daftar endpoint + contoh request/response ada di docs/API.md
 * ============================================================
 */
import * as mock from '../data/mockData.js';
import { triase } from '../utils/triase.js';
import * as mk from '../data/mockKader.js';
import * as mn from '../data/mockNakes.js';

const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || '';
export const USE_MOCK = !BASE_URL;

const TOKEN_KEY = 'tbmate_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

/** Pembungkus fetch: menambah header JSON + Bearer token dan membaca error. */
async function request(path, { method = 'GET', body, isForm = false } = {}) {
  const headers = {};
  if (!isForm) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request gagal (${res.status})`);
  return data.data ?? data;
}

/** Simulasi jeda jaringan untuk mode mock. */
const delay = (value, ms = 250) => new Promise((r) => setTimeout(() => r(structuredClone(value)), ms));

// State sementara untuk mode mock (hilang saat halaman di-refresh)
const mockState = {
  // tingkat triase dihitung ulang dari aturan (laporan lama dipakai untuk cek keluhan berulang)
  laporan: mock.laporan.map((l, i, all) => ({ ...l, ...triase(l.keluhan, all.slice(i + 1).map((x) => x.keluhan)) })),
  cerita: [...mock.cerita],
  konfirmasiHariIni: false,
};

// ---------------- AUTH ----------------
/*
 * KLASIFIKASI PERAN (mode mock)
 * Peran user ditentukan dari EMAIL yang dipakai login:
 *   alyaputri@gmail.com   -> pasien  (masuk ke /pasien)
 *   rararahayu@gmail.com  -> kader   (masuk ke /kader)
 *   ratnaindah@gmail.com  -> nakes   (masuk ke dashboard /nakes)
 * Akun yang dibuat lewat halaman Daftar disimpan di localStorage
 * beserta peran yang dipilih di halaman Pilih Peran.
 * Di backend sungguhan, peran diambil dari kolom `role` tabel user.
 */
const AKUN_KEY = 'tbmate_akun_terdaftar';
const akunTerdaftar = () => JSON.parse(localStorage.getItem(AKUN_KEY) || '[]');
const simpanAkun = (list) => localStorage.setItem(AKUN_KEY, JSON.stringify(list));
// Kata sandi yang diganti lewat "Lupa sandi" / "Keamanan Akun" (mode mock)
const SANDI_KEY = 'tbmate_sandi_baru';
const sandiBaru = () => JSON.parse(localStorage.getItem(SANDI_KEY) || '{}');
const simpanSandiBaru = (email, password) => localStorage.setItem(SANDI_KEY, JSON.stringify({ ...sandiBaru(), [email]: password }));
const sandiAkun = (email, bawaan) => sandiBaru()[email] ?? bawaan;
const emailTerdaftar = (e) => mock.akunDemo.some((a) => a.email === e) || akunTerdaftar().some((a) => a.email === e);

function mockLogin(email, password, { role } = {}) {
  const e = email.trim().toLowerCase();
  const demo = mock.akunDemo.find((a) => a.email === e);
  if (demo) {
    if (password !== sandiAkun(e, mock.PASSWORD_DEMO)) return Promise.reject(new Error('Kata sandi salah.'));
    if (role && demo.role !== role) return Promise.reject(new Error('Akun ini bukan akun tenaga kesehatan.'));
    return delay({ token: `mock-token-${demo.role}`, user: demo.user });
  }
  const akun = akunTerdaftar().find((a) => a.email === e);
  if (!akun) return Promise.reject(new Error('Email belum terdaftar. Silakan daftar terlebih dahulu.'));
  if (sandiAkun(e, akun.password) !== password) return Promise.reject(new Error('Kata sandi salah.'));
  if (role && akun.user.role !== role) return Promise.reject(new Error('Akun ini bukan akun tenaga kesehatan.'));
  return delay({ token: `mock-token-${akun.user.role || 'baru'}`, user: akun.user });
}

export const auth = {
  /** Response berisi `user.role` = 'pasien' | 'kader' | 'nakes' | null (belum memilih). */
  login: ({ email, password }) =>
    USE_MOCK ? mockLogin(email, password) : request('/auth/login', { method: 'POST', body: { email, password } }),

  /** Login dashboard tenaga kesehatan (hanya role nakes yang boleh). */
  loginInstitusi: ({ email, password }) =>
    USE_MOCK
      ? mockLogin(email, password, { role: 'nakes' })
      : request('/auth/login', { method: 'POST', body: { email, password, portal: 'nakes' } }),

  register: ({ nama, email, password }) => {
    if (!USE_MOCK) return request('/auth/register', { method: 'POST', body: { nama, email, password } });
    const e = email.trim().toLowerCase();
    if (mock.akunDemo.some((a) => a.email === e) || akunTerdaftar().some((a) => a.email === e)) {
      return Promise.reject(new Error('Email sudah terdaftar. Silakan masuk.'));
    }
    const user = { id: `USR-${Date.now().toString().slice(-5)}`, nama, email: e, role: null, foto: null };
    simpanAkun([...akunTerdaftar(), { email: e, password, user }]);
    return delay({ token: 'mock-token-baru', user });
  },

  loginGoogle: () =>
    USE_MOCK ? delay({ token: 'mock-token', user: { ...mock.pasien, role: null } }) : Promise.reject(new Error('Login Google belum disambungkan')),

  /** role: 'pasien' | 'kader' (nakes didaftarkan oleh admin faskes, bukan dipilih sendiri) */
  setRole: (role, email) => {
    if (!USE_MOCK) return request('/auth/role', { method: 'PUT', body: { role } });
    simpanAkun(akunTerdaftar().map((a) => (a.email === email ? { ...a, user: { ...a.user, role } } : a)));
    return delay({ role });
  },

  me: () => (USE_MOCK ? delay(mock.pasien) : request('/auth/me')),

  // ---- Lupa kata sandi: email -> kode 6 angka -> sandi baru ----
  lupaSandi: (email) => {
    if (!USE_MOCK) return request('/auth/lupa-sandi', { method: 'POST', body: { email } });
    if (!emailTerdaftar(email.trim().toLowerCase())) return Promise.reject(new Error('Email tidak terdaftar.'));
    return delay({ ok: true }, 500);
  },
  /** Mode mock menerima kode 6 angka apa pun. Response: { resetToken } */
  verifikasiKode: (email, kode) =>
    USE_MOCK
      ? delay({ resetToken: `reset-${email.trim().toLowerCase()}` }, 400)
      : request('/auth/lupa-sandi/verifikasi', { method: 'POST', body: { email, kode } }),
  resetSandi: (resetToken, password) => {
    if (!USE_MOCK) return request('/auth/lupa-sandi/reset', { method: 'POST', body: { resetToken, password } });
    simpanSandiBaru(resetToken.replace(/^reset-/, ''), password);
    return delay({ ok: true }, 400);
  },
  /** Ganti sandi dari menu Keamanan Akun (user sudah login). */
  ubahSandi: (email, lama, baru) => {
    if (!USE_MOCK) return request('/auth/sandi', { method: 'PUT', body: { lama, baru } });
    const e = (email || '').toLowerCase();
    const demo = mock.akunDemo.find((a) => a.email === e);
    const akun = akunTerdaftar().find((a) => a.email === e);
    const sekarang = sandiAkun(e, demo ? mock.PASSWORD_DEMO : akun?.password);
    if (lama !== sekarang) return Promise.reject(new Error('Kata sandi lama salah.'));
    simpanSandiBaru(e, baru);
    return delay({ ok: true }, 400);
  },
};

// ---------------- AKUN (menu profil: data diri, notifikasi, bahasa, FAQ) ----------------
const PREF_KEY = 'tbmate_preferensi';
const prefAkun = () => ({ ...mock.preferensiAkun, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') });

export const akun = {
  /** Ubah data diri. data: { nama, telepon, alamat, tanggalLahir, gender } */
  ubahProfil: (data) => (USE_MOCK ? delay({ ok: true, ...data }, 400) : request('/akun/profil', { method: 'PUT', body: data })),
  /** { pengingatObat, pengingatKontrol, pesanKader, forum, jamPengingat, suaraAlarm, bahasa, samarkanNotifikasi, aksesPendamping, modeOffline } */
  preferensi: () => (USE_MOCK ? delay(prefAkun()) : request('/akun/preferensi')),
  simpanPreferensi: (data) => {
    if (!USE_MOCK) return request('/akun/preferensi', { method: 'PUT', body: data });
    localStorage.setItem(PREF_KEY, JSON.stringify({ ...prefAkun(), ...data }));
    return delay({ ok: true });
  },
  faq: () => (USE_MOCK ? delay(mock.faq) : request('/master/faq')),
  /** Kirim pesan ke tim dukungan. */
  kirimBantuan: (pesan) => (USE_MOCK ? delay({ ok: true }, 500) : request('/akun/bantuan', { method: 'POST', body: { pesan } })),
};

// ---------------- BERANDA ----------------
export const beranda = {
  get: () =>
    USE_MOCK
      ? delay({
          reminder: mock.reminderDosis,
          progres: mock.progresPengobatan,
          jadwal: mock.jadwalHariIni,
          adaNotifikasiBaru: true,
        })
      : request('/pasien/beranda'),

  /** kondisi: 'sehat' | 'kurang_sehat' | 'buruk' */
  kirimKondisi: (kondisi) =>
    USE_MOCK ? delay({ ok: true }) : request('/pasien/kondisi-harian', { method: 'POST', body: { kondisi } }),

  notifikasi: () => (USE_MOCK ? delay(mock.notifikasi) : request('/pasien/notifikasi')),
};

// ---------------- PENGOBATAN ----------------
export const pengobatan = {
  get: () =>
    USE_MOCK
      ? delay({
          konfirmasi: { obat: 'Isoniazid (300mg) + Rifampisin (600mg)', sudahKonfirmasi: mockState.konfirmasiHariIni },
          kalender: mock.kalenderKepatuhan,
          kontrol: mock.jadwalKontrol,
          streakHari: 4,
        })
      : request('/pasien/pengobatan'),

  /** Upload video minum obat lalu konfirmasi dosis. */
  konfirmasiMinum: (videoFile) => {
    if (USE_MOCK) {
      mockState.konfirmasiHariIni = true;
      return delay({ ok: true, streakHari: 4 }, 500);
    }
    const form = new FormData();
    form.append('video', videoFile);
    return request('/pasien/konfirmasi-minum-obat', { method: 'POST', body: form, isForm: true });
  },

  detailKepatuhan: () => (USE_MOCK ? delay(mock.detailKepatuhan) : request('/pasien/kepatuhan')),
};

// ---------------- KESEHATAN ----------------
export const kesehatan = {
  daftarKeluhan: () => (USE_MOCK ? delay(mock.daftarKeluhan) : request('/master/keluhan')),

  laporan: () => (USE_MOCK ? delay(mockState.laporan) : request('/pasien/laporan')),

  faskes: () => (USE_MOCK ? delay(mock.faskes) : request('/pasien/faskes')),

  /** data: { keluhan: string[], catatan: string, foto?: File } */
  kirimLaporan: ({ keluhan, catatan, foto }) => {
    if (USE_MOCK) {
      const now = new Date();
      const baru = {
        id: Date.now(),
        judul: 'Keluhan TB',
        tanggal: now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        jam: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
        ...triase(keluhan, mockState.laporan.slice(0, 3).map((l) => l.keluhan)),
        keluhan,
        catatan,
        foto: foto ? URL.createObjectURL(foto) : null,
      };
      mockState.laporan = [baru, ...mockState.laporan];
      teruskanLaporan(baru);
      return delay(baru, 500);
    }
    const form = new FormData();
    keluhan.forEach((k) => form.append('keluhan[]', k));
    form.append('catatan', catatan);
    if (foto) form.append('foto', foto);
    return request('/pasien/laporan', { method: 'POST', body: form, isForm: true });
  },
};

// ---------------- DUKUNGAN ----------------
export const dukungan = {
  artikel: (kategori) =>
    USE_MOCK
      ? delay(kategori && kategori !== 'Semua' ? mock.artikel.filter((a) => a.kategori === kategori) : mock.artikel)
      : request(`/edukasi/artikel${kategori && kategori !== 'Semua' ? `?kategori=${encodeURIComponent(kategori)}` : ''}`),

  artikelDetail: (id) =>
    USE_MOCK ? delay(mock.artikel.find((a) => a.id === id)) : request(`/edukasi/artikel/${id}`),

  cerita: (q = '') =>
    USE_MOCK
      ? delay(mockState.cerita.filter((c) => c.isi.toLowerCase().includes(q.toLowerCase())))
      : request(`/forum/cerita${q ? `?q=${encodeURIComponent(q)}` : ''}`),

  ceritaDetail: (id) =>
    USE_MOCK ? delay(mockState.cerita.find((c) => String(c.id) === String(id))) : request(`/forum/cerita/${id}`),

  postingCerita: (isi) => {
    if (USE_MOCK) {
      const baru = {
        id: Date.now(), penulis: 'Anonim', tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        dilihat: 0, suka: 0, komentar: 0, isi, lanjutan: '', balasan: [],
      };
      mockState.cerita = [baru, ...mockState.cerita];
      return delay(baru, 500);
    }
    return request('/forum/cerita', { method: 'POST', body: { isi } });
  },

  pendamping: () => (USE_MOCK ? delay(mock.pendamping) : request('/pasien/pendamping')),
};

// ---------------- PROFIL ----------------
export const profil = {
  get: () =>
    USE_MOCK ? delay({ ...mock.pasien, statistik: mock.statistikKepatuhan }) : request('/pasien/profil'),
};

// ================================================================
//  KADER / PMO
// ================================================================
const kaderState = {
  pasien: [...mk.pasienDampingan],
  inbox: [...mk.inboxUrgensi],
  tugas: [...mk.tugasHariIni],
  followUp: mk.followUp.map((f) => ({ status: 'selesai', ...f })),
  kunjungan: [...mk.kunjungan],
};

/** Ubah objek biasa menjadi FormData (untuk upload foto). */
const toForm = (obj) => {
  const form = new FormData();
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) v.forEach((x) => form.append(`${k}[]`, x));
    else form.append(k, v);
  });
  return form;
};

const fotoUrl = (f) => (f ? URL.createObjectURL(f) : null);

/**
 * (mode mock) Meneruskan laporan keluhan pasien sesuai hasil triase:
 * kuning & merah masuk Inbox Urgensi kader, merah juga masuk Daftar Prioritas Intervensi faskes.
 * Di backend nyata proses ini terjadi di server.
 */
function teruskanLaporan(lap) {
  if (lap.level === 'hijau') return;
  const jam = lap.jam.replace(' WIB', '').replace('.', ':');
  kaderState.inbox = [{
    id: lap.id, pasienId: mock.pasien.id, nama: mock.pasien.nama, jam,
    tingkat: lap.level === 'merah' ? 'darurat' : 'sedang',
    judul: lap.level === 'merah' ? 'Gejala berat' : 'Keluhan perlu dipantau',
    isi: `Melaporkan ${lap.keluhan.join(', ').toLowerCase()}`,
  }, ...kaderState.inbox];
  if (lap.level === 'merah') {
    nakesState.intervensi = nakesState.intervensi.map((p) => (p.nama === mock.pasien.nama
      ? { ...p, risiko: 'tinggi', masalah: lap.alasan, sumber: 'Laporan Keluhan Pasien', waktu: 'Baru saja', efekSamping: [{ tanggal: lap.tanggal, isi: lap.keluhan.join(', ') }, ...p.efekSamping] }
      : p));
  }
}

export const kader = {
  beranda: () =>
    USE_MOCK
      ? delay({
          profil: mk.profilKader,
          tugas: kaderState.tugas,
          inbox: kaderState.inbox.slice(0, 2),
          jumlahInboxBaru: kaderState.inbox.filter((i) => i.tingkat === 'darurat').length,
          ringkasan: {
            total: kaderState.pasien.length,
            normal: kaderState.pasien.filter((p) => p.status === 'normal').length,
            perhatian: kaderState.pasien.filter((p) => p.status === 'perhatian').length,
            prioritas: kaderState.pasien.filter((p) => p.status === 'prioritas').length,
          },
        })
      : request('/kader/beranda'),

  inbox: () => (USE_MOCK ? delay(kaderState.inbox) : request('/kader/inbox')),

  // ---- Tugas ----
  tugasDetail: (id) =>
    USE_MOCK ? delay(kaderState.tugas.find((t) => String(t.id) === String(id))) : request(`/kader/tugas/${id}`),

  buatTugas: ({ judul, jam, lokasi, deskripsi }) => {
    if (!USE_MOCK) return request('/kader/tugas', { method: 'POST', body: { judul, jam, lokasi, deskripsi } });
    const baru = { id: Date.now(), judul, jam: jam.replace(':', '.'), lokasi, deskripsi, selesai: false };
    kaderState.tugas = [...kaderState.tugas, baru].sort((a, b) => a.jam.localeCompare(b.jam));
    return delay(baru, 400);
  },

  setTugasSelesai: (id, selesai = true) => {
    if (!USE_MOCK) return request(`/kader/tugas/${id}`, { method: 'PATCH', body: { selesai } });
    kaderState.tugas = kaderState.tugas.map((t) => (String(t.id) === String(id) ? { ...t, selesai } : t));
    return delay({ ok: true });
  },

  // ---- Pasien dampingan ----
  pasien: () => (USE_MOCK ? delay(kaderState.pasien) : request('/kader/pasien')),

  pasienDetail: (id) =>
    USE_MOCK
      ? delay({
          ...kaderState.pasien.find((p) => p.id === id),
          // pasien yang baru didaftarkan belum punya riwayat
          ...(kaderState.pasien.find((p) => p.id === id)?.baru
            ? { kalender: { ...mk.kalenderPasien, status: {} }, riwayatMinum: [], keluhan: [] }
            : { kalender: mk.kalenderPasien, riwayatMinum: mk.riwayatMinum, keluhan: mk.keluhanPasien }),
          jadwalFaskes: mk.jadwalFaskesPasien,
          followUp: kaderState.followUp.filter((f) => f.pasienId === id),
        })
      : request(`/kader/pasien/${id}`),

  /**
   * Kader mendaftarkan pasien baru dampingannya.
   * data: { nama, nik, tanggalLahir, gender, telepon, alamat, mulai: 'YYYY-MM-DD', fase, persetujuan: true }
   */
  daftarPasien: (data) => {
    if (!USE_MOCK) return request('/kader/pasien', { method: 'POST', body: data });
    const usia = new Date().getFullYear() - new Date(data.tanggalLahir).getFullYear();
    const hariKe = Math.max(1, Math.ceil((Date.now() - new Date(data.mulai)) / 86400000));
    const baru = {
      id: `TB-2026-${String(Date.now()).slice(-4)}`, nama: data.nama, usia, gender: data.gender, status: 'normal',
      fase: data.fase, hariKe: Math.min(hariKe, 180), totalHari: 180,
      mulai: new Date(data.mulai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      kepatuhan: 100, konfirmasiTerakhir: 'Belum ada', telepon: data.telepon.replace(/\D/g, '').replace(/^0/, '62'),
      alamat: data.alamat, faskes: mk.profilKader.instansi,
      statistik: { totalDiminum: 0, terlewat: 0, kepatuhan: 100 }, baru: true,
    };
    kaderState.pasien = [baru, ...kaderState.pasien];
    // pasien baru juga muncul di Manajemen Pasien dashboard faskes
    nakesState.pasien = [{ id: baru.id, nama: baru.nama, usia, risiko: 'normal', masalah: 'Pasien baru', fase: baru.fase, kader: 'Bu Rara', wilayah: 'Wilayah A', kepatuhan: 100, sumber: 'Didaftarkan kader', waktu: 'Baru saja' }, ...nakesState.pasien];
    return delay(baru, 500);
  },

  // ---- Follow-up ----
  riwayatFollowUp: (q = '') =>
    USE_MOCK
      ? delay(kaderState.followUp.filter((f) => f.nama.toLowerCase().includes(q.toLowerCase())))
      : request(`/kader/follow-up${q ? `?q=${encodeURIComponent(q)}` : ''}`),

  /** data: { pasienId, tanggal, jam, catatan, status: 'selesai' | 'dipantau' | 'eskalasi', foto?: File } */
  kirimFollowUp: (data) => {
    if (!USE_MOCK) return request('/kader/follow-up', { method: 'POST', body: toForm(data), isForm: true });
    const p = kaderState.pasien.find((x) => x.id === data.pasienId);
    const baru = { id: Date.now(), nama: p?.nama, ...data, jam: `${data.jam} WIB`, foto: fotoUrl(data.foto) };
    kaderState.followUp = [baru, ...kaderState.followUp];
    // status "eskalasi" meneruskan kasus ke Daftar Prioritas Intervensi faskes
    if (data.status === 'eskalasi') {
      nakesState.intervensi = nakesState.intervensi.map((x) => (x.nama === p?.nama
        ? { ...x, risiko: 'tinggi', masalah: 'Dieskalasi kader setelah follow-up', sumber: 'Follow-up Kader', waktu: 'Baru saja', catatanKader: data.catatan }
        : x));
    }
    return delay(baru, 500);
  },

  // ---- Kunjungan ----
  kunjungan: () => (USE_MOCK ? delay(kaderState.kunjungan) : request('/kader/kunjungan')),

  kunjunganDetail: (id) =>
    USE_MOCK ? delay(kaderState.kunjungan.find((k) => String(k.id) === String(id))) : request(`/kader/kunjungan/${id}`),

  /** data: { pasienId, tanggal: 'YYYY-MM-DD', jam: 'HH:mm' } */
  simpanKunjungan: (data, id) => {
    if (!USE_MOCK) {
      return id
        ? request(`/kader/kunjungan/${id}`, { method: 'PUT', body: data })
        : request('/kader/kunjungan', { method: 'POST', body: data });
    }
    const p = kaderState.pasien.find((x) => x.id === data.pasienId);
    const info = { nama: p.nama, alamat: p.alamat, prioritas: p.status };
    if (id) {
      kaderState.kunjungan = kaderState.kunjungan.map((k) => (String(k.id) === String(id) ? { ...k, ...data, ...info } : k));
    } else {
      kaderState.kunjungan = [...kaderState.kunjungan, { id: Date.now(), ...data, ...info, status: 'terjadwal', jarak: '1.8 km', waktuMotor: '6 Menit', waktuJalan: '22 Menit' }];
    }
    return delay({ ok: true }, 400);
  },

  /** data: { kondisi, hambatan: string[], rekomendasi, foto?: File } */
  catatHasilKunjungan: (id, data) => {
    if (!USE_MOCK) return request(`/kader/kunjungan/${id}/hasil`, { method: 'POST', body: toForm(data), isForm: true });
    kaderState.kunjungan = kaderState.kunjungan.map((k) =>
      String(k.id) === String(id) ? { ...k, status: 'selesai', hasil: { ...data, foto: fotoUrl(data.foto) } } : k
    );
    return delay({ ok: true }, 500);
  },

  hambatan: () => (USE_MOCK ? delay(mk.hambatanKunjungan) : request('/master/hambatan-kunjungan')),

  profil: () => (USE_MOCK ? delay({ ...mk.profilKader, performa: { ...mk.profilKader.performa, pasienDampingan: kaderState.pasien.length } }) : request('/kader/profil')),
};

// ================================================================
//  TENAGA KESEHATAN (dashboard web faskes)
// ================================================================
const nakesState = {
  intervensi: [...mn.intervensi],
  kader: [...mn.kader],
  pasien: [...mn.pasien],
  preferensi: { ...mn.preferensi },
  faskes: { ...mn.faskes },
};

const qs = (params) => {
  const s = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== 'semua')).toString();
  return s ? `?${s}` : '';
};

export const nakes = {
  /** Kartu statistik + feed + tren + beban kader untuk halaman Dashboard. */
  dashboard: () =>
    USE_MOCK
      ? delay({
          ringkasan: mn.ringkasan,
          telemetri: mn.telemetri,
          prioritas: nakesState.intervensi.filter((p) => p.risiko !== 'normal').slice(0, 3),
          tren: mn.tren,
          bebanKader: [...nakesState.kader].sort((a, b) => b.sukses - a.sukses).slice(0, 4),
        })
      : request('/nakes/dashboard'),

  /** risiko: 'semua' | 'tinggi' | 'perhatian' | 'normal' */
  intervensi: ({ q = '', risiko = 'semua' } = {}) =>
    USE_MOCK
      ? delay(nakesState.intervensi.filter((p) => (risiko === 'semua' || p.risiko === risiko) && `${p.nama} ${p.id}`.toLowerCase().includes(q.toLowerCase())))
      : request(`/nakes/intervensi${qs({ q, risiko })}`),

  /** Eskalasi kasus ke dokter / tim medis. */
  eskalasi: (pasienId, catatan = '') =>
    USE_MOCK ? delay({ ok: true }, 400) : request(`/nakes/intervensi/${pasienId}/eskalasi`, { method: 'POST', body: { catatan } }),

  /** Pindahkan pasien ke kader lain. */
  reassign: (pasienId, kaderId) => {
    if (!USE_MOCK) return request(`/nakes/intervensi/${pasienId}/reassign`, { method: 'POST', body: { kaderId } });
    const k = nakesState.kader.find((x) => x.id === kaderId);
    const upd = (list) => list.map((p) => (p.id === pasienId ? { ...p, kader: k.nama, wilayah: k.wilayah } : p));
    nakesState.intervensi = upd(nakesState.intervensi);
    nakesState.pasien = upd(nakesState.pasien);
    return delay({ ok: true }, 400);
  },

  /** fase: 'semua' | 'Fase Intensif' | 'Fase Lanjutan' */
  pasien: ({ q = '', fase = 'semua' } = {}) =>
    USE_MOCK
      ? delay({
          ringkasan: mn.ringkasan,
          data: nakesState.pasien.filter((p) => (fase === 'semua' || p.fase === fase) && `${p.nama} ${p.id}`.toLowerCase().includes(q.toLowerCase())),
        })
      : request(`/nakes/pasien${qs({ q, fase })}`),

  /** Detail pasien: timeline terapi, riwayat kepatuhan per minggu, dan riwayat follow-up kader. */
  pasienDetail: (id) => {
    if (!USE_MOCK) return request(`/nakes/pasien/${id}`);
    const p = nakesState.pasien.find((x) => x.id === id);
    if (!p) return delay(null);
    const baru = p.masalah === 'Pasien baru';
    const intensif = p.fase === 'Fase Intensif';
    const timeline = baru
      ? [
          { label: 'Mulai pengobatan', waktu: 'Baru saja', status: 'selesai' },
          { label: 'Fase Intensif (2 bulan)', waktu: 'Bulan 1–2', status: 'berjalan' },
          { label: 'Fase Lanjutan (4 bulan)', waktu: 'Bulan 3–6', status: 'menunggu' },
          { label: 'Evaluasi akhir pengobatan', waktu: 'Bulan 6', status: 'menunggu' },
        ]
      : [
          { label: 'Mulai pengobatan', waktu: '1 Mar 2026', status: 'selesai' },
          { label: 'Fase Intensif (2 bulan)', waktu: 'Mar – Apr 2026', status: intensif ? 'berjalan' : 'selesai' },
          { label: 'Fase Lanjutan (4 bulan)', waktu: 'Mei – Agt 2026', status: intensif ? 'menunggu' : 'berjalan' },
          { label: 'Evaluasi akhir pengobatan', waktu: 'Sep 2026', status: 'menunggu' },
        ];
    const k = p.kepatuhan ?? 100;
    const kepatuhanMingguan = baru ? [] : [Math.min(100, k + 14), Math.min(100, k + 8), Math.min(100, k + 3), k]
      .map((persen, i) => ({ minggu: `Minggu ${i + 1} Agt`, persen }));
    const dariKader = kaderState.followUp.filter((f) => f.nama === p.nama)
      .map((f) => ({ id: f.id, tanggal: f.tanggal, oleh: p.kader, catatan: f.catatan, status: f.status }));
    const followUp = dariKader.length || baru || !p.catatanKader || p.catatanKader.startsWith('Belum')
      ? dariKader
      : [{ id: 'cat', tanggal: p.terakhirDipantau, oleh: p.kader, catatan: p.catatanKader, status: p.risiko === 'normal' ? 'selesai' : 'dipantau' }];
    return delay({ ...p, timeline, kepatuhanMingguan, followUp });
  },

  /** data: { nama, nik, usia, gender, fase, kaderId, telepon, alamat } */
  tambahPasien: (data) => {
    if (!USE_MOCK) return request('/nakes/pasien', { method: 'POST', body: data });
    const k = nakesState.kader.find((x) => x.id === data.kaderId) || nakesState.kader[0];
    const baru = { id: `TB-RSUA-${String(Date.now()).slice(-3)}`, nama: data.nama, usia: Number(data.usia), risiko: 'normal', masalah: 'Pasien baru', fase: data.fase, kader: k.nama, wilayah: k.wilayah, kepatuhan: 100, sumber: 'Input faskes', waktu: 'Baru saja' };
    nakesState.pasien = [baru, ...nakesState.pasien];
    return delay(baru, 400);
  },

  kader: () => (USE_MOCK ? delay({ ringkasan: mn.ringkasanKader, data: nakesState.kader }) : request('/nakes/kader')),

  /** Ubah data kader. data: { nama, wilayah, telepon, email, status } */
  ubahKader: (id, data) => {
    if (!USE_MOCK) return request(`/nakes/kader/${id}`, { method: 'PUT', body: data });
    nakesState.kader = nakesState.kader.map((k) => (k.id === id ? { ...k, ...data } : k));
    return delay(nakesState.kader.find((k) => k.id === id), 400);
  },

  /** Bagi ulang pasien dampingan seorang kader ke kader lain di wilayah terdekat. */
  distribusiUlang: (id) => (USE_MOCK ? delay({ ok: true, dipindahkan: 3 }, 500) : request(`/nakes/kader/${id}/distribusi-ulang`, { method: 'POST' })),

  /** data: { nama, wilayah, telepon, email } */
  tambahKader: (data) => {
    if (!USE_MOCK) return request('/nakes/kader', { method: 'POST', body: data });
    const baru = { id: `K-${Date.now().toString().slice(-3)}`, ...data, status: 'Aktif Online', pasien: 0, bergabung: 'Agt 2026', sukses: 0 };
    nakesState.kader = [...nakesState.kader, baru];
    return delay(baru, 400);
  },

  laporan: (periode) =>
    USE_MOCK
      ? delay({ ringkasan: mn.ringkasan, tren: mn.tren, template: mn.templateSitb })
      : request(`/nakes/laporan${qs({ periode })}`),

  /** Unduh file laporan SITB. Backend mengirim file (blob). */
  unduhLaporan: async (templateId, periode) => {
    if (USE_MOCK) {
      const t = mn.templateSitb.find((x) => x.id === templateId);
      const csv = `Laporan,${t.kode} - ${t.nama}\nPeriode,${periode}\nFaskes,${mn.faskes.namaLengkap}\n\nData contoh dari mode mock.`;
      return new Blob([csv], { type: 'text/csv' });
    }
    const res = await fetch(`${BASE_URL}/nakes/laporan/${templateId}/unduh${qs({ periode })}`, { headers: { Authorization: `Bearer ${getToken()}` } });
    if (!res.ok) throw new Error('Gagal mengunduh laporan');
    return res.blob();
  },

  imporSitb: () => (USE_MOCK ? delay({ ok: true, jumlah: 12 }, 800) : request('/nakes/sitb/impor', { method: 'POST' })),

  pengaturan: () =>
    USE_MOCK
      ? delay({ faskes: nakesState.faskes, integrasi: mn.integrasi, preferensi: nakesState.preferensi, auditLog: mn.auditLog })
      : request('/nakes/pengaturan'),

  simpanFaskes: (data) => {
    if (!USE_MOCK) return request('/nakes/pengaturan/faskes', { method: 'PUT', body: data });
    nakesState.faskes = { ...nakesState.faskes, ...data };
    return delay({ ok: true }, 400);
  },

  simpanPreferensi: (data) => {
    if (!USE_MOCK) return request('/nakes/pengaturan/preferensi', { method: 'PUT', body: data });
    nakesState.preferensi = { ...nakesState.preferensi, ...data };
    return delay({ ok: true });
  },
};
