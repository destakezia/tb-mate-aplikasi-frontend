import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CircleCheck, Mail } from 'lucide-react';
import useLupaSandi from '../../services/useLupaSandi.js';
import { PanelKiri } from './NakesMasuk.jsx';
import '../../styles/nakes.css';

const JUDUL = {
  email: ['Lupa Kata Sandi', 'Masukkan email akun institusi. Kami akan mengirim kode verifikasi untuk mengatur ulang kata sandi.'],
  kode: ['Masukkan Kode Verifikasi', 'Kode 6 angka sudah dikirim ke'],
  sandi: ['Buat Kata Sandi Baru', 'Gunakan minimal 8 karakter dan jangan gunakan kata sandi lama.'],
};

/** Atur ulang kata sandi akun dashboard. */
export default function NakesLupaSandi() {
  const navigate = useNavigate();
  const l = useLupaSandi();

  if (l.step === 'selesai') {
    return (
      <div className="nk-login">
        <PanelKiri />
        <section className="nk-login-form">
          <div className="nk-card center">
            <CircleCheck size={44} color="var(--primary)" style={{ alignSelf: 'center' }} />
            <h2>Kata Sandi Diperbarui</h2>
            <p className="nk-muted">Silakan masuk kembali memakai kata sandi baru.</p>
            <button className="nk-btn primary block" onClick={() => navigate('/nakes/masuk', { replace: true })}>Kembali ke halaman masuk</button>
          </div>
        </section>
      </div>
    );
  }

  const [judul, sub] = JUDUL[l.step];
  const submit = { email: l.kirimEmail, kode: l.cekKode, sandi: l.simpanSandi }[l.step];

  return (
    <div className="nk-login">
      <PanelKiri />
      <section className="nk-login-form">
        <form className="nk-card" onSubmit={submit} noValidate>
          <Link className="nk-link nk-row left" to="/nakes/masuk"><ArrowLeft size={14} /> Kembali</Link>
          <h2>{judul}</h2>
          <p className="nk-muted">{sub} {l.step === 'kode' && <b>{l.email}</b>}</p>

          {l.step === 'email' && (
            <>
              <label className="nk-label" htmlFor="lsemail">Email</label>
              <div className="nk-input"><Mail size={15} /><input id="lsemail" type="email" placeholder="Masukkan email institusi" value={l.email} onChange={(e) => l.setEmail(e.target.value)} /></div>
            </>
          )}
          {l.step === 'kode' && (
            <>
              <label className="nk-label" htmlFor="lskode">Kode Verifikasi</label>
              <div className="nk-input"><input id="lskode" inputMode="numeric" maxLength={6} placeholder="000000" value={l.kode} onChange={(e) => l.setKode(e.target.value.replace(/\D/g, ''))} style={{ letterSpacing: 6 }} /></div>
              <p className="nk-muted">Tidak menerima kode? <button type="button" className="nk-link" onClick={l.kirimUlang}>Kirim ulang</button></p>
            </>
          )}
          {l.step === 'sandi' && (
            <>
              <label className="nk-label" htmlFor="lsbaru">Kata Sandi Baru</label>
              <div className="nk-input"><input id="lsbaru" type="password" value={l.sandi.baru} onChange={(e) => l.setSandi({ ...l.sandi, baru: e.target.value })} placeholder="Minimal 8 karakter" /></div>
              <label className="nk-label" htmlFor="lsulang">Konfirmasi Kata Sandi</label>
              <div className="nk-input"><input id="lsulang" type="password" value={l.sandi.ulang} onChange={(e) => l.setSandi({ ...l.sandi, ulang: e.target.value })} placeholder="Ulangi kata sandi baru" /></div>
            </>
          )}
          {l.err && <p className="error-text">{l.err}</p>}
          <button className="nk-btn primary block" disabled={l.loading}>
            {l.loading ? 'Memproses…' : { email: 'Kirim Kode', kode: 'Verifikasi', sandi: 'Simpan Kata Sandi' }[l.step]}
          </button>
        </form>
      </section>
    </div>
  );
}
