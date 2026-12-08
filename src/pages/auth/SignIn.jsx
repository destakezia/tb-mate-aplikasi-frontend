import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import PasswordInput from '../../components/PasswordInput.jsx';
import GoogleIcon from '../../components/GoogleIcon.jsx';
import { homePath, ROLE_LABEL } from '../../utils/roles.js';
import { USE_MOCK } from '../../services/api.js';
import '../../styles/auth.css';

const DEMO = [
  { email: 'alyaputri@gmail.com', role: 'pasien' },
  { email: 'rararahayu@gmail.com', role: 'kader' },
  { email: 'ratnaindah@gmail.com', role: 'nakes' },
];

export default function SignIn() {
  const navigate = useNavigate();
  const { login, loginGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const goNext = (u) => navigate(homePath(u.role), { replace: true });

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) return setError('Email dan kata sandi wajib diisi.');
    setError('');
    setLoading(true);
    try {
      goNext(await login({ email, password }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <h1>Masuk</h1>
      <p className="lead">Masuk ke akun dan mulai langkah pengobatan TB yang lebih terarah, baik sebagai pasien maupun pendamping</p>

      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="email">Email<span className="req">*</span></label>
          <input id="email" className="input" type="email" placeholder="Masukkan email anda" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="password">Kata Sandi<span className="req">*</span></label>
          <PasswordInput id="password" placeholder="Masukkan kata sandi anda" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="button" className="forgot">Lupa sandi?</button>
        {error && <p className="error-text">{error}</p>}

        <button className="btn btn-primary" disabled={loading} style={{ marginTop: 16 }}>
          {loading ? 'Memproses…' : 'Masuk'}
        </button>
        <div className="divider">Atau</div>
        <button type="button" className="btn btn-outline google" onClick={async () => goNext(await loginGoogle())}>
          <GoogleIcon /> Masuk dengan Google
        </button>
      </form>

      <p className="switch">Belum punya akun? <Link to="/daftar">Daftar</Link></p>
      <p className="switch" style={{ marginTop: 6, paddingTop: 0 }}>Petugas faskes? <Link to="/nakes/masuk">Masuk ke dashboard</Link></p>

      {USE_MOCK && (
        <div className="demo-box">
          <p>Akun demo (sandi <b>tbmate123</b>). Peran ditentukan dari email:</p>
          {DEMO.map((d) => (
            <button key={d.email} type="button" onClick={() => { setEmail(d.email); setPassword('tbmate123'); setError(''); }}>
              <span className={`dot dot-${d.role}`} />
              <span className="em">{d.email}</span>
              <span className="rl">{ROLE_LABEL[d.role]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
