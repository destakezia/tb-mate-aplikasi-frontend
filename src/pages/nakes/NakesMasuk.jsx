import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ChevronRight, Building2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import IlustrasiFaskes from '../../components/nakes/IlustrasiFaskes.jsx';
import '../../styles/nakes.css';

/** Panel kiri halaman masuk & lupa sandi dashboard (sesuai Figma "Login"). */
export function PanelKiri() {
  return (
    <section className="nk-login-art">
      <div className="nk-brand light center">
        <img src="/logo.svg" alt="" />
        <div><b>TBMate</b><small>TB Care Platform</small></div>
      </div>
      <div className="nk-art-body">
        <IlustrasiFaskes />
        <h1>Pemantauan Terpadu Pasien TB</h1>
        <p>Platform terintegrasi untuk monitoring kepatuhan pengobatan, koordinasi kader, dan pelaporan program TB nasional.</p>
        <div className="nk-art-stats">
          <div><b>1.092</b><span>Pasien Aktif</span></div>
          <div><b>88.4%</b><span>Kepatuhan</span></div>
          <div><b>48</b><span>Kader Aktif</span></div>
        </div>
      </div>
      <div className="nk-partner"><Building2 size={14} /> Bermitra dengan RS Universitas Airlangga</div>
    </section>
  );
}

/** Login akun institusi (tenaga kesehatan). Hanya akun ber-role `nakes` yang bisa masuk. */
export default function NakesMasuk() {
  const navigate = useNavigate();
  const { loginInstitusi } = useAuth();
  const [f, setF] = useState({ email: '', password: '', ingat: false });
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
      <PanelKiri />
      <section className="nk-login-form">
        <form className="nk-card" onSubmit={submit} noValidate>
          <div className="nk-card-brand">
            <img src="/logo.svg" alt="" />
            <div><b>Dashboard Monitoring TB</b><small>TBMate</small></div>
          </div>
          <h2>Masuk ke Akun Institusi</h2>
          <p className="nk-muted">Kelola pemantauan dan tindak lanjut pasien TB secara terintegrasi.</p>
          <label className="nk-label" htmlFor="nkemail">Email / ID Pengguna</label>
          <div className="nk-input"><input id="nkemail" type="email" placeholder="Masukkan email atau ID pengguna" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="username" /></div>
          <label className="nk-label" htmlFor="nkpass">Kata Sandi</label>
          <div className="nk-input">
            <input id="nkpass" type={show ? 'text' : 'password'} placeholder="Masukkan kata sandi" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" />
            <button type="button" aria-label={show ? 'Sembunyikan sandi' : 'Tampilkan sandi'} onClick={() => setShow(!show)}>{show ? <EyeOff size={15} /> : <Eye size={15} />}</button>
          </div>
          <div className="nk-row">
            <label className="nk-check"><input type="checkbox" checked={f.ingat} onChange={(e) => setF({ ...f, ingat: e.target.checked })} /> Ingat saya</label>
            <Link className="nk-link" to="/nakes/lupa-sandi">Lupa kata sandi?</Link>
          </div>
          {err && <p className="error-text">{err}</p>}
          <button className="nk-btn primary block" disabled={loading}>{loading ? 'Memproses…' : <>Masuk <ChevronRight size={15} /></>}</button>
          <p className="nk-muted center">Belum memiliki akses? <a className="nk-link" href="mailto:admin@rsua.ac.id?subject=Permintaan%20akses%20TBMate">Hubungi administrator institusi</a></p>
          <div className="nk-note"><ShieldCheck size={14} /> Data pasien dilindungi dan hanya dapat diakses sesuai hak akses pengguna.</div>
        </form>
        <p className="nk-foot">Privasi & Keamanan</p>
      </section>
    </div>
  );
}
