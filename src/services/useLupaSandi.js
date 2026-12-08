import { useState } from 'react';
import { auth } from './api.js';

/**
 * Logika alur lupa kata sandi (dipakai versi mobile & dashboard).
 * step: 'email' -> 'kode' -> 'sandi' -> 'selesai'
 */
export default function useLupaSandi() {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [kode, setKode] = useState('');
  const [token, setToken] = useState('');
  const [sandi, setSandi] = useState({ baru: '', ulang: '' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const jalan = async (fn) => {
    setErr('');
    setLoading(true);
    try {
      await fn();
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const kirimEmail = (e) => {
    e?.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Masukkan email yang valid.');
    return jalan(async () => { await auth.lupaSandi(email); setStep('kode'); });
  };

  const kirimUlang = () => jalan(() => auth.lupaSandi(email));

  const cekKode = (e) => {
    e?.preventDefault();
    if (!/^\d{6}$/.test(kode)) return setErr('Kode verifikasi terdiri dari 6 angka.');
    return jalan(async () => { const r = await auth.verifikasiKode(email, kode); setToken(r.resetToken); setStep('sandi'); });
  };

  const simpanSandi = (e) => {
    e?.preventDefault();
    if (sandi.baru.length < 8) return setErr('Kata sandi minimal 8 karakter.');
    if (sandi.baru !== sandi.ulang) return setErr('Konfirmasi kata sandi tidak sama.');
    return jalan(async () => { await auth.resetSandi(token, sandi.baru); setStep('selesai'); });
  };

  return { step, setStep, email, setEmail, kode, setKode, sandi, setSandi, err, loading, kirimEmail, kirimUlang, cekKode, simpanSandi };
}
