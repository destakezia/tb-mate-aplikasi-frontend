import { useState } from 'react';
import { Download, Upload, FileSpreadsheet } from 'lucide-react';
import { nakes } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { LineChart, Donut, StatCard } from '../../components/nakes/Charts.jsx';

const PERIODE = ['Agustus 2026', 'Juli 2026', 'Juni 2026', 'Triwulan II 2026'];

export default function Laporan() {
  const [periode, setPeriode] = useState(PERIODE[0]);
  const { data } = useApi(() => nakes.laporan(periode), [periode]);
  const [msg, setMsg] = useState('');
  if (!data) return <div className="nk-empty">Memuat…</div>;
  const { ringkasan: r, tren, template } = data;

  const unduh = async (t) => {
    const blob = await nakes.unduhLaporan(t.id, periode);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${t.kode}-${periode.replace(/\s/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <div className="nk-page-head">
        <div><h1>Laporan</h1><p>Laporan program TB dan ekspor data ke sistem SITB nasional</p></div>
        <div className="nk-row">
          <select className="nk-field" value={periode} onChange={(e) => setPeriode(e.target.value)} aria-label="Periode laporan">
            {PERIODE.map((p) => <option key={p}>{p}</option>)}
          </select>
          <button className="nk-btn primary" onClick={() => unduh(template[0])}><Upload size={14} /> Ekspor SITB</button>
        </div>
      </div>
      <div className="nk-stats">
        <StatCard value={`${r.kepatuhan}%`} label="Tingkat Kepatuhan" sub={`+${r.kepatuhanDelta}% dari bulan lalu`} />
        <StatCard tone="red" value={r.ltfu} label="Pasien LTFU" sub="Perlu intervensi" />
        <StatCard tone="blue" value={r.pasienAktif.toLocaleString('id-ID')} label="Total Kohort Aktif" sub="88% fase intensif" />
        <StatCard tone="blue" value={r.kasusSukses} label="Kasus Sukses" sub="Sembuh tuntas" />
      </div>
      <div className="nk-grid2 wide-left">
        <section className="nk-panel">
          <div className="nk-panel-head"><h2>Tren Kepatuhan 6 Bulan</h2></div>
          <LineChart labels={tren.bulan} min={0} max={100} series={[{ data: tren.semua, color: '#23968a', area: true }, { data: tren.ltfu, color: '#e5484d', dashed: true }]} />
          <div className="nk-legend"><span><i style={{ background: '#23968a' }} /> Kepatuhan (%)</span><span><i style={{ background: '#e5484d' }} /> LTFU</span></div>
        </section>
        <section className="nk-panel">
          <div className="nk-panel-head"><h2>Distribusi Fase</h2></div>
          <div className="nk-donut">
            <Donut parts={[{ label: 'Fase Intensif', value: r.intensif, color: '#23968a' }, { label: 'Fase Lanjutan', value: r.lanjutan, color: '#2bb8c4' }]} />
            <ul>
              <li><i style={{ background: '#23968a' }} /> Fase Intensif <b>{r.intensif}</b></li>
              <li><i style={{ background: '#2bb8c4' }} /> Fase Lanjutan <b>{r.lanjutan}</b></li>
            </ul>
          </div>
        </section>
      </div>
      <section className="nk-panel">
        <div className="nk-panel-head">
          <h2>Template Ekspor SITB</h2>
          <span className="nb nb-green"><i />Siap Impor</span>
        </div>
        <ul className="nk-files">
          {template.map((t) => (
            <li key={t.id}>
              <span className="nk-stat-ic"><FileSpreadsheet size={16} /></span>
              <div style={{ flex: 1 }}><b>{t.kode} - {t.nama}</b><small>{t.info}</small></div>
              <button className="nk-btn sm" onClick={async () => { await unduh(t); setMsg(`${t.kode} diunduh`); }}><Download size={13} /> Unduh</button>
            </li>
          ))}
        </ul>
        {msg && <p className="nk-muted">{msg}</p>}
      </section>
    </>
  );
}
