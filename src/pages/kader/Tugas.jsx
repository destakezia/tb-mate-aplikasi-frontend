import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, MapPin, CircleCheck } from 'lucide-react';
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
          <div className="task-meta">
            <span><Clock size={13} /> {t.jam}</span>
            {t.lokasi && <span><MapPin size={13} /> {t.lokasi}</span>}
          </div>
          <h2>{t.judul}</h2>
          <p className={t.deskripsi ? '' : 'muted'}>{t.deskripsi || 'Tidak ada detail tugas'}</p>
          <button className="btn btn-primary" disabled={t.selesai} onClick={selesai}>
            {t.selesai ? 'Tugas sudah selesai' : 'Tandai tugas selesai'}
          </button>
        </div>
      </div>
      <Modal
        open={done}
        tone="green"
        icon={<CircleCheck size={48} color="var(--primary)" />}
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
  const [f, setF] = useState({ judul: '', jam: '', lokasi: '' });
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
      <TopBar title="Tugas Hari Ini" back />
      <form className="content" onSubmit={submit} noValidate>
        <div className="card form-card task-form">
          <h2 className="card-title" style={{ margin: 0 }}>Buat Tugas Baru</h2>
          <p className="card-sub">Masukkan tugas baru hari ini untuk membantu kamu mengingatnya</p>
          <div className="field">
            <label htmlFor="judul">Judul Tugas<span className="req">*</span></label>
            <textarea id="judul" className="input" rows={3} placeholder="Masukkan judul tugas disini..." value={f.judul} onChange={set('judul')} />
          </div>
          <div className="field">
            <label htmlFor="jam">Waktu<span className="req">*</span></label>
            <div className="input-wrap"><Clock size={15} className="input-lead" /><input id="jam" type="time" className="input" value={f.jam} onChange={set('jam')} /></div>
          </div>
          <div className="field">
            <label htmlFor="lokasi">Lokasi (Opsional)</label>
            <input id="lokasi" className="input" placeholder="Masukkan detail lokasi tugas" value={f.lokasi} onChange={set('lokasi')} />
          </div>
          {err && <p className="error-text">{err}</p>}
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Buat tugas'}</button>
        </div>
      </form>
      <Modal
        open={ok}
        tone="green"
        icon={<CircleCheck size={48} color="var(--primary)" />}
        title="Tugas Dibuat"
        actions={<button className="btn btn-primary" onClick={() => navigate('/kader/beranda')}>Kembali ke beranda</button>}
      >
        <p>Tugas baru berhasil ditambahkan ke daftar tugas hari ini.</p>
      </Modal>
    </>
  );
}
