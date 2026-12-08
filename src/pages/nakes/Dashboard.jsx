import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Activity, Siren, UserCog, Download, TrendingUp, Pill, AlertTriangle } from 'lucide-react';
import { nakes } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { LineChart, StatCard, RisikoBadge } from '../../components/nakes/Charts.jsx';
import { inisial } from '../../utils/tanggal.js';

export default function Dashboard() {
  const navigate = useNavigate();
  const { data } = useApi(() => nakes.dashboard(), []);
  const [feed, setFeed] = useState('semua');
  const [tren, setTren] = useState('semua');
  const [impor, setImpor] = useState('');

  if (!data) return <div className="nk-empty">Memuat dashboard…</div>;
  const { ringkasan: r, telemetri, prioritas, bebanKader } = data;
  const feedList = telemetri.filter((t) => feed === 'semua' || t.tipe === feed);

  const imporSitb = async () => {
    setImpor('Mengimpor…');
    const res = await nakes.imporSitb();
    setImpor(`${res.jumlah} data baru diimpor dari SITB`);
  };

  return (
    <>
      <div className="nk-page-head">
        <div><h1>Dashboard</h1><p>Ringkasan pemantauan pasien TB hari ini</p></div>
        <div className="nk-row">
          {impor && <span className="nk-muted">{impor}</span>}
          <button className="nk-btn primary" onClick={imporSitb}><Download size={14} /> Impor dari SITB</button>
        </div>
      </div>

      <div className="nk-stats">
        <StatCard Icon={Users} value={r.pasienAktif.toLocaleString('id-ID')} label="Pasien Aktif Terdaftar" sub="Seluruh fase pengobatan" />
        <StatCard Icon={Activity} tone="blue" value={`${r.kepatuhan}%`} label="Tingkat Kepatuhan" sub={`+${r.kepatuhanDelta}% dari bulan lalu`} />
        <StatCard Icon={Siren} tone="red" value={r.risikoTinggi} label="Pasien Risiko Tinggi / LTFU" sub="DARURAT · Butuh Tindakan Segera" />
        <StatCard Icon={UserCog} tone="yellow" value={r.kaderAktif} label="Kader PMO Aktif" sub="Bertugas hari ini" />
      </div>

      <div className="nk-grid2">
        <section className="nk-panel">
          <div className="nk-panel-head">
            <h2><span className="live" /> Live Telemetry Feed</h2>
            <div className="nk-seg">
              {[['semua', 'Semua'], ['dosis', 'Dosis Terlewat'], ['efek', 'Efek Samping']].map(([id, l]) => (
                <button key={id} className={feed === id ? 'active' : ''} onClick={() => setFeed(id)}>{l}</button>
              ))}
            </div>
          </div>
          <ul className="nk-feed">
            {feedList.map((t) => (
              <li key={t.id} className={`f-${t.tipe}`}>
                <span className="ic">{t.tipe === 'dosis' ? <Pill size={14} /> : <AlertTriangle size={14} />}</span>
                <div><b>{t.pasien}</b><span>{t.isi}</span></div>
                <small>{t.waktu}</small>
              </li>
            ))}
          </ul>
        </section>

        <section className="nk-panel">
          <div className="nk-panel-head">
            <h2>Daftar Prioritas Intervensi</h2>
            <button className="nk-link" onClick={() => navigate('/nakes/intervensi')}>Lihat semua</button>
          </div>
          <table className="nk-table compact">
            <thead><tr><th>Pasien & ID</th><th>Risiko</th><th>Kader</th><th>Aksi</th></tr></thead>
            <tbody>
              {prioritas.map((p) => (
                <tr key={p.id}>
                  <td><b>{p.nama}</b><small>{p.id}</small></td>
                  <td><RisikoBadge risiko={p.risiko} /></td>
                  <td>{p.kader}</td>
                  <td><button className="nk-btn sm danger" onClick={() => navigate('/nakes/intervensi')}>Tindak</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div className="nk-grid2 wide-left">
        <section className="nk-panel">
          <div className="nk-panel-head">
            <h2><TrendingUp size={16} /> Tren Kepatuhan & Risk Mapping</h2>
            <div className="nk-seg">
              {[['semua', 'Semua'], ['intensif', 'Fase Intensif'], ['lanjutan', 'Fase Lanjutan']].map(([id, l]) => (
                <button key={id} className={tren === id ? 'active' : ''} onClick={() => setTren(id)}>{l}</button>
              ))}
            </div>
          </div>
          <LineChart labels={data.tren.bulan} min={70} max={100} series={[{ data: data.tren[tren], color: '#23968a', area: true }]} />
        </section>
        <section className="nk-panel">
          <div className="nk-panel-head"><h2>Beban Kerja Kader / PMO</h2></div>
          <ul className="nk-load">
            {bebanKader.map((k) => (
              <li key={k.id}>
                <span className="nk-av">{inisial(k.nama)}</span>
                <div style={{ flex: 1 }}>
                  <div className="nk-row"><b>{k.nama}</b><b className="pct">{k.sukses}%</b></div>
                  <div className="nk-bar"><i style={{ width: `${k.sukses}%` }} /></div>
                  <small>{k.pasien} pasien · {k.wilayah}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
