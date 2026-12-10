import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Building2, Bell, Globe, Lock, FileText, CircleHelp, LogOut, ChevronRight, Phone } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Modal from '../../components/Modal.jsx';
import '../../styles/profil.css';
import '../../styles/pengobatan.css';

const MENU = [
  { Icon: User, title: 'Profil Saya', desc: 'Edit data diri dan kontak', to: '/kader/profil/saya' },
  { Icon: Building2, title: 'Wilayah Kerja', desc: 'Faskes yang terhubung', to: '/kader/profil/wilayah' },
  { Icon: Bell, title: 'Pengaturan Notifikasi', desc: 'Atur waktu dan jenis reminder', to: '/kader/profil/notifikasi' },
  { Icon: Globe, title: 'Bahasa', desc: 'Indonesia', to: '/kader/profil/bahasa' },
  { Icon: Lock, title: 'Keamanan Akun', desc: 'Ubah kata sandi', to: '/kader/profil/keamanan' },
  { Icon: FileText, title: 'Kebijakan Privasi', desc: 'Cara kami menjaga data kamu', to: '/kader/profil/privasi' },
  { Icon: CircleHelp, title: 'Bantuan & FAQ', desc: 'Hubungi tim dukungan TB Mate', to: '/kader/profil/bantuan' },
];

export default function ProfilKader() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { data: p } = useApi(() => kader.profil(), []);
  const [confirm, setConfirm] = useState(false);
  if (!p) return <div className="empty">Memuat…</div>;
  const kunjPct = Math.round((p.performa.kunjunganBulanIni / p.performa.targetKunjungan) * 100);

  return (
    <>
      <section className="profile-hero">
        <span className="photo">{p.foto ? <img src={p.foto} alt="" /> : p.nama[0]}</span>
        <div>
          <h1>{p.nama}</h1>
          <div className="id">{p.peran}</div>
          <div className="xs row-gap" style={{ gap: 4, opacity: 0.9 }}><Building2 size={11} /> {p.instansi}</div>
          <div className="xs row-gap" style={{ gap: 4, opacity: 0.9, marginTop: 2 }}><Phone size={11} /> {p.telepon}</div>
        </div>
      </section>

      <div className="content">
        <section className="card">
          <h2 className="card-title">Performa Pendampingan</h2>
          <div className="stats">
            <div className="stat"><b>{p.performa.pasienDampingan}</b><span>Pasien Dampingan</span></div>
            <div className="stat"><b>{p.performa.followUpSelesai}%</b><span>Follow-up Selesai</span></div>
            <div className="stat"><b>{p.performa.bulanAktif}</b><span>Bulan Aktif</span></div>
          </div>
          <div className="row-between xs" style={{ marginTop: 12 }}>
            <span className="muted">Kunjungan bulan ini</span>
            <b className="text-primary">{p.performa.kunjunganBulanIni}/{p.performa.targetKunjungan}</b>
          </div>
          <div className="bar"><div style={{ width: `${kunjPct}%` }} /></div>
        </section>

        <section className="card menu-list">
          {MENU.map(({ Icon, title, desc, to }) => (
            <button key={title} className="menu-item" onClick={() => navigate(to)}>
              <span className="icon-box"><Icon size={16} /></span>
              <div><b>{title}</b><span>{desc}</span></div>
              <ChevronRight className="chev" size={16} />
            </button>
          ))}
        </section>

        <button className="btn btn-red" onClick={() => setConfirm(true)}>Keluar</button>
      </div>

      <Modal
        open={confirm}
        icon={<LogOut size={40} color="var(--red)" strokeWidth={1.6} />}
        title="Keluar dari akun?"
        actions={
          <>
            <button className="btn btn-red" onClick={() => { logout(); navigate('/masuk', { replace: true }); }}>Ya, keluar</button>
            <button className="btn btn-outline" onClick={() => setConfirm(false)}>Batal</button>
          </>
        }
      />
    </>
  );
}
