import { useEffect, useState } from 'react';
import { Save, KeyRound } from 'lucide-react';
import { nakes, auth } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';

const TABS = ['Info Faskes', 'Notifikasi', 'Audit Log', 'Akun'];
const FIELDS = [
  ['nama', 'NAMA FASKES'], ['kode', 'KODE FASKES'], ['alamat', 'ALAMAT'],
  ['telepon', 'TELEPON'], ['email', 'EMAIL'], ['penanggungJawab', 'PENANGGUNG JAWAB TB'],
];
const PREF = [
  ['notifikasiPushDarurat', 'Notifikasi Push Darurat'],
  ['sinkronOtomatis', 'Sinkronisasi Otomatis (setiap 5 menit)'],
  ['wajibVdot', 'Wajib VDOT untuk Konfirmasi Dosis'],
];

function Toggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`nk-toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)}><i /></button>
  );
}

/** Ganti kata sandi akun dashboard. */
function UbahSandi() {
  const { user } = useAuth();
  const [f, setF] = useState({ lama: '', baru: '', ulang: '' });
  const [msg, setMsg] = useState({ ok: '', err: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const simpan = async (e) => {
    e.preventDefault();
    if (f.baru.length < 8) return setMsg({ ok: '', err: 'Kata sandi baru minimal 8 karakter.' });
    if (f.baru !== f.ulang) return setMsg({ ok: '', err: 'Konfirmasi kata sandi tidak sama.' });
    try {
      await auth.ubahSandi(user?.email, f.lama, f.baru);
      setF({ lama: '', baru: '', ulang: '' });
      setMsg({ ok: 'Kata sandi berhasil diganti.', err: '' });
    } catch (er) {
      setMsg({ ok: '', err: er.message });
    }
  };
  return (
    <div className="nk-grid2">
      <section className="nk-panel">
        <div className="nk-panel-head"><h2>Informasi Akun</h2></div>
        <dl className="nk-sum">
          <dt>Nama</dt><dd>{user?.nama}</dd>
          <dt>Email</dt><dd>{user?.email}</dd>
          <dt>Jabatan</dt><dd>{user?.jabatan}</dd>
          <dt>Faskes</dt><dd>{user?.faskesLengkap}</dd>
        </dl>
      </section>
      <form className="nk-panel" onSubmit={simpan} noValidate>
        <div className="nk-panel-head"><h2>Ubah Kata Sandi</h2></div>
        <div className="nk-form one">
          <label>KATA SANDI LAMA<input type="password" className="nk-field" value={f.lama} onChange={set('lama')} /></label>
          <label>KATA SANDI BARU<input type="password" className="nk-field" value={f.baru} onChange={set('baru')} /></label>
          <label>KONFIRMASI KATA SANDI BARU<input type="password" className="nk-field" value={f.ulang} onChange={set('ulang')} /></label>
        </div>
        {msg.err && <p className="error-text">{msg.err}</p>}
        {msg.ok && <p className="nk-muted">{msg.ok}</p>}
        <button className="nk-btn primary block"><KeyRound size={14} /> Simpan Kata Sandi</button>
      </form>
    </div>
  );
}

export default function Pengaturan() {
  const { data } = useApi(() => nakes.pengaturan(), []);
  const [tab, setTab] = useState(0);
  const [f, setF] = useState(null);
  const [pref, setPref] = useState(null);
  const [saved, setSaved] = useState('');

  useEffect(() => {
    if (data) { setF(data.faskes); setPref(data.preferensi); }
  }, [data]);
  if (!data || !f) return <div className="nk-empty">Memuat…</div>;

  const simpan = async (e) => {
    e.preventDefault();
    await nakes.simpanFaskes(f);
    setSaved('Perubahan tersimpan');
    setTimeout(() => setSaved(''), 2000);
  };
  const ubahPref = async (k, v) => {
    setPref({ ...pref, [k]: v });
    await nakes.simpanPreferensi({ [k]: v });
  };

  const prefPanel = (
    <section className="nk-panel">
      <div className="nk-panel-head"><h2>Preferensi Sistem</h2></div>
      <ul className="nk-list">
        {PREF.map(([k, l]) => <li key={k}><span>{l}</span><Toggle label={l} on={pref[k]} onChange={(v) => ubahPref(k, v)} /></li>)}
      </ul>
    </section>
  );

  return (
    <>
      <div className="nk-page-head"><div><h1>Pengaturan</h1><p>Konfigurasi sistem TBMate untuk {f.nama}</p></div></div>
      <div className="nk-seg big">
        {TABS.map((t, i) => <button key={t} className={tab === i ? 'active' : ''} onClick={() => setTab(i)}>{t}</button>)}
      </div>

      {tab === 0 && (
        <div className="nk-grid2">
          <form className="nk-panel" onSubmit={simpan}>
            <div className="nk-panel-head"><h2>Informasi Faskes</h2></div>
            <div className="nk-form one">
              {FIELDS.map(([k, l]) => <label key={k}>{l}<input className="nk-field" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>)}
            </div>
            <button className="nk-btn primary block"><Save size={14} /> Simpan Perubahan</button>
            {saved && <p className="nk-muted center">{saved}</p>}
          </form>
          <div className="nk-col">
            <section className="nk-panel">
              <div className="nk-panel-head"><h2>Koneksi & Integrasi</h2></div>
              <ul className="nk-list">
                {data.integrasi.map((i) => <li key={i.nama}><span>{i.nama}</span><span className={`nb ${i.status === 'Aktif' ? 'nb-blue' : 'nb-green'}`}><i />{i.status}</span></li>)}
              </ul>
            </section>
            {prefPanel}
          </div>
        </div>
      )}
      {tab === 1 && prefPanel}
      {tab === 3 && <UbahSandi />}
      {tab === 2 && (
        <section className="nk-panel">
          <div className="nk-panel-head"><h2>Audit Log</h2></div>
          <table className="nk-table">
            <thead><tr><th>Waktu</th><th>Pengguna</th><th>Aktivitas</th></tr></thead>
            <tbody>{data.auditLog.map((a) => <tr key={a.waktu + a.aksi}><td>{a.waktu}</td><td>{a.user}</td><td>{a.aksi}</td></tr>)}</tbody>
          </table>
        </section>
      )}
    </>
  );
}
