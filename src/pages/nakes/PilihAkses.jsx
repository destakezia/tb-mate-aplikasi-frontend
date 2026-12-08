import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../styles/nakes.css';

const AKSES = ['Dashboard Utama', 'Manajemen Pasien', 'Intervensi & Prioritas', 'Manajemen Kader', 'Pelaporan'];

/** "Login verifikasi Faskes": konfirmasi peran & faskes sebelum masuk dashboard. */
export default function PilihAkses() {
  const navigate = useNavigate();
  const { user } = useAuth();
  return (
    <div className="nk-login nk-verify">
      <form className="nk-card wide" onSubmit={(e) => { e.preventDefault(); navigate('/nakes/dashboard', { replace: true }); }}>
        <div className="nk-brand"><img src="/logo.svg" alt="" /><div><b>TBMate</b><small>TB Care Platform</small></div></div>
        <h2>Selamat datang, {user?.nama}</h2>
        <p className="nk-muted">Pilih Akses Anda untuk melanjutkan.</p>
        <div className="nk-role active">
          <span className="nk-stat-ic"><ShieldCheck size={18} /></span>
          <div style={{ flex: 1 }}>
            <div className="nk-row"><b>{user?.jabatan || 'Petugas Monitoring TB'}</b><span className="nb nb-green"><i />Peran Anda</span></div>
            <div className="nk-tags">{AKSES.map((a) => <span key={a}>{a}</span>)}</div>
          </div>
          <CheckCircle2 size={18} color="var(--primary)" />
        </div>
        <div className="nk-role">
          <span className="nk-stat-ic"><Building2 size={18} /></span>
          <div style={{ flex: 1 }}><small className="nk-muted">Faskes</small><b style={{ display: 'block' }}>{user?.faskesLengkap || 'RS Universitas Airlangga'}</b></div>
          <span className="nb nb-green"><i />Terhubung</span>
        </div>
        <button className="nk-btn primary block">Masuk ke Dashboard <ArrowRight size={15} /></button>
      </form>
    </div>
  );
}
