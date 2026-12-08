import { ChevronLeft, ChevronRight } from 'lucide-react';

const DOW = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/**
 * Kalender kepatuhan bulanan.
 * status: { [tanggal]: 'diminum' | 'terlewat' | 'hari-ini' }
 */
const LEGEND_DEFAULT = [
  ['Diminum', 'var(--primary)'],
  ['Terlewat', 'var(--red)'],
  ['Hari ini', 'var(--yellow)'],
];

/** legend: false = sembunyikan, atau array [label, warna] untuk keterangan khusus. onPick(tanggal) opsional. */
export default function Kalender({ bulan, tahun, status = {}, legend = LEGEND_DEFAULT, onPick }) {
  const m = BULAN.indexOf(bulan);
  const first = new Date(tahun, m, 1).getDay();
  const days = new Date(tahun, m + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];

  return (
    <div>
      <div className="cal-head">
        <button aria-label="Bulan sebelumnya"><ChevronLeft size={16} /></button>
        {bulan}
        <button aria-label="Bulan berikutnya"><ChevronRight size={16} /></button>
      </div>
      <div className="cal-grid">
        {DOW.map((d) => <span className="dow" key={d}>{d}</span>)}
        {cells.map((d, i) =>
          d === null ? (
            <span key={`e${i}`} />
          ) : (
            <span key={d} className={`cal-day ${status[d] || ''}`} onClick={onPick ? () => onPick(d) : undefined}>
              {d}
              {status[d] && <i />}
            </span>
          )
        )}
      </div>
      {legend && (
        <div className="legend">
          {legend.map(([label, c]) => <span key={label}><i style={{ background: c }} /> {label}</span>)}
        </div>
      )}
    </div>
  );
}
