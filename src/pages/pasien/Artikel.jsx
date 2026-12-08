import { useParams, useNavigate } from 'react-router-dom';
import { CalendarDays, LayoutGrid } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import { dukungan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { coverStyle } from './Edukasi.jsx';
import '../../styles/dukungan.css';

export default function Artikel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: a, loading } = useApi(() => dukungan.artikelDetail(id), [id]);
  const { data: semua } = useApi(() => dukungan.artikel('Semua'), []);

  return (
    <>
      <TopBar title="Artikel TB" back />
      <div className="content">
        {loading ? (
          <p className="empty">Memuat…</p>
        ) : !a ? (
          <p className="empty">Artikel tidak ditemukan.</p>
        ) : (
          <>
            <div className="article-hero" style={coverStyle(a.warna, a.gambar)}>
              <h1>{a.judul}</h1>
            </div>

            <div className="card">
              <div className="author">
                <span className="avatar">{a.penulis[0]}</span>
                {a.penulis}
              </div>
              <div className="meta-line"><CalendarDays size={14} /> {a.tanggal}</div>
              <div className="meta-line"><LayoutGrid size={14} /> {a.kategori}</div>
            </div>

            <article className="card article-body">
              <p className="quote">“{a.kutipan}”</p>
              {a.bagian.map((b, i) => (
                <section key={b.judul}>
                  <h2>{i + 1}. {b.judul}</h2>
                  <p>{b.isi}</p>
                </section>
              ))}
            </article>

            {semua && (
              <section>
                <h2 className="card-title">Artikel Terkait</h2>
                <div className="stack">
                  {semua.filter((x) => x.id !== a.id).map((x) => (
                    <button key={x.id} className="menu-card" onClick={() => navigate(`/pasien/dukungan/edukasi/${x.id}`)}>
                      <span className="icon-box" style={coverStyle(x.warna, x.gambar)} />
                      <div>
                        <span>{x.kategori}</span>
                        <b style={{ fontSize: 13 }}>{x.judul}</b>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
