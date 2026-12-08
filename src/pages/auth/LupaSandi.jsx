import { useNavigate } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import useLupaSandi from '../../services/useLupaSandi.js';
import PasswordInput from '../../components/PasswordInput.jsx';
import TopBar from '../../components/TopBar.jsx';
import '../../styles/auth.css';

/** Lupa sandi versi aplikasi (pasien & kader): email -> kode -> sandi baru. */
export default function LupaSandi() {
  const navigate = useNavigate();
  const l = useLupaSandi();
  const kembali = () => (l.step === 'kode' ? l.setStep('email') : l.step === 'sandi' ? l.setStep('kode') : navigate('/masuk'));

  if (l.step === 'selesai') {
    return (
      <div className="auth center-col">
        <CircleCheck size={64} color="var(--primary)" strokeWidth={1.6} />
        <h1>Kata Sandi Diperbarui</h1>
        <p className="lead">Kata sandi kamu berhasil diganti. Silakan masuk kembali dengan kata sandi baru.</p>
        <button className="btn btn-primary" onClick={() => navigate('/masuk', { replace: true })}>Kembali ke halaman masuk</button>
      </div>
    );
  }

  return (
    <>
      <TopBar title="" back onBack={kembali} />
      <div className="auth" style={{ paddingTop: 8 }}>
        {l.step === 'email' && (
          <form onSubmit={l.kirimEmail} noValidate>
            <div>
              <h1>Lupa Kata Sandi</h1>
              <p className="lead">Masukkan email yang terdaftar. Kami akan mengirimkan kode verifikasi untuk mengatur ulang kata sandi kamu.</p>
            </div>
            <div className="field">
              <label htmlFor="ls-email">Email<span className="req">*</span></label>
              <input id="ls-email" className="input" type="email" placeholder="Masukkan email anda" value={l.email} onChange={(e) => l.setEmail(e.target.value)} />
            </div>
            {l.err && <p className="error-text">{l.err}</p>}
            <button className="btn btn-primary" disabled={l.loading}>{l.loading ? 'Mengirim…' : 'Kirim kode'}</button>
          </form>
        )}

        {l.step === 'kode' && (
          <form onSubmit={l.cekKode} noValidate>
            <div>
              <h1>Verifikasi Email</h1>
              <p className="lead">Masukkan 6 angka kode yang kami kirim ke <b>{l.email}</b></p>
            </div>
            <div className="field">
              <label htmlFor="ls-kode">Kode Verifikasi<span className="req">*</span></label>
              <input id="ls-kode" className="input otp" inputMode="numeric" maxLength={6} placeholder="000000" value={l.kode} onChange={(e) => l.setKode(e.target.value.replace(/\D/g, ''))} />
            </div>
            <p className="xs muted">Belum menerima kode? <button type="button" className="link-sm" onClick={l.kirimUlang}>Kirim ulang</button></p>
            {l.err && <p className="error-text">{l.err}</p>}
            <button className="btn btn-primary" disabled={l.loading}>{l.loading ? 'Memeriksa…' : 'Verifikasi'}</button>
          </form>
        )}

        {l.step === 'sandi' && (
          <form onSubmit={l.simpanSandi} noValidate>
            <div>
              <h1>Buat Kata Sandi Baru</h1>
              <p className="lead">Gunakan minimal 8 karakter yang mudah kamu ingat tetapi sulit ditebak orang lain.</p>
            </div>
            <div className="field">
              <label htmlFor="ls-baru">Kata Sandi Baru<span className="req">*</span></label>
              <PasswordInput id="ls-baru" placeholder="Masukkan kata sandi baru" value={l.sandi.baru} onChange={(e) => l.setSandi({ ...l.sandi, baru: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="ls-ulang">Konfirmasi Kata Sandi<span className="req">*</span></label>
              <PasswordInput id="ls-ulang" placeholder="Ulangi kata sandi baru" value={l.sandi.ulang} onChange={(e) => l.setSandi({ ...l.sandi, ulang: e.target.value })} />
            </div>
            {l.err && <p className="error-text">{l.err}</p>}
            <button className="btn btn-primary" disabled={l.loading}>{l.loading ? 'Menyimpan…' : 'Simpan kata sandi'}</button>
          </form>
        )}
      </div>
    </>
  );
}
