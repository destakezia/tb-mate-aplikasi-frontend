import { useParams } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import StoryMeta from '../../components/StoryMeta.jsx';
import { dukungan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/dukungan.css';

export default function CeritaDetail() {
  const { id } = useParams();
  const { data: c, loading } = useApi(() => dukungan.ceritaDetail(id), [id]);

  return (
    <>
      <TopBar title="Cerita Pejuang TB" back />
      <div className="content">
        {loading ? (
          <p className="empty">Memuat…</p>
        ) : !c ? (
          <p className="empty">Cerita tidak ditemukan.</p>
        ) : (
          <div className="card">
            <div className="story">
              <span className="avatar person"><UserRound size={18} /></span>
              <div>
                <h3>{c.penulis}</h3>
                <p>{c.isi}</p>
                {c.lanjutan && <p style={{ marginTop: 10 }}>{c.lanjutan}</p>}
                <StoryMeta c={c} />
              </div>
            </div>

            {c.balasan.length > 0 && (
              <div style={{ marginTop: 14, borderTop: '1px solid var(--border)' }}>
                {c.balasan.map((b) => (
                  <div className="story reply" key={b.penulis}>
                    <span className="avatar person" style={{ width: 30, height: 30 }}><UserRound size={15} /></span>
                    <div>
                      <h3 style={{ marginTop: 2 }}>{b.penulis}</h3>
                      <p>{b.isi}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
