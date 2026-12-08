/** Helper tanggal. Data contoh mengikuti Figma: bulan Agustus 2026, "hari ini" = 9 Agustus 2026. */
export const HARI_INI = '2026-08-09';

export const HARI_PENDEK = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** '2026-08-19' -> 'Rabu, 19 Agustus 2026' */
export const formatPanjang = (iso) =>
  parse(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** '2026-08-19' -> '19 Agustus 2026' */
export const formatTanggal = (iso) => parse(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

/** Daftar tanggal (ISO) dalam satu bulan. */
export const hariDalamBulan = (tahun, bulanIdx) =>
  Array.from({ length: new Date(tahun, bulanIdx + 1, 0).getDate() }, (_, i) =>
    `${tahun}-${String(bulanIdx + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`
  );

export const infoHari = (iso) => {
  const d = parse(iso);
  return { hari: HARI_PENDEK[d.getDay()], tgl: String(d.getDate()).padStart(2, '0') };
};

export const inisial = (nama = '') =>
  nama.replace(/^(dr\.|bu|pak)\s+/i, '').split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase();

/** Inisial 2 huruf termasuk sapaan, dipakai di dashboard nakes (mis. "Bu Rara" -> "BR", "dr. Ratna" -> "DR"). */
export const inisialSapaan = (nama = '') =>
  nama.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase();
