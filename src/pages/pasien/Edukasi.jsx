import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pill, Activity, Salad } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import { dukungan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/dukungan.css';

const KATEGORI = ['Semua', 'Pengobatan', 'Efek Samping', 'Gaya Hidup'];
const ICON = { Pengobatan: Pill, 'Efek Samping': Activity, 'Gaya Hidup': Salad };

/** Sampul artikel: foto dari backend (`gambar`) bila ada, selain itu warna datar. */
export const coverStyle = (warna, gambar) => (gambar
  ? { background: `center / cover no-repeat url(${gambar})` }
  : { background: warna[0] });

export default function Edukasi() {
  const navigate = useNavigate();
  const [kat, setKat] = useState('Semua');
  const { data, loading } = useApi(() => dukungan.artikel(kat), [kat]);

  return (
    <>
      <TopBar title="Pusat Edukasi TB" back />
      <div className="content">
        <div className="tabs" role="tablist">
          {KATEGORI.map((k) => (
            <button key={k} role="tab" aria-selected={kat === k} className={kat === k ? 'active' : ''} onClick={() => setKat(k)}>
              {k}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="empty">Memuat…</p>
        ) : (
          data.map((a) => {
            const Icon = ICON[a.kategori] || Pill;
            return (
              <article className="article-card" key={a.id}>
                <div className="cover" style={coverStyle(a.warna, a.gambar)}>
                  <span className="tag">{a.kategori}</span>
                  <Icon size={48} strokeWidth={1.4} />
                </div>
                <div className="body">
                  <div className="meta"><span>Oleh {a.penulis}</span><span>{a.tanggal}</span></div>
                  <h3>{a.judul}</h3>
                  <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => navigate(`/pasien/dukungan/edukasi/${a.id}`)}>
                    Baca lebih lanjut
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </>
  );
}
