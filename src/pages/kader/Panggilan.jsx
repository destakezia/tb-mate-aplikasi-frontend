import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Volume2, Camera, CameraOff, Mic, MicOff, PhoneOff, Siren } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import Modal from '../../components/Modal.jsx';
import { inisial } from '../../utils/tanggal.js';
import '../../styles/kader.css';

/**
 * Layar panggilan video ke pasien.
 * Catatan backend: panggilan sungguhan butuh layanan WebRTC / pihak ketiga (mis. Jitsi, Agora).
 * Untuk sekarang tombol "Hubungi" juga bisa diarahkan ke WhatsApp memakai nomor `telepon` pasien.
 */
export default function Panggilan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: p } = useApi(() => kader.pasienDetail(id), [id]);
  const [detik, setDetik] = useState(0);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [speaker, setSpeaker] = useState(true);
  const [selesai, setSelesai] = useState(false);

  useEffect(() => {
    if (selesai) return undefined;
    const t = setInterval(() => setDetik((d) => d + 1), 1000);
    return () => clearInterval(t);
  }, [selesai]);

  const mmss = `${String(Math.floor(detik / 60)).padStart(2, '0')}:${String(detik % 60).padStart(2, '0')}`;

  return (
    <div className="call">
      <div className="call-bg" />
      <div className="call-self">{cam ? <span>Kamu</span> : <CameraOff size={18} />}</div>
      <div className="call-info">
        <div className="call-avatar">{inisial(p?.nama)}</div>
        <h1>{p?.nama || '…'}</h1>
        <span>{mmss}</span>
      </div>
      <div className="call-actions">
        <button className={speaker ? 'on' : ''} aria-label="Speaker" onClick={() => setSpeaker(!speaker)}><Volume2 size={20} /></button>
        <button className={cam ? 'on' : ''} aria-label="Kamera" onClick={() => setCam(!cam)}>{cam ? <Camera size={20} /> : <CameraOff size={20} />}</button>
        <button className={mic ? 'on' : ''} aria-label="Mikrofon" onClick={() => setMic(!mic)}>{mic ? <Mic size={20} /> : <MicOff size={20} />}</button>
        <button className="end" aria-label="Akhiri panggilan" onClick={() => setSelesai(true)}><PhoneOff size={20} /></button>
      </div>

      <Modal
        open={selesai}
        tone="red"
        icon={<span className="siren"><Siren size={28} /></span>}
        title="Lapor Follow-Up"
        actions={
          <>
            <button className="btn btn-red" onClick={() => navigate(`/kader/follow-up?pasien=${id}`, { replace: true })}>Isi laporan hasil follow-up</button>
            <button className="btn btn-outline btn-outline-red" onClick={() => navigate('/kader/beranda', { replace: true })}>Kembali ke beranda</button>
          </>
        }
      >
        <p>Catat hasil follow-up kamu terhadap pasien agar tenaga kesehatan dapat memantau kondisinya.</p>
      </Modal>
    </div>
  );
}
