/**
 * Peran pengguna TB Mate dan halaman awal masing-masing.
 *  - pasien : Pasien TB (aplikasi mobile)
 *  - kader  : Kader / PMO pendamping pasien (aplikasi mobile)
 *  - nakes  : Tenaga kesehatan / petugas faskes (dashboard web)
 */
export const ROLE_LABEL = {
  pasien: 'Pasien TB',
  kader: 'Kader/PMO',
  nakes: 'Tenaga Kesehatan',
};

export const homePath = (role) => {
  if (role === 'pasien') return '/pasien/beranda';
  if (role === 'kader') return '/kader/beranda';
  if (role === 'nakes') return '/nakes/pilih-akses';
  return '/pilih-peran';
};
