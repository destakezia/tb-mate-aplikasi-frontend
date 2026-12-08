import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import Modal from '../../components/Modal.jsx';
import { dukungan } from '../../services/api.js';
import '../../styles/dukungan.css';

export default function PostingCerita() {
  const navigate = useNavigate();
  const [isi, setIsi] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    setSending(true);
    await dukungan.postingCerita(isi.trim());
    setSending(false);
    setDone(true);
  };

  return (
    <>
      <TopBar title="Posting Cerita" back />
      <div className="content">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 380 }}>
          <div className="story" style={{ flex: 1 }}>
            <span className="avatar">A</span>
            <textarea
              className="textarea"
              style={{ border: 0, background: 'transparent', padding: '6px 0', minHeight: 300 }}
              placeholder="Ceritakan cerita mu…"
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              aria-label="Isi cerita"
            />
          </div>
          <p className="xs muted" style={{ margin: 0 }}>Ceritamu akan diposting secara anonim.</p>
          <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }} disabled={!isi.trim() || sending} onClick={submit}>
            {sending ? 'Memposting…' : 'Posting cerita'}
          </button>
        </div>
      </div>

      <Modal
        open={done}
        icon={<CircleCheck size={48} color="var(--primary)" strokeWidth={1.6} />}
        title="Cerita Diposting"
        actions={
          <>
            <button className="btn btn-primary" onClick={() => navigate('/pasien/beranda', { replace: true })}>Kembali ke beranda</button>
            <button className="btn btn-outline" onClick={() => navigate('/pasien/dukungan/forum', { replace: true })}>Lihat cerita lainnya</button>
          </>
        }
      >
        <p>Cerita yang kamu buat berhasil diposting dan siap dibaca oleh pengguna lain</p>
      </Modal>
    </>
  );
}
