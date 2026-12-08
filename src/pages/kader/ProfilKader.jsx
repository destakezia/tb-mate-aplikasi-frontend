import { useNavigate } from 'react-router-dom';
import { User, MapPinned, Bell, Languages, ShieldCheck, FileText, CircleHelp, LogOut, ChevronRight, Phone, Building2 } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Ornament from '../../components/Ornament.jsx';
import { inisial } from '../../utils/tanggal.js';
import '../../styles/profil.css';

const MENU = [
  { Icon: User, label: 'Profil Saya' },
  { Icon: MapPinned, label: 'Wilayah Kerja', sub: 'Faskes yang terhubung' },
  { Icon: Bell, label: 'Pengaturan Notifikasi' },
  { Icon: Languages, label: 'Bahasa', sub: 'Indonesia' },
  { Icon: ShieldCheck, label: 'Keamanan Akun' },
  { Icon: FileText, label: 'Kebijakan Privasi' },
  { Icon: CircleHelp, label: 'Bantuan & FAQ' },
];

export default function ProfilKader() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { data: p } = useApi(() => kader.profil(), []);
  if (!p) return <div className="empty">Memuat…</div>;
  const kunjPct = Math.round((p.performa.kunjunganBulanIni / p.performa.targetKunjungan) * 100);

  return (
    <>
      <section className="home-hero kader-hero profil-kader-hero">
        <Ornament />
        <div className="row-gap" style={{ position: 'relative' }}>
          <span className="avatar avatar-lg">{inisial(p.nama)}</span>
          <div>
            <h1 style={{ margin: 0 }}>{p.nama}</h1>
            <span className="hero-tag">{p.peran}</span>
            <div className="xs row-gap" style={{ marginTop: 6, opacity: 0.9 }}><Building2 size={12} /> {p.instansi}</div>
            <div className="xs row-gap" style={{ opacity: 0.9 }}><Phone size={12} /> {p.telepon}</div>
          </div>
        </div>
      </section>
      <div className="content home-body">
        <div className="card">
          <h2 className="card-title">Performa Pendampingan</h2>
          <div className="stats3 flat">
            <div><b>{p.performa.pasienDampingan}</b><span>Pasien Dampingan</span></div>
            <div><b>{p.performa.followUpSelesai}%</b><span>Follow-up Selesai</span></div>
            <div><b>{p.performa.kunjunganBulanIni}</b><span>Kunjungan Bulan Ini</span></div>
          </div>
          <div className="row-between xs" style={{ marginTop: 12 }}>
            <span className="muted">Target kunjungan bulan ini</span>
            <b className="text-primary">{p.performa.kunjunganBulanIni}/{p.performa.targetKunjungan}</b>
          </div>
          <div className="bar"><div style={{ width: `${kunjPct}%` }} /></div>
        </div>
        <div className="card" style={{ padding: 6 }}>
          {MENU.map(({ Icon, label, sub }) => (
            <button key={label} className="menu-item">
              <span className="icon-box"><Icon size={16} /></span>
              <span style={{ flex: 1, textAlign: 'left' }}>{label}{sub && <small className="xs muted" style={{ display: 'block' }}>{sub}</small>}</span>
              <ChevronRight size={16} className="muted" />
            </button>
          ))}
        </div>
        <button className="btn btn-outline btn-outline-red" onClick={() => { logout(); navigate('/masuk', { replace: true }); }}>
          <LogOut size={16} /> Keluar
        </button>
      </div>
    </>
  );
}
