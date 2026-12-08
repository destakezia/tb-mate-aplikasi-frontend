import { useEffect, useRef } from 'react';
import { hariDalamBulan, infoHari, NAMA_BULAN } from '../../utils/tanggal.js';

/** Pilihan tanggal berbentuk chip yang bisa digeser (Sab 01, Min 02, ...). value = 'YYYY-MM-DD' */
export default function DayPicker({ value, onChange, tahun = 2026, bulanIdx = 7 }) {
  const ref = useRef(null);
  const days = hariDalamBulan(tahun, bulanIdx);

  useEffect(() => {
    ref.current?.querySelector('.active')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, []);

  return (
    <div>
      <div className="xs muted" style={{ marginBottom: 6 }}>{NAMA_BULAN[bulanIdx]} {tahun}</div>
      <div className="day-picker" ref={ref}>
        {days.map((iso) => {
          const { hari, tgl } = infoHari(iso);
          return (
            <button type="button" key={iso} className={value === iso ? 'active' : ''} onClick={() => onChange(iso)}>
              <span>{hari}</span>
              <b>{tgl}</b>
            </button>
          );
        })}
      </div>
    </div>
  );
}
