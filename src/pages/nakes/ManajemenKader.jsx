import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Phone, Pencil, UserRound, Star, MapPin, CalendarDays, Mail, X, Shuffle, FileBarChart } from 'lucide-react';
import { nakes } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { inisialSapaan } from '../../utils/tanggal.js';
import Dialog from './Dialog.jsx';

const STATUS_CLS = { 'Kunjungan Rumah': 'nb-green', 'Aktif Online': 'nb-blue', Istirahat: 'nb-grey' };
const KOSONG = { nama: '', wilayah: '', telepon: '', email: '', status: 'Aktif Online' };

export default function ManajemenKader() {
  const navigate = useNavigate();
  const { data, reload } = useApi(() => nakes.kader(), []);
  const [pilihId, setPilihId] = useState(null);
  const [form, setForm] = useState(null); // { mode: 'tambah' | 'ubah', id?, ...data }
  const [err, setErr] = useState('');
  const [toast, setToast] = useState('');
  if (!data) return <div className="nk-empty">Memuat…</div>;
  const r = data.ringkasan;
  const pilih = data.data.find((k) => k.id === pilihId);
  const flash = (t) => { setToast(t); setTimeout(() => setToast(''), 2500); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const simpan = async () => {
    if (!form.nama || !form.wilayah) return setErr('Nama dan wilayah wajib diisi.');
    const { mode, id, ...isi } = form;
    if (mode === 'ubah') await nakes.ubahKader(id, isi);
    else await nakes.tambahKader(isi);
    setForm(null);
    setErr('');
    flash(mode === 'ubah' ? 'Data kader diperbarui' : 'Kader baru ditambahkan');
    reload();
  };

  const distribusi = async () => {
    const res = await nakes.distribusiUlang(pilih.id);
    flash(`${res.dipindahkan} pasien ${pilih.nama} dibagi ulang ke kader terdekat`);
  };

  return (
    <>
      <div className="nk-page-head">
        <div><h1>Manajemen Kader</h1><p>Kelola dan pantau kinerja kader pendamping pengobatan</p></div>
        <button className="nk-btn primary" onClick={() => { setErr(''); setForm({ mode: 'tambah', ...KOSONG }); }}><Plus size={14} /> Tambah Kader</button>
      </div>
      <div className="nk-stats">
        <div className="nk-stat t-green"><b>{r.total}</b><span>Total Kader Aktif</span></div>
        <div className="nk-stat t-blue"><b>{r.kunjunganHariIni}</b><span>Kunjungan Hari Ini</span></div>
        <div className="nk-stat t-green"><b>{r.rataSukses}%</b><span>Rata-rata Sukses</span></div>
        <div className="nk-stat t-yellow"><b>{r.tidakAktif}</b><span>Kader Istirahat</span></div>
      </div>
      <div className="nk-grid2 wide-left">
        <section className="nk-panel">
          <div className="nk-panel-head"><h2>Daftar Kader / PMO</h2></div>
          <ul className="nk-kader">
            {data.data.map((k) => (
              <li key={k.id} className={pilihId === k.id ? 'active' : ''} onClick={() => setPilihId(k.id)}>
                <span className="nk-av dark">{k.inisial || inisialSapaan(k.nama)}</span>
                <div style={{ flex: 1 }}>
                  <div className="nk-row left"><b>{k.nama}</b><span className={`nb ${STATUS_CLS[k.status] || 'nb-green'}`}>{k.status}</span></div>
                  <small>{k.wilayah} · {k.pasien} pasien · Bergabung {k.bergabung}</small>
                  <div className="nk-row left">
                    <div className="nk-bar" style={{ width: 160, flex: 'none' }}><i style={{ width: `${k.sukses}%`, background: k.sukses < 90 ? '#f0a020' : undefined }} /></div>
                    <small className="nk-star">{k.sukses}% Follow-up Selesai <Star size={11} fill="currentColor" className={k.sukses < 90 ? 'low' : ''} /></small>
                  </div>
                </div>
                <a className="nk-icon-btn" href={`https://wa.me/${k.telepon}`} target="_blank" rel="noreferrer" aria-label={`Hubungi ${k.nama}`} onClick={(e) => e.stopPropagation()}><Phone size={13} /></a>
                <button className="nk-icon-btn grey" aria-label={`Ubah data ${k.nama}`} onClick={(e) => { e.stopPropagation(); setErr(''); setForm({ mode: 'ubah', id: k.id, nama: k.nama, wilayah: k.wilayah, telepon: k.telepon, email: k.email || '', status: k.status }); }}><Pencil size={13} /></button>
              </li>
            ))}
          </ul>
        </section>
        <section className="nk-panel nk-profile">
          {!pilih ? (
            <div className="nk-empty"><UserRound size={28} /><p>Pilih kader untuk melihat profil</p></div>
          ) : (
            <>
              <div className="nk-panel-head">
                <h2>Profile Kader</h2>
                <button className="nk-x" aria-label="Tutup profil" onClick={() => setPilihId(null)}><X size={14} /></button>
              </div>
              <div className="nk-profile-top">
                <span className="nk-av lg dark">{pilih.inisial || inisialSapaan(pilih.nama)}</span>
                <b>{pilih.nama}</b>
                <span className="nb nb-green">Kader/PMO</span>
              </div>
              <ul className="nk-info-rows">
                <li><MapPin size={14} /><span>Wilayah</span><b>{pilih.wilayah}</b></li>
                <li><CalendarDays size={14} /><span>Bergabung</span><b>{pilih.bergabung}</b></li>
                <li><Mail size={14} /><span>Email</span><b>{pilih.email || '-'}</b></li>
                <li><Phone size={14} /><span>Telepon</span><b>+{pilih.telepon}</b></li>
              </ul>
              <div className="nk-perf">
                <h3 className="nk-cap">PERFORMA</h3>
                <div className="nk-perf-grid">
                  <div><b>{pilih.pasien}</b><small>Pasien</small></div>
                  <div><b>{pilih.sukses}%</b><small>Follow-up</small></div>
                  <div><b>{pilih.bulanAktif ?? 0}</b><small>Bulan Aktif</small></div>
                </div>
                <div className="nk-row"><small>Kunjungan hari ini</small><small><b>{pilih.kunjunganSelesai ?? 0} dari {pilih.kunjunganHariIni ?? 0}</b> selesai</small></div>
                <div className="nk-bar"><i style={{ width: `${pilih.kunjunganHariIni ? (pilih.kunjunganSelesai / pilih.kunjunganHariIni) * 100 : 0}%` }} /></div>
              </div>
              <div className="nk-row">
                <button className="nk-btn primary" style={{ flex: 1 }} onClick={distribusi}><Shuffle size={14} /> Distribusi Ulang</button>
                <button className="nk-btn" style={{ flex: 1 }} onClick={() => navigate('/nakes/laporan')}><FileBarChart size={14} /> Laporan</button>
              </div>
            </>
          )}
        </section>
      </div>

      <Dialog open={Boolean(form)} title={form?.mode === 'ubah' ? 'Ubah Data Kader' : 'Tambah Kader'} onClose={() => setForm(null)}
        footer={<><button className="nk-btn" onClick={() => setForm(null)}>Batal</button><button className="nk-btn primary" onClick={simpan}>Simpan kader</button></>}>
        {form && (
          <div className="nk-form">
            <label>NAMA KADER*<input className="nk-field" value={form.nama} onChange={set('nama')} /></label>
            <label>WILAYAH*<input className="nk-field" placeholder="Wilayah F" value={form.wilayah} onChange={set('wilayah')} /></label>
            <label>NO. TELEPON<input className="nk-field" value={form.telepon} onChange={set('telepon')} /></label>
            <label>EMAIL<input className="nk-field" type="email" value={form.email} onChange={set('email')} /></label>
            <label>STATUS
              <select className="nk-field" value={form.status} onChange={set('status')}>
                {Object.keys(STATUS_CLS).map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
          </div>
        )}
        {err && <p className="error-text">{err}</p>}
      </Dialog>
      {toast && <div className="nk-toast">{toast}</div>}
    </>
  );
}
