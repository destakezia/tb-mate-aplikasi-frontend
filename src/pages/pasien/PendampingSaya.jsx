import TopBar from '../../components/TopBar.jsx';
import { dukungan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/dukungan.css';

export default function PendampingSaya() {
  const { data: p, loading } = useApi(() => dukungan.pendamping(), []);

  return (
    <>
      <TopBar title="Pendamping Saya" back />
      <div className="content">
        {loading ? (
          <p className="empty">Memuat…</p>
        ) : (
          <>
            <section className="card">
              <div className="companion">
                <span className="photo">{p.foto ? <img src={p.foto} alt="" /> : p.nama.replace('Bu ', '')[0]}</span>
                <div>
                  <b>{p.nama}</b>
                  <div className="role">{p.peran}</div>
                  <div className="org">{p.instansi}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <a className="btn btn-outline" href={`https://wa.me/${p.whatsapp}`} target="_blank" rel="noreferrer">Chat WA</a>
                <a className="btn btn-primary" href={`tel:${p.telepon}`}>Telepon</a>
              </div>
            </section>

            <section className="card">
              <h2 className="card-title">Catatan Pendamping</h2>
              <div className="note-box">
                “{p.catatan.isi}”
                <small>— {p.catatan.oleh}, {p.catatan.tanggal}</small>
              </div>
            </section>

            <section className="card">
              <h2 className="card-title">Riwayat Kunjungan</h2>
              {p.riwayatKunjungan.map((v) => (
                <div className="visit" key={v.tanggal}>
                  <b>{v.tanggal}</b>
                  <p>{v.catatan}</p>
                </div>
              ))}
            </section>
          </>
        )}
      </div>
    </>
  );
}
