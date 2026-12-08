import { useState } from 'react';
import TopBar from '../../components/TopBar.jsx';
import JadwalObat from '../../components/JadwalObat.jsx';
import { pengobatan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/pengobatan.css';
import '../../styles/beranda.css';

export default function KalenderDetail() {
  const { data, loading } = useApi(() => pengobatan.detailKepatuhan(), []);
  const [tgl, setTgl] = useState('05');

  return (
    <>
      <TopBar title="Kalender Kepatuhan" back />
      <div className="content">
        {loading || !data ? (
          <div className="card empty">Memuat data…</div>
        ) : (
          <>
            <section className="card">
              <h2 className="card-title">Statistik Kepatuhan</h2>
              <div className="stats">
                <div className="stat"><b>{data.statistik.totalDiminum}</b><small>dosis</small><span>Total Diminum</span></div>
                <div className="stat red"><b>{data.statistik.terlewat}</b><small>dosis</small><span>Terlewat</span></div>
                <div className="stat"><b>{data.statistik.kepatuhan}%</b><small>bulan ini</small><span>Kepatuhan</span></div>
              </div>
            </section>

            <section className="card">
              <h2 className="card-title">Detail Kepatuhan Minum Obat</h2>
              <div className="days">
                {data.hari.map((h) => (
                  <button key={h.tgl} className={tgl === h.tgl ? 'active' : ''} onClick={() => setTgl(h.tgl)}>
                    {h.hari}
                    <b>{h.tgl}</b>
                  </button>
                ))}
              </div>
              {data.jadwal[tgl] ? (
                <JadwalObat jadwal={data.jadwal[tgl]} />
              ) : (
                <p className="empty">Belum ada catatan untuk tanggal ini.</p>
              )}
            </section>
          </>
        )}
      </div>
    </>
  );
}
