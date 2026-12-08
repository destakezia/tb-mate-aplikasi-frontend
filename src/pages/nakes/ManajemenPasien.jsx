import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import { nakes } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { RisikoBadge } from '../../components/nakes/Charts.jsx';
import { inisialSapaan } from '../../utils/tanggal.js';
import Dialog from './Dialog.jsx';

const KOSONG = { nama: '', nik: '', usia: '', gender: 'Laki-Laki', fase: 'Fase Intensif', kaderId: '', telepon: '', alamat: '' };

export default function ManajemenPasien() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [fase, setFase] = useState('semua');
  const { data, loading, reload } = useApi(() => nakes.pasien({ q, fase }), [q, fase]);
  const { data: kaderData } = useApi(() => nakes.kader(), []);
  const [detail, setDetail] = useState(null);
  const [tambah, setTambah] = useState(false);
  const [f, setF] = useState(KOSONG);
  const [err, setErr] = useState('');
  const r = data?.ringkasan;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const simpan = async () => {
    if (!f.nama || !f.nik || !f.usia) return setErr('Nama, NIK, dan usia wajib diisi.');
    if (!/^\d{16}$/.test(f.nik)) return setErr('NIK harus 16 digit angka.');
    await nakes.tambahPasien(f);
    setTambah(false);
    setF(KOSONG);
    setErr('');
    reload();
  };

  return (
    <>
      <div className="nk-page-head">
        <div><h1>Manajemen Pasien</h1><p>Daftar lengkap pasien TB terdaftar di {r ? 'RSUA Surabaya' : '…'}</p></div>
        <button className="nk-btn primary" onClick={() => setTambah(true)}><Plus size={14} /> Tambah Pasien</button>
      </div>
      {r && (
        <div className="nk-stats">
          <div className="nk-stat t-green"><b>{r.pasienAktif.toLocaleString('id-ID')}</b><span>Total Pasien</span></div>
          <div className="nk-stat t-blue"><b>{r.intensif}</b><span>Fase Intensif</span></div>
          <div className="nk-stat t-blue"><b>{r.lanjutan}</b><span>Fase Lanjutan</span></div>
          <div className="nk-stat t-red"><b>{r.ltfu}</b><span>LTFU Bulan Ini</span></div>
        </div>
      )}
      <section className="nk-panel">
        <div className="nk-panel-head">
          <div className="nk-search in"><Search size={14} /><input placeholder="Cari nama / ID / NIK pasien..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari pasien" /></div>
          <div className="nk-seg">
            {[['semua', 'Semua Fase'], ['Fase Intensif', 'Fase Intensif'], ['Fase Lanjutan', 'Fase Lanjutan']].map(([id, l]) => (
              <button key={id} className={fase === id ? 'active' : ''} onClick={() => setFase(id)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="nk-table-wrap">
          <table className="nk-table">
            <thead><tr><th>Pasien</th><th>Fase & Status</th><th>Kader PMO</th><th>Kepatuhan</th><th>Aksi</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan={5} className="nk-empty">Memuat…</td></tr>}
              {!loading && data?.data.length === 0 && <tr><td colSpan={5} className="nk-empty">Pasien tidak ditemukan.</td></tr>}
              {data?.data.map((p) => (
                <tr key={p.id}>
                  <td><div className="nk-row left"><span className="nk-av sm">{inisialSapaan(p.nama)}</span><div><b>{p.nama}, {p.usia} thn</b><small>{p.id}</small></div></div></td>
                  <td><span className="nk-chip">{p.fase}</span><div style={{ marginTop: 4 }}><RisikoBadge risiko={p.risiko} /></div></td>
                  <td><b>{p.kader}</b><small>{p.wilayah}</small></td>
                  <td>
                    <div className="nk-row left">
                      <div className="nk-bar" style={{ width: 90 }}><i style={{ width: `${p.kepatuhan}%`, background: p.kepatuhan < 50 ? 'var(--red)' : p.kepatuhan < 80 ? '#e0a21b' : 'var(--primary)' }} /></div>
                      <b>{p.kepatuhan}%</b>
                    </div>
                  </td>
                  <td><div className="nk-actions"><button className="nk-btn sm" onClick={() => setDetail(p)}>Detail</button>{p.risiko !== 'normal' && <button className="nk-btn sm danger" onClick={() => setDetail(p)}>Eskalasi</button>}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog open={Boolean(detail)} title="Detail Pasien" onClose={() => setDetail(null)} footer={<button className="nk-btn primary" onClick={() => setDetail(null)}>Tutup</button>}>
        {detail && (
          <div className="nk-detail">
            <div className="nk-row left"><span className="nk-av">{inisialSapaan(detail.nama)}</span><div><b>{detail.nama}</b><small>{detail.id} · {detail.usia} tahun</small></div></div>
            <dl>
              <dt>Fase</dt><dd>{detail.fase}</dd>
              <dt>Status</dt><dd><RisikoBadge risiko={detail.risiko} /></dd>
              <dt>Masalah terakhir</dt><dd>{detail.masalah}</dd>
              <dt>Kader PMO</dt><dd>{detail.kader} ({detail.wilayah})</dd>
              <dt>Kepatuhan</dt><dd>{detail.kepatuhan}%</dd>
              <dt>Sumber data</dt><dd>{detail.sumber}</dd>
            </dl>
          </div>
        )}
      </Dialog>

      <Dialog open={tambah} title="Tambah Pasien" onClose={() => setTambah(false)}
        footer={<><button className="nk-btn" onClick={() => setTambah(false)}>Batal</button><button className="nk-btn primary" onClick={simpan}>Simpan pasien</button></>}>
        <div className="nk-form">
          <label>NAMA LENGKAP*<input className="nk-field" value={f.nama} onChange={set('nama')} /></label>
          <label>NIK*<input className="nk-field" inputMode="numeric" maxLength={16} value={f.nik} onChange={set('nik')} /></label>
          <label>USIA*<input className="nk-field" type="number" min="0" value={f.usia} onChange={set('usia')} /></label>
          <label>JENIS KELAMIN<select className="nk-field" value={f.gender} onChange={set('gender')}><option>Laki-Laki</option><option>Perempuan</option></select></label>
          <label>FASE PENGOBATAN<select className="nk-field" value={f.fase} onChange={set('fase')}><option>Fase Intensif</option><option>Fase Lanjutan</option></select></label>
          <label>KADER PENDAMPING<select className="nk-field" value={f.kaderId} onChange={set('kaderId')}><option value="">Pilih kader</option>{kaderData?.data.map((k) => <option key={k.id} value={k.id}>{k.nama} · {k.wilayah}</option>)}</select></label>
          <label>NO. TELEPON<input className="nk-field" value={f.telepon} onChange={set('telepon')} /></label>
          <label>ALAMAT<input className="nk-field" value={f.alamat} onChange={set('alamat')} /></label>
        </div>
        {err && <p className="error-text">{err}</p>}
      </Dialog>
    </>
  );
}
