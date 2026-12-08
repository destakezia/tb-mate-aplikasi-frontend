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
  laporan: [...mock.laporan],
  cerita: [...mock.cerita],
  konfirmasiHariIni: false,
};

// ---------------- AUTH ----------------
export const auth = {
  login: ({ email, password }) =>
    USE_MOCK
      ? delay({ token: 'mock-token', user: { ...mock.pasien, email } })
      : request('/auth/login', { method: 'POST', body: { email, password } }),

  register: ({ nama, email, password }) =>
    USE_MOCK
      ? delay({ token: 'mock-token', user: { ...mock.pasien, nama, email, role: null } })
      : request('/auth/register', { method: 'POST', body: { nama, email, password } }),

  loginGoogle: () =>
    USE_MOCK ? delay({ token: 'mock-token', user: { ...mock.pasien, role: null } }) : Promise.reject(new Error('Login Google belum disambungkan')),

  setRole: (role) =>
    USE_MOCK ? delay({ role }) : request('/auth/role', { method: 'PUT', body: { role } }),

  me: () => (USE_MOCK ? delay(mock.pasien) : request('/auth/me')),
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
        tingkat: keluhan.length >= 3 ? 'Berat' : keluhan.length === 2 ? 'Sedang' : 'Ringan',
        keluhan,
        catatan,
        foto: foto ? URL.createObjectURL(foto) : null,
      };
      mockState.laporan = [baru, ...mockState.laporan];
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
