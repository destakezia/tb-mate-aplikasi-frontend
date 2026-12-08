import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, ChevronRight, UserRound } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import StoryMeta from '../../components/StoryMeta.jsx';
import { dukungan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/dukungan.css';

export default function Forum() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const { data, loading } = useApi(() => dukungan.cerita(q), [q]);

  return (
    <>
      <TopBar title="Forum Peer Support" back />
      <div className="content">
        <div className="search">
          <Search size={16} />
          <input className="input" placeholder="Cari cerita terkait…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="row-between">
          <h2 className="card-title" style={{ margin: 0 }}>Cerita Populer</h2>
          <span className="link-sm">Lihat semua <ChevronRight size={14} /></span>
        </div>

        {loading ? (
          <p className="empty">Memuat…</p>
        ) : data.length === 0 ? (
          <p className="empty">Tidak ada cerita yang cocok.</p>
        ) : (
          data.map((c) => (
            <button key={c.id} className="card story" style={{ textAlign: 'left' }} onClick={() => navigate(`/pasien/dukungan/forum/${c.id}`)}>
              <span className="avatar person"><UserRound size={18} /></span>
              <div>
                <h3>{c.penulis}</h3>
                <p>{c.isi}</p>
                <StoryMeta c={c} />
              </div>
            </button>
          ))
        )}
      </div>
      <button className="fab-add" aria-label="Posting cerita" onClick={() => navigate('/pasien/dukungan/forum/posting')}>
        <Plus size={20} />
      </button>
    </>
  );
}
