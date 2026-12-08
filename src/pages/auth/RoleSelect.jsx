import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { homePath } from '../../utils/roles.js';
import '../../styles/auth.css';

/** Ilustrasi orang (pasien memakai badge plus, kader memakai lanyard) */
function Figure({ kind }) {
  return (
    <svg viewBox="0 0 56 64" fill="currentColor" aria-hidden="true">
      <circle cx="28" cy="16" r="11" />
      <path d="M4 64c0-14 10.7-24 24-24s24 10 24 24H4Z" />
      {kind === 'pasien' ? (
        <g fill="#fff">
          <circle cx="28" cy="52" r="7" />
          <path d="M27 48h2v3h3v2h-3v3h-2v-3h-3v-2h3z" fill="currentColor" />
        </g>
      ) : (
        <g fill="#fff">
          <path d="M22 40l6 12 6-12h-2.5L28 47l-3.5-7z" />
          <rect x="25" y="52" width="6" height="8" rx="1" />
        </g>
      )}
    </svg>
  );
}

const ROLES = [
  { id: 'pasien', label: 'Pasien TB' },
  { id: 'kader', label: 'Kader/PMO' },
];

export default function RoleSelect() {
  const navigate = useNavigate();
  const { chooseRole } = useAuth();
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    await chooseRole(role);
    navigate(homePath(role), { replace: true });
  };

  return (
    <div className="auth">
      <h1>Selamat Datang</h1>
      <p className="lead">Mari tentukan peran kamu terlebih dahulu. Peran yang kamu pilih akan menentukan fitur apa yang akan kamu lihat di aplikasi ini</p>

      <div className="roles" role="radiogroup" aria-label="Pilih peran">
        {ROLES.map((r, i) => (
          <button
            key={r.id}
            role="radio"
            aria-checked={role === r.id}
            className={`role-card ${role === r.id ? 'active' : ''}`}
            onClick={() => setRole(r.id)}
            style={{ flexDirection: i === 0 ? 'row-reverse' : 'row' }}
          >
            <span>{r.label}</span>
            <span className="figure"><Figure kind={r.id} /></span>
          </button>
        ))}
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 32 }}>
        <button className="btn btn-primary" disabled={!role || loading} onClick={submit}>
          Gabung sekarang
        </button>
      </div>
    </div>
  );
}
