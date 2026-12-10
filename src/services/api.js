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
import { kecilkanFoto, keDataUrl } from '../utils/fotoProfil.js';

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
 *   ratnaindah@gmail.com  -> nakes   (DITOLAK di aplikasi HP; dipakai di dashboard web /web)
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

function mockLogin(email, password) {
  const e = email.trim().toLowerCase();
  const demo = mock.akunDemo.find((a) => a.email === e);
  if (demo) {
    if (password !== sandiAkun(e, mock.PASSWORD_DEMO)) return Promise.reject(new Error('Kata sandi salah.'));
    return delay({ token: `mock-token-${demo.role}`, user: demo.user });
  }
  const akun = akunTerdaftar().find((a) => a.email === e);
  if (!akun) return Promise.reject(new Error('Email belum terdaftar. Silakan daftar terlebih dahulu.'));
  if (sandiAkun(e, akun.password) !== password) return Promise.reject(new Error('Kata sandi salah.'));
  return delay({ token: `mock-token-${akun.user.role || 'baru'}`, user: akun.user });
}

export const auth = {
  /** Response berisi `user.role` = 'pasien' | 'kader' | 'nakes' | null (belum memilih). */
  login: ({ email, password }) =>
    USE_MOCK ? mockLogin(email, password) : request('/auth/login', { method: 'POST', body: { email, password } }),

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

// ---------------- AKUN (menu profil: data diri, foto, notifikasi, bahasa, FAQ) ----------------
const PREF_KEY = 'tbmate_preferensi';

/* Mode mock: foto profil disimpan per email di localStorage (data URL kecil). '' = foto dihapus. */
const FOTO_KEY = 'tbmate_foto_profil';
const emailAktif = () => {
  try { return JSON.parse(localStorage.getItem('tbmate_user') || '{}').email || 'demo'; } catch { return 'demo'; }
};
const fotoMockSemua = () => {
  try { return JSON.parse(localStorage.getItem(FOTO_KEY) || '{}'); } catch { return {}; }
};
const simpanFotoMock = (foto) => {
  try {
    localStorage.setItem(FOTO_KEY, JSON.stringify({ ...fotoMockSemua(), [emailAktif()]: foto }));
  } catch {
    throw new Error('Penyimpanan browser penuh. Coba foto lain.');
  }
};
/** Terapkan foto pilihan pengguna (mode mock) ke objek profil. */
const denganFotoMock = (obj) => {
  const foto = fotoMockSemua()[emailAktif()];
  return foto === undefined ? obj : { ...obj, foto: foto || null };
};
const prefAkun = () => ({ ...mock.preferensiAkun, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') });

export const akun = {
  /** Ubah data diri. data: { nama, telepon, alamat, tanggalLahir, gender } */
  ubahProfil: (data) => (USE_MOCK ? delay({ ok: true, ...data }, 400) : request('/akun/profil', { method: 'PUT', body: data })),
  /** Ganti foto profil (dikecilkan dulu di HP). Response: user dengan `foto` = URL baru. */
  gantiFoto: async (file) => {
    const kecil = await kecilkanFoto(file);
    if (USE_MOCK) {
      const foto = await keDataUrl(kecil);
      simpanFotoMock(foto);
      return delay({ foto }, 400);
    }
    const fd = new FormData();
    fd.append('foto', kecil);
    return request('/akun/foto', { method: 'POST', body: fd, isForm: true });
  },
  /** Hapus foto profil; aplikasi kembali menampilkan huruf depan nama. */
  hapusFoto: () => {
    if (!USE_MOCK) return request('/akun/foto', { method: 'DELETE' });
    simpanFotoMock('');
    return delay({ foto: null }, 300);
  },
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
    USE_MOCK ? delay(denganFotoMock({ ...mock.pasien, statistik: mock.statistikKepatuhan })) : request('/pasien/profil'),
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

  profil: () => (USE_MOCK ? delay(denganFotoMock({ ...mk.profilKader, performa: { ...mk.profilKader.performa, pasienDampingan: kaderState.pasien.length } })) : request('/kader/profil')),
};
