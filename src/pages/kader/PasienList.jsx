import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Phone, ChevronRight } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import TopBar from '../../components/TopBar.jsx';
import { StatusBadge } from '../../components/kader/Badges.jsx';
import { inisial } from '../../utils/tanggal.js';

const FILTER = [
  ['semua', 'Semua'],
  ['prioritas', 'Prioritas Tinggi'],
  ['perhatian', 'Perlu Perhatian'],
  ['normal', 'Normal'],
];

export default function PasienList() {
  const { data, loading } = useApi(() => kader.pasien(), []);
  const [q, setQ] = useState('');
  const [f, setF] = useState('semua');
  const all = data || [];
  const list = all.filter((p) => (f === 'semua' || p.status === f) && p.nama.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <TopBar title="Pasien Dampingan" />
      <div className="content">
        <div className="search">
          <Search size={16} />
          <input placeholder="Cari nama pasien..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari nama pasien" />
        </div>
        <div className="chips scroll-x">
          {FILTER.map(([id, label]) => {
            const n = id === 'semua' ? all.length : all.filter((p) => p.status === id).length;
            return (
              <button key={id} className={`chip ${f === id ? 'active' : ''}`} onClick={() => setF(id)}>
                {label} {n ? <b className="count">{n}</b> : null}
              </button>
            );
          })}
        </div>
        {loading ? <div className="empty">Memuat…</div> : list.length === 0 ? <div className="empty">Pasien tidak ditemukan.</div> : (
          <div className="stack">{list.map((p) => <PasienCard key={p.id} p={p} />)}</div>
        )}
      </div>
    </>
  );
}

export function PasienCard({ p }) {
  const navigate = useNavigate();
  const persen = Math.round((p.hariKe / p.totalHari) * 100);
  return (
    <div className={`card pasien-card s-${p.status}`} onClick={() => navigate(`/kader/pasien/${p.id}`)} role="button" tabIndex={0}>
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="row-gap">
          <span className={`avatar av-${p.status}`}>{inisial(p.nama)}</span>
          <div>
            <div className="bold small">{p.nama}</div>
            <div className="xs muted">{p.id} | {p.usia}th | {p.gender}</div>
          </div>
        </div>
        <StatusBadge status={p.status} />
      </div>
      <div className="row-between xs" style={{ marginTop: 12 }}>
        <span className="text-2">{p.fase} <b>{p.hariKe}/{p.totalHari} hari</b></span>
        <span className="bold text-primary">{persen}% Selesai</span>
      </div>
      <div className={`bar bar-${p.status}`}><div style={{ width: `${persen}%` }} /></div>
      <div className="row-between xs muted">
        <span>Mulai {p.mulai}</span>
        <span><b className="text-2">{p.kepatuhan}%</b> kepatuhan</span>
      </div>
      <div className="row-between pasien-foot">
        <span className={`xs ${p.konfirmasiTerakhir === 'Hari ini' ? 'text-primary' : 'text-red'}`}>Konfirmasi {p.konfirmasiTerakhir.toLowerCase()}</span>
        <div className="row-gap">
          <button className="round-btn" aria-label={`Telepon ${p.nama}`} onClick={(e) => { e.stopPropagation(); navigate(`/kader/panggilan/${p.id}`); }}><Phone size={14} /></button>
          <button className="round-btn solid" aria-label="Lihat detail"><ChevronRight size={14} /></button>
        </div>
      </div>
    </div>
  );
}
