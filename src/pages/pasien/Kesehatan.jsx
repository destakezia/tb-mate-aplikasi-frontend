import { useNavigate } from 'react-router-dom';
import { ClipboardPlus, History, ChevronRight, Hospital, Phone } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import LaporanCard from '../../components/LaporanCard.jsx';
import { kesehatan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/kesehatan.css';

export default function Kesehatan() {
  const navigate = useNavigate();
  const laporan = useApi(() => kesehatan.laporan(), []);
  const faskes = useApi(() => kesehatan.faskes(), []);

  return (
    <>
      <TopBar title="Kesehatan" />
      <div className="content">
        <section className="card">
          <h2 className="card-title">Lapor Kondisi Hari Ini</h2>
          <p className="card-sub" style={{ marginBottom: 12 }}>
            Bagaimana keadaan tubuhmu? Laporkan jika ada keluhan baru agar sistem dan kader dapat memberikan arahan medis. Pilih jenis laporan di bawah
          </p>
          <div className="stack">
            <button className="btn btn-primary" onClick={() => navigate('/pasien/kesehatan/lapor')}>
              <ClipboardPlus size={16} /> Laporkan keluhan TB
            </button>
            <button className="btn btn-outline" onClick={() => navigate('/pasien/kesehatan/riwayat')}>
              <History size={16} /> Lihat riwayat laporan
            </button>
          </div>
        </section>

        <section className="card">
          <div className="row-between" style={{ marginBottom: 10 }}>
            <h2 className="card-title" style={{ margin: 0 }}>Laporan Terbaru</h2>
            <button className="link-sm" onClick={() => navigate('/pasien/kesehatan/riwayat')}>
              Lihat semua <ChevronRight size={14} />
            </button>
          </div>
          {laporan.loading ? (
            <p className="empty">Memuat…</p>
          ) : laporan.data.length === 0 ? (
            <p className="empty">Belum ada laporan.</p>
          ) : (
            laporan.data.slice(0, 2).map((l) => <LaporanCard key={l.id} data={l} />)
          )}
        </section>

        <section className="card">
          <h2 className="card-title">Kontak Fasilitas Kesehatan</h2>
          {faskes.data && (
            <>
              <div className="faskes">
                <span className="icon-box"><Hospital size={18} /></span>
                <div>
                  <b>{faskes.data.nama}</b>
                  <span>{faskes.data.telepon}</span>
                </div>
              </div>
              <a className="btn btn-primary" href={`tel:${faskes.data.telepon.replace(/[^\d+]/g, '')}`}>
                <Phone size={16} /> Hubungi
              </a>
            </>
          )}
        </section>
      </div>
    </>
  );
}
