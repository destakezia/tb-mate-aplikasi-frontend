import { Pill } from 'lucide-react';

/**
 * Daftar jadwal minum obat per sesi (Pagi/Malam).
 * Tiap sesi bisa punya `status`: 'diminum' | 'terlewat' | undefined.
 * Jika `aktifIndex` diisi, sesi itu disorot (dipakai di beranda).
 */
export default function JadwalObat({ jadwal, aktifIndex }) {
  return (
    <div className="schedule">
      {jadwal.map((s, i) => {
        const tone =
          s.status === 'terlewat' ? 'miss' : s.status === 'diminum' || i === aktifIndex ? 'on' : 'off';
        return (
          <div className="slot" key={s.sesi}>
            <div className="slot-time">
              {s.sesi}
              <span className={`pill ${tone === 'off' ? '' : tone}`}>{s.jam}</span>
              {s.status === 'diminum' && <span className="st text-primary">DIMINUM</span>}
              {s.status === 'terlewat' && <span className="st" style={{ color: 'var(--red)' }}>TERLEWAT</span>}
            </div>
            <div className={`slot-meds ${tone}`}>
              {s.obat.map((o) => (
                <div className="med" key={o.nama}>
                  <span className="ic"><Pill size={14} /></span>
                  <div>
                    <b>{o.nama}</b>
                    <span>{o.aturan}</span>
                  </div>
                  <span className="dose">{o.dosis}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
