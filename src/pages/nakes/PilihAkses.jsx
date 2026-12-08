import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ChevronRight, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../styles/nakes.css';

const AKSES = ['Dashboard Utama', 'Manajemen Pasien', 'Intervensi & Prioritas', 'Manajemen Kader', 'Pelaporan'];

/** "Pilih Akses Anda": konfirmasi peran & faskes sebelum masuk dashboard (sesuai Figma). */
export default function PilihAkses() {
  const navigate = useNavigate();
  const { user } = useAuth();
  return (
    <div className="nk-verify">
      <form className="nk-verify-box" onSubmit={(e) => { e.preventDefault(); navigate('/nakes/dashboard', { replace: true }); }}>
        <div className="nk-brand center"><img src="/logo.svg" alt="" /><div><b>TBMate</b></div></div>
        <span className="nk-hello">Selamat datang, {user?.nama}</span>
        <h1>Pilih Akses Anda</h1>
        <p className="nk-muted">Pilih peran yang sesuai dengan tugas Anda di fasilitas kesehatan.</p>

        <label className="nk-role active">
          <span className="nk-stat-ic"><ShieldCheck size={18} /></span>
          <div style={{ flex: 1 }}>
            <div className="nk-row left"><b>{user?.jabatan || 'Petugas Monitoring TB'}</b><span className="nb nb-green">Peran Anda</span></div>
            <p className="nk-muted">Memantau kondisi pasien, kepatuhan pengobatan, tindak lanjut, dan intervensi.</p>
            <div className="nk-tags">{AKSES.map((a) => <span key={a}>{a}</span>)}</div>
          </div>
          <input type="radio" name="akses" defaultChecked aria-label="Pilih peran ini" />
        </label>

        <div className="nk-role">
          <span className="nk-logo-sm">RS</span>
          <div style={{ flex: 1 }}><small className="nk-muted">Fasilitas Kesehatan</small><b style={{ display: 'block' }}>{user?.faskesLengkap || 'RS Universitas Airlangga'}</b></div>
          <span className="nk-connected"><i /> Terhubung</span>
        </div>

        <button className="nk-btn primary block">Masuk ke Dashboard <ChevronRight size={15} /></button>
        <p className="nk-muted center nk-row" style={{ justifyContent: 'center' }}><Lock size={12} /> Data pasien dilindungi sesuai regulasi privasi kesehatan Indonesia</p>
      </form>
    </div>
  );
}
