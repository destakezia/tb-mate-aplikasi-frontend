import { Pill, CalendarCheck } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import { beranda } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/beranda.css';

export default function Notifikasi() {
  const { data, loading } = useApi(() => beranda.notifikasi(), []);

  return (
    <div className="screen screen-white">
      <TopBar title="Notifikasi" back />
      {loading ? (
        <p className="empty">Memuat…</p>
      ) : data.length === 0 ? (
        <p className="empty">Belum ada notifikasi.</p>
      ) : (
        <div style={{ paddingBottom: 'calc(var(--nav-h) + 16px)' }}>
          {data.map((n) => (
            <article className="notif" key={n.id}>
              <span className="ic">{n.tipe === 'kontrol' ? <CalendarCheck size={14} /> : <Pill size={14} />}</span>
              <div>
                <h3>{n.judul}</h3>
                <p>{n.isi}</p>
                <time>{n.tanggal} | {n.jam}</time>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
