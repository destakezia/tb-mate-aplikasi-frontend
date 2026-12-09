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
  const [detailId, setDetailId] = useState(null);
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
                  <td><div className="nk-actions"><button className="nk-btn sm" onClick={() => setDetailId(p.id)}>Detail</button>{p.risiko !== 'normal' && <button className="nk-btn sm danger" onClick={() => setDetailId(p.id)}>Eskalasi</button>}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <DetailPasien id={detailId} onClose={() => setDetailId(null)} />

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

const STATUS_FU = { selesai: ['Selesai', 'nb-green'], dipantau: ['Dipantau', 'nb-yellow'], eskalasi: ['Eskalasi', 'nb-red'] };

/** Detail pasien: data dasar, timeline terapi, riwayat kepatuhan, dan riwayat follow-up. */
function DetailPasien({ id, onClose }) {
  const { data: d, loading } = useApi(() => (id ? nakes.pasienDetail(id) : Promise.resolve(null)), [id]);
  return (
    <Dialog open={Boolean(id)} title="Detail Pasien" onClose={onClose} footer={<button className="nk-btn primary" onClick={onClose}>Tutup</button>}>
      {loading || !d ? <div className="nk-empty">Memuat…</div> : (
        <div className="nk-detail">
          <div className="nk-row left"><span className="nk-av">{inisialSapaan(d.nama)}</span><div><b>{d.nama}</b><small>{d.id} · {d.usia} tahun</small></div></div>
          <dl>
            <dt>Fase</dt><dd>{d.fase}</dd>
            <dt>Status</dt><dd><RisikoBadge risiko={d.risiko} /></dd>
            <dt>Masalah terakhir</dt><dd>{d.masalah}</dd>
            <dt>Kader PMO</dt><dd>{d.kader} ({d.wilayah})</dd>
            <dt>Kepatuhan</dt><dd>{d.kepatuhan}%</dd>
            <dt>Sumber data</dt><dd>{d.sumber}</dd>
          </dl>

          <h3 className="nk-cap">TIMELINE TERAPI</h3>
          <ol className="nk-tl">
            {d.timeline.map((t) => (
              <li key={t.label} className={t.status}>
                <i aria-hidden="true" />
                <div><b>{t.label}</b><small>{t.waktu}{t.status === 'berjalan' ? ' · sedang berjalan' : ''}</small></div>
              </li>
            ))}
          </ol>

          <h3 className="nk-cap">RIWAYAT KEPATUHAN</h3>
          {d.kepatuhanMingguan.length === 0 ? <p className="nk-muted">Belum ada data kepatuhan.</p> : (
            <div className="nk-weeks">
              {d.kepatuhanMingguan.map((w) => (
                <div key={w.minggu}>
                  <small>{w.minggu}</small>
                  <div className="nk-bar"><i style={{ width: `${w.persen}%`, background: w.persen < 80 ? '#f0a020' : undefined }} /></div>
                  <b>{w.persen}%</b>
                </div>
              ))}
            </div>
          )}

          <h3 className="nk-cap">RIWAYAT FOLLOW-UP</h3>
          {d.followUp.length === 0 ? <p className="nk-muted">Belum ada follow-up dari kader.</p> : (
            <ul className="nk-fu">
              {d.followUp.map((f) => {
                const [label, cls] = STATUS_FU[f.status] || STATUS_FU.dipantau;
                return (
                  <li key={f.id}>
                    <div className="nk-row"><small>{f.tanggal} · {f.oleh}</small><span className={`nb ${cls}`}>{label}</span></div>
                    <p>{f.catatan}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </Dialog>
  );
}
