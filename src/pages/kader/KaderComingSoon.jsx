import { useNavigate } from 'react-router-dom';
import { Construction } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

/** Placeholder: fitur Kader/PMO dikerjakan di tahap berikutnya. */
export default function KaderComingSoon() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="auth" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 12 }}>
      <div className="icon-box" style={{ width: 64, height: 64, borderRadius: 20 }}>
        <Construction size={32} />
      </div>
      <h1>Fitur Kader segera hadir</h1>
      <p className="lead">Halaman untuk Kader/PMO sedang dikembangkan. Sementara ini, silakan masuk sebagai Pasien TB.</p>
      <button
        className="btn btn-outline"
        onClick={() => {
          logout();
          navigate('/masuk', { replace: true });
        }}
      >
        Kembali ke halaman masuk
      </button>
    </div>
  );
}
