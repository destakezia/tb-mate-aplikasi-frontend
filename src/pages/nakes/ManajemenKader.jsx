import { useState } from 'react';
import { Plus, Phone, Pencil, UserRound } from 'lucide-react';
import { nakes } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { inisial } from '../../utils/tanggal.js';
import Dialog from './Dialog.jsx';

const STATUS_CLS = { 'Kunjungan Rumah': 'nb-yellow', 'Aktif Online': 'nb-green', Istirahat: 'nb-grey' };

export default function ManajemenKader() {
  const { data, reload } = useApi(() => nakes.kader(), []);
  const [pilih, setPilih] = useState(null);
  const [tambah, setTambah] = useState(false);
  const [f, setF] = useState({ nama: '', wilayah: '', telepon: '', email: '' });
  const [err, setErr] = useState('');
  if (!data) return <div className="nk-empty">Memuat…</div>;
  const r = data.ringkasan;

  const simpan = async () => {
    if (!f.nama || !f.wilayah) return setErr('Nama dan wilayah wajib diisi.');
    await nakes.tambahKader(f);
    setTambah(false);
    setF({ nama: '', wilayah: '', telepon: '', email: '' });
    setErr('');
    reload();
  };

  return (
    <>
      <div className="nk-page-head">
        <div><h1>Manajemen Kader</h1><p>Kelola dan pantau kinerja kader pendamping pengobatan</p></div>
        <button className="nk-btn primary" onClick={() => setTambah(true)}><Plus size={14} /> Tambah Kader</button>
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
              <li key={k.id} className={pilih?.id === k.id ? 'active' : ''} onClick={() => setPilih(k)}>
                <span className="nk-av">{inisial(k.nama)}</span>
                <div style={{ flex: 1 }}>
                  <div className="nk-row left"><b>{k.nama}</b><span className={`nb ${STATUS_CLS[k.status] || 'nb-green'}`}><i />{k.status}</span></div>
                  <small>{k.wilayah} · {k.pasien} pasien · Bergabung {k.bergabung}</small>
                  <div className="nk-row left"><div className="nk-bar" style={{ width: 160 }}><i style={{ width: `${k.sukses}%`, background: k.sukses < 90 ? '#e0a21b' : undefined }} /></div><small>{k.sukses}% sukses</small></div>
                </div>
                <a className="nk-icon-btn" href={`https://wa.me/${k.telepon}`} target="_blank" rel="noreferrer" aria-label={`Hubungi ${k.nama}`} onClick={(e) => e.stopPropagation()}><Phone size={13} /></a>
                <button className="nk-icon-btn" aria-label={`Lihat ${k.nama}`}><Pencil size={13} /></button>
              </li>
            ))}
          </ul>
        </section>
        <section className="nk-panel nk-profile">
          {!pilih ? (
            <div className="nk-empty"><UserRound size={28} /><p>Pilih kader untuk melihat profil</p></div>
          ) : (
            <>
              <div className="nk-profile-top">
                <span className="nk-av lg">{inisial(pilih.nama)}</span>
                <b>{pilih.nama}</b>
                <span className={`nb ${STATUS_CLS[pilih.status] || 'nb-green'}`}><i />{pilih.status}</span>
              </div>
              <dl>
                <dt>Wilayah</dt><dd>{pilih.wilayah}</dd>
                <dt>Pasien dampingan</dt><dd>{pilih.pasien} pasien</dd>
                <dt>Tingkat sukses</dt><dd>{pilih.sukses}%</dd>
                <dt>Bergabung</dt><dd>{pilih.bergabung}</dd>
                <dt>Telepon</dt><dd>+{pilih.telepon}</dd>
              </dl>
              <a className="nk-btn primary block" href={`https://wa.me/${pilih.telepon}`} target="_blank" rel="noreferrer"><Phone size={14} /> Hubungi via WhatsApp</a>
            </>
          )}
        </section>
      </div>

      <Dialog open={tambah} title="Tambah Kader" onClose={() => setTambah(false)}
        footer={<><button className="nk-btn" onClick={() => setTambah(false)}>Batal</button><button className="nk-btn primary" onClick={simpan}>Simpan kader</button></>}>
        <div className="nk-form">
          <label>NAMA KADER*<input className="nk-field" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} /></label>
          <label>WILAYAH*<input className="nk-field" placeholder="Wilayah F" value={f.wilayah} onChange={(e) => setF({ ...f, wilayah: e.target.value })} /></label>
          <label>NO. TELEPON<input className="nk-field" value={f.telepon} onChange={(e) => setF({ ...f, telepon: e.target.value })} /></label>
          <label>EMAIL<input className="nk-field" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        </div>
        {err && <p className="error-text">{err}</p>}
      </Dialog>
    </>
  );
}
