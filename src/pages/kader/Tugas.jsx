import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, MapPin, CheckCircle2, FileText } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import TopBar from '../../components/TopBar.jsx';
import Modal from '../../components/Modal.jsx';

/** Detail satu tugas hari ini. */
export function TugasDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: t, loading, setData } = useApi(() => kader.tugasDetail(id), [id]);
  const [done, setDone] = useState(false);

  if (loading) return <><TopBar title="Tugas Hari Ini" back /><div className="empty">Memuat…</div></>;
  if (!t) return <><TopBar title="Tugas Hari Ini" back /><div className="empty">Tugas tidak ditemukan.</div></>;

  const selesai = async () => {
    await kader.setTugasSelesai(t.id, true);
    setData({ ...t, selesai: true });
    setDone(true);
  };

  return (
    <>
      <TopBar title="Tugas Hari Ini" back />
      <div className="content">
        <div className="card task-detail">
          {t.selesai && <span className="badge badge-green" style={{ alignSelf: 'flex-start' }}><CheckCircle2 size={12} /> Selesai</span>}
          <h2>{t.judul}</h2>
          <div className="info-row"><span className="icon-box"><Clock size={16} /></span><div><small>Waktu</small><b>Pukul {t.jam} WIB</b></div></div>
          <div className="info-row"><span className="icon-box"><MapPin size={16} /></span><div><small>Lokasi</small><b>{t.lokasi || '—'}</b></div></div>
          <div className="info-row"><span className="icon-box"><FileText size={16} /></span><div><small>Deskripsi</small><p>{t.deskripsi || 'Tidak ada deskripsi.'}</p></div></div>
        </div>
        <button className="btn btn-primary" disabled={t.selesai} onClick={selesai}>
          {t.selesai ? 'Tugas sudah selesai' : 'Tandai tugas selesai'}
        </button>
      </div>
      <Modal
        open={done}
        tone="green"
        icon={<CheckCircle2 size={44} color="var(--primary)" />}
        title="Tugas Selesai!"
        actions={<button className="btn btn-primary" onClick={() => navigate('/kader/beranda')}>Kembali ke beranda</button>}
      >
        <p>Kerja bagus! Tugas "{t.judul}" sudah ditandai selesai.</p>
      </Modal>
    </>
  );
}

/** Form buat tugas baru. */
export function TugasBaru() {
  const navigate = useNavigate();
  const [f, setF] = useState({ judul: '', jam: '', lokasi: '', deskripsi: '' });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.judul || !f.jam) return setErr('Judul tugas dan waktu wajib diisi.');
    setErr('');
    setSaving(true);
    await kader.buatTugas(f);
    setSaving(false);
    setOk(true);
  };

  return (
    <>
      <TopBar title="Buat Tugas Baru" back />
      <form className="content" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="judul">Judul Tugas<span className="req">*</span></label>
          <input id="judul" className="input" placeholder="Contoh: Kunjungan rumah pasien" value={f.judul} onChange={set('judul')} />
        </div>
        <div className="field">
          <label htmlFor="jam">Waktu<span className="req">*</span></label>
          <input id="jam" type="time" className="input" value={f.jam} onChange={set('jam')} />
        </div>
        <div className="field">
          <label htmlFor="lokasi">Lokasi (Opsional)</label>
          <input id="lokasi" className="input" placeholder="Contoh: Puskesmas Sukolilo" value={f.lokasi} onChange={set('lokasi')} />
        </div>
        <div className="field">
          <label htmlFor="desk">Deskripsi (Opsional)</label>
          <textarea id="desk" className="textarea" placeholder="Tulis detail tugas" value={f.deskripsi} onChange={set('deskripsi')} />
        </div>
        {err && <p className="error-text">{err}</p>}
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Buat tugas'}</button>
      </form>
      <Modal
        open={ok}
        tone="green"
        icon={<CheckCircle2 size={44} color="var(--primary)" />}
        title="Tugas Dibuat"
        actions={<button className="btn btn-primary" onClick={() => navigate('/kader/beranda')}>Kembali ke beranda</button>}
      >
        <p>Tugas baru berhasil ditambahkan ke daftar tugas hari ini.</p>
      </Modal>
    </>
  );
}
