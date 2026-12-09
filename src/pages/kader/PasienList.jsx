import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Phone, ChevronRight, Activity, CalendarCheck, UserPlus } from 'lucide-react';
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
  const navigate = useNavigate();
  const { data, loading } = useApi(() => kader.pasien(), []);
  const [q, setQ] = useState('');
  const [f, setF] = useState('semua');
  const all = data || [];
  const list = all.filter((p) => (f === 'semua' || p.status === f) && p.nama.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <TopBar title="Pasien" />
      <div className="content">
        <div className="search">
          <Search size={16} />
          <input placeholder="Cari nama pasien..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari nama pasien" />
        </div>
        <button className="btn btn-outline btn-add-pasien" onClick={() => navigate('/kader/pasien/baru')}>
          <UserPlus size={16} /> Daftarkan pasien baru
        </button>
        <div className="pills scroll-x">
          {FILTER.map(([id, label]) => {
            const n = id === 'semua' ? all.length : all.filter((p) => p.status === id).length;
            return (
              <button key={id} className={f === id ? 'active' : ''} onClick={() => setF(id)}>
                {label} <span className="count">{n}</span>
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
    <div className="card pasien-card" onClick={() => navigate(`/kader/pasien/${p.id}`)} role="button" tabIndex={0}>
      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="row-gap" style={{ alignItems: 'flex-start' }}>
          <span className="avatar">{inisial(p.nama)}</span>
          <div>
            <div className="bold small">{p.nama}</div>
            <div className="xs muted">{p.id} | {p.usia} th | {p.gender}</div>
          </div>
        </div>
        <StatusBadge status={p.status} />
      </div>
      <div className="pasien-prog">
        <div className="row-between xs">
          <b>{p.fase}</b>
          <span><b className="text-primary">{p.hariKe}</b>/{p.totalHari} hari</span>
        </div>
        <div className="bar"><div style={{ width: `${persen}%` }} /></div>
        <div className="row-between xs muted">
          <span>Mulai Pengobatan</span>
          <span>{persen}% Selesai</span>
        </div>
      </div>
      <div className="row-between pasien-foot">
        <div className="row-gap xs text-2">
          <span className="row-gap" style={{ gap: 3 }}><Activity size={12} /> {p.kepatuhan}% kepatuhan</span>
          <span className="row-gap" style={{ gap: 3 }}><CalendarCheck size={12} /> Konfirmasi {p.konfirmasiTerakhir.toLowerCase()}</span>
        </div>
        <div className="row-gap" style={{ gap: 6 }}>
          <button className="round-btn" aria-label={`Telepon ${p.nama}`} onClick={(e) => { e.stopPropagation(); navigate(`/kader/panggilan/${p.id}`); }}><Phone size={12} /></button>
          <button className="round-btn" aria-label={`Lihat detail ${p.nama}`} onClick={(e) => { e.stopPropagation(); navigate(`/kader/pasien/${p.id}`); }}><ChevronRight size={14} /></button>
        </div>
      </div>
    </div>
  );
}
