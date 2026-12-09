/** Badge status pasien & tingkat urgensi (warna mengikuti Figma). */
const STATUS = {
  prioritas: { label: 'Prioritas', cls: 'badge-red' },
  perhatian: { label: 'Perhatian', cls: 'badge-yellow' },
  normal: { label: 'Normal', cls: 'badge-green' },
};
const TINGKAT = {
  darurat: { label: 'Darurat', cls: 'badge-red' },
  sedang: { label: 'Sedang', cls: 'badge-yellow' },
  ringan: { label: 'Ringan', cls: 'badge-green' },
  berat: { label: 'Darurat', cls: 'badge-red' },
};

export function StatusBadge({ status, long = false }) {
  const s = STATUS[status] || STATUS.normal;
  const label = long && status === 'prioritas' ? 'Prioritas Tinggi' : long && status === 'perhatian' ? 'Perlu Perhatian' : s.label;
  return <span className={`badge ${s.cls}`}>{label}</span>;
}

export function TingkatBadge({ tingkat }) {
  const t = TINGKAT[String(tingkat).toLowerCase()] || TINGKAT.ringan;
  return <span className={`badge ${t.cls}`}>{t.label}</span>;
}

export const STATUS_LABEL = { prioritas: 'Prioritas Tinggi', perhatian: 'Perlu Perhatian', normal: 'Normal' };

/** Status kasus setelah follow-up (Closed-Loop Care). */
export const STATUS_KASUS = [
  { id: 'selesai', label: 'Selesai', cls: 'badge-green', desc: 'Masalah sudah teratasi' },
  { id: 'dipantau', label: 'Dipantau', cls: 'badge-yellow', desc: 'Masih perlu dipantau kader' },
  { id: 'eskalasi', label: 'Eskalasi ke Faskes', cls: 'badge-red', desc: 'Butuh evaluasi tenaga kesehatan' },
];

export function StatusKasusBadge({ status }) {
  const s = STATUS_KASUS.find((x) => x.id === status);
  return s ? <span className={`badge ${s.cls}`}>{s.label}</span> : null;
}
