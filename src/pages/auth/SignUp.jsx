import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import PasswordInput from '../../components/PasswordInput.jsx';
import GoogleIcon from '../../components/GoogleIcon.jsx';
import '../../styles/auth.css';

export default function SignUp() {
  const navigate = useNavigate();
  const { register, loginGoogle } = useAuth();
  const [form, setForm] = useState({ nama: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.nama || !form.email || !form.password) return setError('Semua kolom wajib diisi.');
    if (form.password.length < 6) return setError('Kata sandi minimal 6 karakter.');
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/pilih-peran', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <h1>Daftar Akun</h1>
      <p className="lead">Buat akun dan mulai langkah pengobatan TB yang lebih terarah, baik sebagai pasien maupun pendamping</p>

      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="nama">Nama<span className="req">*</span></label>
          <input id="nama" className="input" placeholder="Masukkan nama anda" value={form.nama} onChange={set('nama')} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="email">Email<span className="req">*</span></label>
          <input id="email" className="input" type="email" placeholder="Masukkan email anda" value={form.email} onChange={set('email')} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="password">Kata Sandi<span className="req">*</span></label>
          <PasswordInput id="password" placeholder="Masukkan kata sandi anda" value={form.password} onChange={set('password')} />
        </div>
        {error && <p className="error-text">{error}</p>}

        <button className="btn btn-primary" disabled={loading} style={{ marginTop: 16 }}>
          {loading ? 'Memproses…' : 'Daftar akun'}
        </button>
        <div className="divider">Atau</div>
        <button
          type="button"
          className="btn btn-outline google"
          onClick={async () => {
            await loginGoogle();
            navigate('/pilih-peran', { replace: true });
          }}
        >
          <GoogleIcon /> Daftar dengan Google
        </button>
      </form>

      <p className="switch">Sudah punya akun? <Link to="/masuk">Masuk</Link></p>
    </div>
  );
}
