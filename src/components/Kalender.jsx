import { ChevronLeft, ChevronRight } from 'lucide-react';

const DOW = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/**
 * Kalender kepatuhan bulanan.
 * status: { [tanggal]: 'diminum' | 'terlewat' | 'hari-ini' }
 */
export default function Kalender({ bulan, tahun, status = {} }) {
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
            <span key={d} className={`cal-day ${status[d] || ''}`}>
              {d}
              {status[d] && <i />}
            </span>
          )
        )}
      </div>
      <div className="legend">
        <span><i style={{ background: 'var(--primary)' }} /> Diminum</span>
        <span><i style={{ background: 'var(--red)' }} /> Terlewat</span>
        <span><i style={{ background: 'var(--yellow)' }} /> Hari ini</span>
      </div>
    </div>
  );
}
