import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Users, Activity, UserCog, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { USE_MOCK } from '../../services/api.js';
import '../../styles/nakes.css';

/** Login akun institusi (tenaga kesehatan). Hanya akun ber-role `nakes` yang bisa masuk. */
export default function NakesMasuk() {
  const navigate = useNavigate();
  const { loginInstitusi } = useAuth();
  const [f, setF] = useState({ email: '', password: '', ingat: true });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!f.email || !f.password) return setErr('Email dan kata sandi wajib diisi.');
    setErr('');
    setLoading(true);
    try {
      await loginInstitusi(f);
      navigate('/nakes/pilih-akses', { replace: true });
    } catch (er) {
      setErr(er.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nk-login">
      <section className="nk-login-art">
        <div className="nk-brand light">
          <img src="/logo.svg" alt="" />
          <div><b>TBMate</b><small>TB Care Platform</small></div>
        </div>
        <div className="nk-art-body">
          <span className="nk-pill">Dashboard Faskes</span>
          <h1>Pemantauan Terpadu Pasien TB</h1>
          <p>Pantau kepatuhan minum obat, keluhan pasien, dan kinerja kader secara real-time dalam satu dashboard.</p>
          <div className="nk-art-stats">
            <div><Users size={16} /><b>1.092</b><span>Pasien Aktif</span></div>
            <div><Activity size={16} /><b>88.4%</b><span>Kepatuhan</span></div>
            <div><UserCog size={16} /><b>48</b><span>Kader Aktif</span></div>
          </div>
        </div>
        <div className="nk-partner"><Building2 size={14} /> Bermitra dengan RS Universitas Airlangga</div>
        <svg className="nk-art-orn" viewBox="0 0 400 400" aria-hidden="true">
          <circle cx="340" cy="60" r="120" fill="rgba(255,255,255,.06)" />
          <circle cx="360" cy="360" r="80" fill="rgba(243,211,74,.12)" />
          <circle cx="40" cy="300" r="50" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2" />
        </svg>
      </section>

      <section className="nk-login-form">
        <form className="nk-card" onSubmit={submit} noValidate>
          <h2>Masuk ke Akun Institusi</h2>
          <p className="nk-muted">Gunakan akun yang diberikan oleh administrator faskes.</p>
          <label className="nk-label" htmlFor="nkemail">EMAIL / ID PENGGUNA</label>
          <div className="nk-input"><Mail size={15} /><input id="nkemail" type="email" placeholder="nama@faskes.go.id" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
          <label className="nk-label" htmlFor="nkpass">KATA SANDI</label>
          <div className="nk-input">
            <Lock size={15} />
            <input id="nkpass" type={show ? 'text' : 'password'} placeholder="Masukkan kata sandi" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            <button type="button" aria-label={show ? 'Sembunyikan sandi' : 'Tampilkan sandi'} onClick={() => setShow(!show)}>{show ? <EyeOff size={15} /> : <Eye size={15} />}</button>
          </div>
          <div className="nk-row">
            <label className="nk-check"><input type="checkbox" checked={f.ingat} onChange={(e) => setF({ ...f, ingat: e.target.checked })} /> Ingat saya</label>
            <button type="button" className="nk-link">Lupa kata sandi?</button>
          </div>
          {err && <p className="error-text">{err}</p>}
          <button className="nk-btn primary block" disabled={loading}>{loading ? 'Memproses…' : 'Masuk'}</button>
          <p className="nk-muted center">Belum memiliki akses? <b>Hubungi administrator institusi</b></p>
          {USE_MOCK && (
            <button type="button" className="nk-demo" onClick={() => setF({ ...f, email: 'ratnaindah@gmail.com', password: 'tbmate123' })}>
              Isi akun demo: <b>ratnaindah@gmail.com</b> / tbmate123
            </button>
          )}
          <p className="nk-muted center"><Link to="/masuk" className="nk-link">← Masuk aplikasi pasien / kader</Link></p>
        </form>
      </section>
    </div>
  );
}
