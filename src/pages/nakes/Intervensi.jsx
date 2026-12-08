import { useState } from 'react';
import { Search, RefreshCw, Clock, Eye } from 'lucide-react';
import { nakes } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { RisikoBadge } from '../../components/nakes/Charts.jsx';
import { inisialSapaan } from '../../utils/tanggal.js';
import { DetailDialog, EskalasiDialog } from './PasienDialogs.jsx';
import Reassign from './Reassign.jsx';

const FILTER = [['semua', 'Semua'], ['tinggi', 'Prioritas Tinggi'], ['perhatian', 'Perhatian'], ['normal', 'Normal']];
const PER_PAGE = 6;

export default function Intervensi() {
  const [q, setQ] = useState('');
  const [risiko, setRisiko] = useState('semua');
  const [page, setPage] = useState(1);
  const { data, loading, reload } = useApi(() => nakes.intervensi({ q, risiko }), [q, risiko]);
  const { data: semua } = useApi(() => nakes.intervensi(), []);
  const [detail, setDetail] = useState(null);
  const [esk, setEsk] = useState(null);
  const [ra, setRa] = useState(null);
  const [toast, setToast] = useState('');

  const list = data || [];
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const count = (r) => (semua || []).filter((p) => p.risiko === r).length;
  const flash = (t) => { setToast(t); setTimeout(() => setToast(''), 2500); };

  return (
    <>
      <div className="nk-page-head">
        <div><h1>Intervensi</h1><p>Pasien terdeteksi membutuhkan tindakan segera</p></div>
        <button className="nk-btn" onClick={reload}><RefreshCw size={14} /> Refresh</button>
      </div>
      <div className="nk-stats three">
        <button className={`nk-stat t-red ${risiko === 'tinggi' ? 'on' : ''}`} onClick={() => { setRisiko('tinggi'); setPage(1); }}><b>{count('tinggi')}</b><span>Prioritas Tinggi</span></button>
        <button className={`nk-stat t-yellow ${risiko === 'perhatian' ? 'on' : ''}`} onClick={() => { setRisiko('perhatian'); setPage(1); }}><b>{count('perhatian')}</b><span>Perhatian</span></button>
        <div className="nk-stat t-blue"><b>6</b><span>Follow-up Kader</span></div>
      </div>

      <section className="nk-panel">
        <div className="nk-panel-head">
          <div className="nk-search in"><Search size={14} /><input placeholder="Cari nama / ID pasien..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Cari pasien" /></div>
          <div className="nk-pills">
            {FILTER.map(([id, l]) => <button key={id} className={risiko === id ? 'active' : ''} onClick={() => { setRisiko(id); setPage(1); }}>{l}</button>)}
          </div>
        </div>
        <div className="nk-table-wrap">
          <table className="nk-table">
            <thead><tr><th>Pasien & ID</th><th>Masalah</th><th>Lama Pengobatan</th><th>PMO/Kader</th><th>Sumber & Waktu</th><th>Aksi</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan={6} className="nk-empty">Memuat…</td></tr>}
              {!loading && shown.length === 0 && <tr><td colSpan={6} className="nk-empty">Tidak ada pasien.</td></tr>}
              {shown.map((p) => (
                <tr key={p.id}>
                  <td><b>{p.nama} <span className="nk-muted">({p.usia} thn)</span></b><small>{p.id}</small></td>
                  <td>{p.risiko !== 'normal' && <RisikoBadge risiko={p.risiko} />}<small>{p.masalah}</small></td>
                  <td><span className="nk-chip">{p.fase}</span></td>
                  <td><div className="nk-row left"><span className="nk-av sm dark">{inisialSapaan(p.kader)}</span><div><b>{p.kader}</b><small>{p.wilayah}</small></div></div></td>
                  <td>{p.sumber}<small><Clock size={10} /> {p.waktu}</small></td>
                  <td>
                    <div className="nk-actions">
                      {p.risiko !== 'normal' && <button className={`nk-btn sm ${p.risiko === 'tinggi' ? 'danger' : 'warn'}`} onClick={() => setEsk(p)}>Eskalasi Medis</button>}
                      <button className="nk-btn sm outline" onClick={() => setRa(p)}>Re-assign</button>
                      <button className="nk-link sm" onClick={() => setDetail(p)}><Eye size={12} /> Detail</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="nk-pager">
          <span>Menampilkan {shown.length} dari {list.length} pasien</span>
          <div>{Array.from({ length: pages }, (_, i) => <button key={i} className={page === i + 1 ? 'active' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>)}</div>
        </div>
      </section>

      <DetailDialog pasien={detail} onClose={() => setDetail(null)} onEskalasi={(p) => { setDetail(null); setEsk(p); }} />
      <EskalasiDialog pasien={esk} onClose={() => setEsk(null)} onSent={(p) => { setEsk(null); flash(`Kasus ${p.nama} dieskalasi ke dokter paru`); }} />
      <Reassign pasien={ra} onClose={() => setRa(null)} onDone={(p) => { setRa(null); flash(`${p.nama} dipindahkan ke kader baru`); reload(); }} />
      {toast && <div className="nk-toast">{toast}</div>}
    </>
  );
}
