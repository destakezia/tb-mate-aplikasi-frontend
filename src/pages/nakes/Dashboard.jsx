import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Activity, TriangleAlert, UserCog, Download, Video, AlertTriangle, RefreshCw, CircleCheck, Pill,
  Clock, Check, Forward, ArrowUp, Zap, ArrowUpRight, Eye,
} from 'lucide-react';
import { nakes } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { LineChart, SummaryCard, RisikoBadge } from '../../components/nakes/Charts.jsx';
import { inisialSapaan } from '../../utils/tanggal.js';
import { VdotDialog, DetailDialog, EskalasiDialog } from './PasienDialogs.jsx';
import Reassign from './Reassign.jsx';

const FEED_IC = { vdot: Video, efek: AlertTriangle, sync: RefreshCw, verif: CircleCheck, dosis: Pill };
const STATUS = {
  terverifikasi: { cls: 'nb-green', Icon: Check, text: 'Terverifikasi' },
  diteruskan: { cls: 'nb-yellow', Icon: Forward, text: 'Diteruskan' },
  tersinkron: { cls: 'nb-blue', Icon: ArrowUp, text: 'Tersinkron' },
};
const HARI_INI = new Date(2026, 7, 10).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, reload } = useApi(() => nakes.dashboard(), []);
  const [feed, setFeed] = useState('semua');
  const [tren, setTren] = useState('semua');
  const [impor, setImpor] = useState('');
  const [vdot, setVdot] = useState(null);
  const [detail, setDetail] = useState(null);
  const [esk, setEsk] = useState(null);
  const [ra, setRa] = useState(null);
  const [toast, setToast] = useState('');

  if (!data) return <div className="nk-empty">Memuat dashboard…</div>;
  const { ringkasan: r, telemetri, prioritas, bebanKader } = data;
  const feedList = telemetri.filter((t) => feed === 'semua' || t.tipe === feed);
  const flash = (t) => { setToast(t); setTimeout(() => setToast(''), 2500); };

  const imporSitb = async () => {
    setImpor('Mengimpor…');
    const res = await nakes.imporSitb();
    setImpor(`${res.jumlah} data baru diimpor dari SITB`);
  };

  return (
    <>
      <div className="nk-page-head">
        <div><h1>Dashboard</h1><p>{HARI_INI} · Faskes: RSUA Surabaya</p></div>
        <div className="nk-row">
          {impor && <span className="nk-muted">{impor}</span>}
          <button className="nk-btn primary" onClick={imporSitb}><Download size={14} /> Import dari SITB</button>
        </div>
      </div>

      <div className="nk-stats">
        <SummaryCard Icon={Users} badge={{ text: 'Aktif', cls: 'nb-green' }} value={r.pasienAktif.toLocaleString('id-ID')} label="Pasien Aktif Terdaftar">
          <div className="nk-split">
            <div><b>{Math.round((r.intensif / r.pasienAktif) * 100)}%</b><small>Fase Intensif</small></div>
            <div><b>{Math.round((r.lanjutan / r.pasienAktif) * 100)}%</b><small>Fase Lanjutan</small></div>
          </div>
        </SummaryCard>
        <SummaryCard Icon={Activity} tone="blue" badge={{ text: `↗ +${r.kepatuhanDelta}%`, cls: 'nb-green' }} value={`${r.kepatuhan}%`} label="Tingkat Kepatuhan Pengobatan" />
        <SummaryCard Icon={TriangleAlert} tone="red" danger badge={{ text: 'DARURAT', cls: 'nb-solid-red' }} value={r.risikoTinggi} label="Pasien Risiko Tinggi / LTFU">
          <button className="nk-pill red" onClick={() => navigate('/nakes/intervensi')}><Zap size={12} /> Butuh Tindakan Segera</button>
        </SummaryCard>
        <SummaryCard Icon={UserCog} tone="blue" badge={{ text: 'Bertugas', cls: 'nb-blue' }} value={r.kaderAktif} label="Kader PMO Aktif Bertugas">
          <span className="nk-pill blue">Rata-rata: <b>{r.rataPasienKader} Pasien/Kader</b></span>
        </SummaryCard>
      </div>

      <div className="nk-grid2 feed-grid">
        <section className="nk-panel">
          <div>
            <h2 className="nk-h2"><span className="live" /> Live Telemetry Feed</h2>
            <p className="nk-muted">Aktivitas real-time dari Mobile App Pasien & Kader</p>
          </div>
          <div className="nk-pills">
            {[['semua', 'Semua'], ['dosis', 'Dosis Terlewat'], ['efek', 'Efek Samping']].map(([id, l]) => (
              <button key={id} className={feed === id ? 'active' : ''} onClick={() => setFeed(id)}>{l}</button>
            ))}
          </div>
          <ul className="nk-feed">
            {feedList.length === 0 && <li className="nk-muted">Belum ada aktivitas.</li>}
            {feedList.map((t) => {
              const Ic = FEED_IC[t.tipe] || Activity;
              const st = STATUS[t.status];
              return (
                <li key={t.id} className={`f-${t.tipe}`}>
                  <span className="ic"><Ic size={14} /></span>
                  <div>
                    <p><b>{t.pasien}</b> <code>{t.pasienId}</code></p>
                    <span>{t.isi}</span>
                    <div className="nk-row">
                      <small><Clock size={11} /> {t.waktu}</small>
                      <div className="nk-row left">
                        {t.video && <button className="nb nb-outline" onClick={() => setVdot(t)}><Eye size={11} /> Lihat</button>}
                        {st && <span className={`nb ${st.cls}`}><st.Icon size={11} /> {st.text}</span>}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="nk-panel">
          <div className="nk-panel-head">
            <div>
              <h2 className="nk-h2"><AlertTriangle size={15} color="var(--red)" /> Daftar Prioritas Intervensi <span className="nb nb-solid-red">{r.risikoTinggi} AKTIF</span></h2>
              <p className="nk-muted">Pasien terdeteksi krisis kepatuhan dari Mobile App Pasien & Kader</p>
            </div>
            <button className="nk-link" onClick={() => navigate('/nakes/intervensi')}>Lihat Semua <ArrowUpRight size={13} /></button>
          </div>
          <div className="nk-table-wrap">
            <table className="nk-table">
              <thead><tr><th>Pasien & ID</th><th>Risiko</th><th>Kader</th><th>Aksi</th></tr></thead>
              <tbody>
                {prioritas.map((p) => (
                  <tr key={p.id}>
                    <td><b>{p.nama} <span className="nk-muted">({p.usia} thn)</span></b><small>{p.id}</small></td>
                    <td><RisikoBadge risiko={p.risiko} /><small>{p.masalah}</small></td>
                    <td><div className="nk-row left"><span className="nk-av sm dark">{inisialSapaan(p.kader)}</span><div><b>{p.kader}</b><small>{p.wilayah}</small></div></div></td>
                    <td>
                      <div className="nk-actions">
                        <button className={`nk-btn sm ${p.risiko === 'tinggi' ? 'danger' : 'warn'}`} onClick={() => setEsk(p)}>Eskalasi Medis</button>
                        <button className="nk-btn sm outline" onClick={() => setRa(p)}>Re-assign</button>
                        <button className="nk-link sm" onClick={() => setDetail(p)}><Eye size={12} /> Detail</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="nk-grid2 wide-left">
        <section className="nk-panel">
          <div className="nk-panel-head">
            <div>
              <h2 className="nk-h2">Tren Kepatuhan & Risk Mapping</h2>
              <p className="nk-muted">Komparasi SITB · 6 bulan terakhir</p>
            </div>
            <div className="nk-pills">
              {[['semua', 'Semua'], ['intensif', 'Fase Intensif'], ['lanjutan', 'Fase Lanjutan']].map(([id, l]) => (
                <button key={id} className={tren === id ? 'active' : ''} onClick={() => setTren(id)}>{l}</button>
              ))}
            </div>
          </div>
          <LineChart labels={data.tren.bulan} min={70} max={100}
            series={[{ data: data.tren[tren], color: '#23968a', area: true }]}
            bars={{ data: data.tren.ltfu, color: '#f6c9cc', label: 'kasus LTFU' }} />
          <div className="nk-legend">
            <span><i style={{ background: '#23968a' }} /> Kepatuhan (%)</span>
            <span><i style={{ background: '#f6c9cc' }} /> LTFU (Kasus)</span>
          </div>
        </section>
        <section className="nk-panel">
          <div className="nk-panel-head">
            <div><h2 className="nk-h2">Beban Kerja Kader / PMO</h2><p className="nk-muted">Top performer bulan ini</p></div>
            <button className="nk-link" onClick={() => navigate('/nakes/kader')}>Kelola</button>
          </div>
          <ul className="nk-load">
            {bebanKader.map((k) => (
              <li key={k.id}>
                <span className="nk-av dark">{k.inisial || inisialSapaan(k.nama)}</span>
                <div style={{ flex: 1 }}>
                  <div className="nk-row"><b>{k.nama}</b><b className={`pct ${k.sukses < 90 ? 'low' : ''}`}>{k.sukses}%</b></div>
                  <div className="nk-bar"><i style={{ width: `${k.sukses}%`, background: k.sukses < 90 ? '#f0a020' : undefined }} /></div>
                  <small>{k.wilayah} · {k.pasien} pasien</small>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <VdotDialog item={vdot} onClose={() => setVdot(null)} />
      <DetailDialog pasien={detail} onClose={() => setDetail(null)} onEskalasi={(p) => { setDetail(null); setEsk(p); }} />
      <EskalasiDialog pasien={esk} onClose={() => setEsk(null)} onSent={(p) => { setEsk(null); flash(`Kasus ${p.nama} dieskalasi ke dokter paru`); }} />
      <Reassign pasien={ra} onClose={() => setRa(null)} onDone={(p) => { setRa(null); flash(`${p.nama} dipindahkan ke kader baru`); reload(); }} />
      {toast && <div className="nk-toast">{toast}</div>}
    </>
  );
}
