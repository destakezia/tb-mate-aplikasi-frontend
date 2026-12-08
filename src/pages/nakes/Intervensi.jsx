import { useState } from 'react';
import { Search, RefreshCw, Clock } from 'lucide-react';
import { nakes } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { RisikoBadge } from '../../components/nakes/Charts.jsx';
import { inisial } from '../../utils/tanggal.js';
import Dialog from './Dialog.jsx';

const FILTER = [['semua', 'Semua'], ['tinggi', 'Prioritas Tinggi'], ['perhatian', 'Perhatian'], ['normal', 'Normal']];
const PER_PAGE = 6;

export default function Intervensi() {
  const [q, setQ] = useState('');
  const [risiko, setRisiko] = useState('semua');
  const [page, setPage] = useState(1);
  const { data, loading, reload } = useApi(() => nakes.intervensi({ q, risiko }), [q, risiko]);
  const { data: semua } = useApi(() => nakes.intervensi(), []);
  const { data: kaderData } = useApi(() => nakes.kader(), []);
  const [esk, setEsk] = useState(null);
  const [catatan, setCatatan] = useState('');
  const [ra, setRa] = useState(null);
  const [kaderId, setKaderId] = useState('');
  const [toast, setToast] = useState('');

  const list = data || [];
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const count = (r) => (semua || []).filter((p) => p.risiko === r).length;
  const flash = (t) => { setToast(t); setTimeout(() => setToast(''), 2500); };

  const kirimEskalasi = async () => {
    await nakes.eskalasi(esk.id, catatan);
    flash(`Kasus ${esk.nama} dieskalasi ke tim medis`);
    setEsk(null);
    setCatatan('');
  };
  const kirimReassign = async () => {
    await nakes.reassign(ra.id, kaderId);
    flash(`${ra.nama} dipindahkan ke kader baru`);
    setRa(null);
    reload();
  };

  return (
    <>
      <div className="nk-page-head">
        <div><h1>Intervensi</h1><p>Pasien eskalasi membutuhkan tindakan segera</p></div>
        <button className="nk-btn" onClick={reload}><RefreshCw size={14} /> Refresh</button>
      </div>
      <div className="nk-stats three">
        <div className="nk-stat t-red"><b>{count('tinggi')}</b><span>Prioritas Tinggi</span></div>
        <div className="nk-stat t-yellow"><b>{count('perhatian')}</b><span>Perhatian</span></div>
        <div className="nk-stat t-blue"><b>6</b><span>Follow-up Kader</span></div>
      </div>

      <section className="nk-panel">
        <div className="nk-panel-head">
          <div className="nk-search in"><Search size={14} /><input placeholder="Cari nama / ID pasien..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} aria-label="Cari pasien" /></div>
          <div className="nk-seg">
            {FILTER.map(([id, l]) => <button key={id} className={risiko === id ? 'active' : ''} onClick={() => { setRisiko(id); setPage(1); }}>{l}</button>)}
          </div>
        </div>
        <div className="nk-table-wrap">
          <table className="nk-table">
            <thead><tr><th>Pasien & ID</th><th>Masalah</th><th>Lama Pengobatan</th><th>Pendamping</th><th>Sumber & Waktu</th><th>Aksi</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan={6} className="nk-empty">Memuat…</td></tr>}
              {!loading && shown.length === 0 && <tr><td colSpan={6} className="nk-empty">Tidak ada pasien.</td></tr>}
              {shown.map((p) => (
                <tr key={p.id}>
                  <td><b>{p.nama} <span className="nk-muted">({p.usia}thn)</span></b><small>{p.id}</small></td>
                  <td><RisikoBadge risiko={p.risiko} /><small>{p.masalah}</small></td>
                  <td><span className="nk-chip">{p.fase}</span></td>
                  <td><div className="nk-row left"><span className="nk-av sm">{inisial(p.kader)}</span><div><b>{p.kader}</b><small>{p.wilayah}</small></div></div></td>
                  <td>{p.sumber}<small><Clock size={10} /> {p.waktu}</small></td>
                  <td>
                    <div className="nk-actions">
                      <button className={`nk-btn sm ${p.risiko === 'tinggi' ? 'danger' : 'warn'}`} onClick={() => setEsk(p)}>Eskalasi Medis</button>
                      <button className="nk-btn sm" onClick={() => { setRa(p); setKaderId(''); }}>Re-assign</button>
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

      <Dialog open={Boolean(esk)} title="Eskalasi Medis" onClose={() => setEsk(null)}
        footer={<><button className="nk-btn" onClick={() => setEsk(null)}>Batal</button><button className="nk-btn danger" onClick={kirimEskalasi}>Kirim eskalasi</button></>}>
        <p className="nk-muted">Kasus <b>{esk?.nama}</b> ({esk?.masalah}) akan diteruskan ke dokter penanggung jawab.</p>
        <label className="nk-label" htmlFor="esk">CATATAN UNTUK DOKTER</label>
        <textarea id="esk" className="nk-textarea" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: mohon jadwalkan pemeriksaan ulang" />
      </Dialog>

      <Dialog open={Boolean(ra)} title="Re-assign Kader" onClose={() => setRa(null)}
        footer={<><button className="nk-btn" onClick={() => setRa(null)}>Batal</button><button className="nk-btn primary" disabled={!kaderId} onClick={kirimReassign}>Simpan</button></>}>
        <p className="nk-muted">Pindahkan pendamping <b>{ra?.nama}</b> dari {ra?.kader} ke:</p>
        <div className="nk-pick">
          {kaderData?.data.filter((k) => k.nama !== ra?.kader).map((k) => (
            <label key={k.id} className={kaderId === k.id ? 'active' : ''}>
              <input type="radio" name="kader" value={k.id} checked={kaderId === k.id} onChange={() => setKaderId(k.id)} />
              <span className="nk-av sm">{inisial(k.nama)}</span>
              <div><b>{k.nama}</b><small>{k.wilayah} · {k.pasien} pasien</small></div>
            </label>
          ))}
        </div>
      </Dialog>
      {toast && <div className="nk-toast">{toast}</div>}
    </>
  );
}
