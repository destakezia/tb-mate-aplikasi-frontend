import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CircleCheck, Search, Clock, CalendarDays, Image as ImageIcon } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import TopBar from '../../components/TopBar.jsx';
import Modal from '../../components/Modal.jsx';
import DayPicker from '../../components/kader/DayPicker.jsx';
import FotoInput from '../../components/kader/FotoInput.jsx';
import { STATUS_KASUS, StatusKasusBadge } from '../../components/kader/Badges.jsx';
import { HARI_INI, formatTanggal, inisial } from '../../utils/tanggal.js';

/** Form "Lapor Hasil Follow-Up". ?pasien=ID untuk mengisi pasien otomatis. */
export function FollowUpForm() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data: pasien } = useApi(() => kader.pasien(), []);
  const [f, setF] = useState({ pasienId: params.get('pasien') || '', tanggal: HARI_INI, jam: '08:00', catatan: '', status: '', foto: null });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const p = pasien?.find((x) => x.id === f.pasienId);

  const submit = async (e) => {
    e.preventDefault();
    if (!f.pasienId || !f.catatan.trim() || !f.status) return setErr('Nama pasien, catatan, dan status kasus wajib diisi.');
    setErr('');
    setSaving(true);
    await kader.kirimFollowUp({ ...f, tanggal: formatTanggal(f.tanggal) });
    setSaving(false);
    setOk(true);
  };

  return (
    <>
      <TopBar title="Follow-Up" />
      <form className="content" onSubmit={submit} noValidate>
        <div className="card form-card">
        <h2 className="card-title" style={{ margin: 0 }}>Lapor Hasil Follow-Up</h2>
        <p className="card-sub">Catat laporan follow-up kamu disini untuk mendokumentasikan keadaan pasien setelah follow-up</p>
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
          <div className="input-wrap"><Clock size={15} className="input-lead" /><input id="jam" type="time" className="input" value={f.jam} onChange={(e) => setF({ ...f, jam: e.target.value })} /></div>
        </div>
        <div className="field">
          <label htmlFor="catatan">Catatan Follow-Up<span className="req">*</span></label>
          <textarea id="catatan" className="textarea" placeholder="Tambahkan catatan kondisi pasien disini" value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} />
        </div>
        <div className="field">
          <label>Status Kasus<span className="req">*</span></label>
          <div className="status-kasus" role="radiogroup" aria-label="Status kasus">
            {STATUS_KASUS.map((s) => (
              <button key={s.id} type="button" role="radio" aria-checked={f.status === s.id}
                className={`${s.id} ${f.status === s.id ? 'active' : ''}`} onClick={() => setF({ ...f, status: s.id })}>
                <b>{s.label}</b><span>{s.desc}</span>
              </button>
            ))}
          </div>
          {f.status === 'eskalasi' && <p className="xs muted" style={{ margin: 0 }}>Kasus akan diteruskan ke Daftar Prioritas Intervensi faskes. Keputusan klinis tetap di tangan tenaga kesehatan.</p>}
        </div>
        <div className="field">
          <label>Foto Kondisi Fisik (Opsional)</label>
          <FotoInput file={f.foto} onChange={(foto) => setF({ ...f, foto })} label="Unggah foto kondisi fisik" />
        </div>
        {err && <p className="error-text">{err}</p>}
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Catat hasil follow-up'}</button>
        <button type="button" className="btn btn-outline" onClick={() => navigate('/kader/follow-up/riwayat')}>
          Lihat riwayat laporan follow-up
        </button>
        </div>
      </form>
      <Modal
        open={ok}
        tone="green"
        icon={<CircleCheck size={48} color="var(--primary)" />}
        title="Hasil Tersimpan"
        actions={
          <>
            <button className="btn btn-primary" onClick={() => navigate('/kader/beranda')}>Kembali ke beranda</button>
            <button className="btn btn-outline" onClick={() => navigate('/kader/follow-up/riwayat')}>Lihat riwayat laporan</button>
          </>
        }
      >
        <p>{f.status === 'eskalasi' ? 'Laporan follow-up tersimpan dan kasus sudah diteruskan ke faskes.' : 'Laporan follow-up yang kamu buat berhasil tersimpan'}</p>
      </Modal>
    </>
  );
}

export function FollowUpRiwayat() {
  const [q, setQ] = useState('');
  const { data, loading } = useApi(() => kader.riwayatFollowUp(q), [q]);

  return (
    <>
      <TopBar title="Riwayat Laporan Follow-Up" back />
      <div className="content">
        <div className="search">
          <Search size={16} />
          <input placeholder="Cari nama pasien..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari nama pasien" />
        </div>
        {loading ? <div className="empty">Memuat…</div> : !data?.length ? <div className="empty">Belum ada riwayat follow-up.</div> : (
          <div className="stack">
            {data.map((f) => (
              <div key={f.id} className="card">
                <div className="row-gap" style={{ alignItems: "flex-start" }}>
                  <span className="avatar">{inisial(f.nama)}</span>
                  <div style={{ flex: 1 }}><b className="small">{f.nama}</b><div className="xs muted">{f.pasienId}</div></div>
                  <StatusKasusBadge status={f.status} />
                </div>
                <hr className="sep" />
                <div className="field-label" style={{ marginTop: 0 }}>Waktu Follow-Up</div>
                <div className="row-gap small"><CalendarDays size={14} /> {f.tanggal} | {f.jam}</div>
                <div className="field-label">Catatan Follow-Up</div>
                <p className="small" style={{ margin: 0 }}>{f.catatan}</p>
                <div className="field-label">Foto kondisi fisik</div>
                {f.foto ? <img className="foto-img" src={f.foto} alt="Foto kondisi pasien" /> : <div className="foto-ph"><ImageIcon size={18} /></div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
