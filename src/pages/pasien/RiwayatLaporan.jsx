import TopBar from '../../components/TopBar.jsx';
import LaporanCard from '../../components/LaporanCard.jsx';
import { kesehatan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/kesehatan.css';

export default function RiwayatLaporan() {
  const { data, loading } = useApi(() => kesehatan.laporan(), []);

  return (
    <>
      <TopBar title="Riwayat Laporan" back />
      <div className="content">
        {loading ? (
          <p className="empty">Memuat…</p>
        ) : data.length === 0 ? (
          <p className="empty">Belum ada laporan.</p>
        ) : (
          data.map((l) => (
            <div className="card" key={l.id} style={{ padding: 4 }}>
              <LaporanCard data={l} />
            </div>
          ))
        )}
      </div>
    </>
  );
}
