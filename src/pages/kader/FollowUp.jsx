import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Search, Clock, Image as ImageIcon, History } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import TopBar from '../../components/TopBar.jsx';
import Modal from '../../components/Modal.jsx';
import DayPicker from '../../components/kader/DayPicker.jsx';
import FotoInput from '../../components/kader/FotoInput.jsx';
import { HARI_INI, formatTanggal } from '../../utils/tanggal.js';

/** Form "Lapor Hasil Follow-Up". ?pasien=ID untuk mengisi pasien otomatis. */
export function FollowUpForm() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data: pasien } = useApi(() => kader.pasien(), []);
  const [f, setF] = useState({ pasienId: params.get('pasien') || '', tanggal: HARI_INI, jam: '08:00', catatan: '', foto: null });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const p = pasien?.find((x) => x.id === f.pasienId);

  const submit = async (e) => {
    e.preventDefault();
    if (!f.pasienId || !f.catatan.trim()) return setErr('Nama pasien dan catatan follow-up wajib diisi.');
    setErr('');
    setSaving(true);
    await kader.kirimFollowUp({ ...f, tanggal: formatTanggal(f.tanggal) });
    setSaving(false);
    setOk(true);
  };

  return (
    <>
      <TopBar title="Lapor Hasil Follow-Up" />
      <form className="content" onSubmit={submit} noValidate>
        <div className="intro-card">
          <b>Catat hasil follow-up</b>
          <span>Setiap catatan akan diteruskan ke tenaga kesehatan di faskes.</span>
        </div>
        <div className="field">
          <label htmlFor="pasien">Nama Pasien<span className="req">*</span></label>
          <select id="pasien" className="input" value={f.pasienId} onChange={(e) => setF({ ...f, pasienId: e.target.value })}>
            <option value="">Pilih pasien</option>
            {pasien?.map((x) => <option key={x.id} value={x.id}>{x.nama}</option>)}
          </select>
        </div>
        <div className="grid2">
          <div className="field">
            <label>Usia Pasien<span className="req">*</span></label>
            <input className="input" disabled value={p ? `${p.usia} tahun` : ''} placeholder="Otomatis" />
          </div>
          <div className="field">
            <label>ID Pasien<span className="req">*</span></label>
            <input className="input" disabled value={p?.id || ''} placeholder="Otomatis" />
          </div>
        </div>
        <div className="field">
          <label>Tanggal Follow-Up<span className="req">*</span></label>
          <DayPicker value={f.tanggal} onChange={(tanggal) => setF({ ...f, tanggal })} />
        </div>
        <div className="field">
          <label htmlFor="jam">Waktu Follow-Up</label>
          <input id="jam" type="time" className="input" value={f.jam} onChange={(e) => setF({ ...f, jam: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="catatan">Catatan Follow-Up<span className="req">*</span></label>
          <textarea id="catatan" className="textarea" placeholder="Tuliskan hasil follow-up dengan pasien" value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} />
        </div>
        <div className="field">
          <label>Foto Kondisi Fisik (Opsional)</label>
          <FotoInput file={f.foto} onChange={(foto) => setF({ ...f, foto })} />
        </div>
        {err && <p className="error-text">{err}</p>}
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Catat hasil follow-up'}</button>
        <button type="button" className="btn btn-outline" onClick={() => navigate('/kader/follow-up/riwayat')}>
          <History size={16} /> Lihat riwayat laporan follow-up
        </button>
      </form>
      <Modal
        open={ok}
        tone="green"
        icon={<CheckCircle2 size={44} color="var(--primary)" />}
        title="Hasil Tersimpan"
        actions={
          <>
            <button className="btn btn-primary" onClick={() => navigate('/kader/beranda')}>Kembali ke beranda</button>
            <button className="btn btn-outline" onClick={() => navigate('/kader/follow-up/riwayat')}>Lihat riwayat laporan</button>
          </>
        }
      >
        <p>Laporan follow-up berhasil disimpan dan dikirim ke tenaga kesehatan.</p>
      </Modal>
    </>
  );
}

export function FollowUpRiwayat() {
  const [q, setQ] = useState('');
  const { data, loading } = useApi(() => kader.riwayatFollowUp(q), [q]);

  return (
    <>
      <TopBar title="Riwayat Follow-Up" back />
      <div className="content">
        <div className="search">
          <Search size={16} />
          <input placeholder="Cari nama pasien..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari nama pasien" />
        </div>
        {loading ? <div className="empty">Memuat…</div> : !data?.length ? <div className="empty">Belum ada riwayat follow-up.</div> : (
          <div className="stack">
            {data.map((f) => (
              <div key={f.id} className="card">
                <div className="row-between">
                  <b className="small">{f.nama}</b>
                  <span className="xs muted row-gap"><Clock size={12} /> {f.jam}</span>
                </div>
                <div className="xs muted">{f.tanggal}</div>
                <p className="card-sub" style={{ marginTop: 8 }}>{f.catatan}</p>
                {f.foto ? <img className="foto-img" src={f.foto} alt="Foto kondisi pasien" /> : <div className="foto-ph"><ImageIcon size={18} /> Tidak ada foto</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
