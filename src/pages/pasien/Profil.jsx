import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Hospital, Bell, Globe, Lock, FileText, ShieldQuestion, ChevronRight, LogOut, EyeOff } from 'lucide-react';
import Modal from '../../components/Modal.jsx';
import { profil } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../styles/profil.css';
import '../../styles/pengobatan.css';

const MENU = [
  { Icon: User, title: 'Profil Saya', desc: 'Edit data diri dan kontak', to: '/pasien/profil/saya' },
  { Icon: Hospital, title: 'Pendamping & Faskes', desc: 'Kelola kader dan fasilitas kesehatan', to: '/pasien/dukungan/pendamping' },
  { Icon: Bell, title: 'Pengaturan Notifikasi', desc: 'Atur waktu dan jenis reminder', to: '/pasien/profil/notifikasi' },
  { Icon: EyeOff, title: 'Mode Privat & Offline', desc: 'Samarkan notifikasi dan simpan data tanpa sinyal', to: '/pasien/profil/mode-privat' },
  { Icon: Globe, title: 'Bahasa', desc: 'Indonesia', to: '/pasien/profil/bahasa' },
  { Icon: Lock, title: 'Keamanan Akun', desc: 'Ubah kata sandi', to: '/pasien/profil/keamanan' },
  { Icon: FileText, title: 'Kebijakan Privasi', desc: 'Cara kami menjaga data kamu', to: '/pasien/profil/privasi' },
  { Icon: ShieldQuestion, title: 'Bantuan & FAQ', desc: 'Hubungi tim dukungan TB Mate', to: '/pasien/profil/bantuan' },
];

export default function Profil() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { data } = useApi(() => profil.get(), []);
  const [confirm, setConfirm] = useState(false);

  const nama = user?.nama || data?.nama || 'Pasien';

  return (
    <>
      <section className="profile-hero">
        <span className="photo">{data?.foto ? <img src={data.foto} alt="" /> : nama[0]}</span>
        <div>
          <h1>{nama}</h1>
          <div className="id">ID Pasien: {data?.id || '-'}</div>
          <div className="tags">
            <span>{data?.fase || 'Fase'}</span>
            <span>Hari ke-{data?.hariKe ?? '-'}</span>
          </div>
        </div>
      </section>

      <div className="content">
        <section className="card">
          <h2 className="card-title">Statistik Kepatuhan</h2>
          {data && (
            <div className="stats">
              <div className="stat"><b>{data.statistik.totalDiminum}</b><small>dosis</small><span>Total Diminum</span></div>
              <div className="stat red"><b>{data.statistik.terlewat}</b><small>dosis</small><span>Terlewat</span></div>
              <div className="stat"><b>{data.statistik.kepatuhan}%</b><small>bulan ini</small><span>Kepatuhan</span></div>
            </div>
          )}
        </section>

        <section className="card menu-list">
          {MENU.map(({ Icon, title, desc, to }) => (
            <button key={title} className="menu-item" onClick={() => navigate(to)}>
              <span className="icon-box"><Icon size={16} /></span>
              <div>
                <b>{title}</b>
                <span>{desc}</span>
              </div>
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
      >
        <p>Kamu perlu masuk lagi untuk melihat jadwal dan progres pengobatanmu.</p>
      </Modal>

    </>
  );
}
