import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, UserPlus, UserRound, Volume2, Video, VideoOff, Mic, MicOff, PhoneOff, Siren } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import Modal from '../../components/Modal.jsx';
import '../../styles/kader.css';

/**
 * Layar panggilan ke pasien.
 * Catatan backend: panggilan sungguhan butuh layanan WebRTC / pihak ketiga (mis. Jitsi, Agora).
 */
const UNDANGAN = ['dr. Ratna Indah (Faskes)', 'Keluarga pasien'];

export default function Panggilan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: p } = useApi(() => kader.pasienDetail(id), [id]);
  const [detik, setDetik] = useState(0);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [speaker, setSpeaker] = useState(true);
  const [selesai, setSelesai] = useState(false);
  const [undang, setUndang] = useState(false);
  const [peserta, setPeserta] = useState([]);

  useEffect(() => {
    if (selesai) return undefined;
    const t = setInterval(() => setDetik((d) => d + 1), 1000);
    return () => clearInterval(t);
  }, [selesai]);

  const mmss = `${String(Math.floor(detik / 60)).padStart(2, '0')}:${String(detik % 60).padStart(2, '0')}`;

  return (
    <div className="call">
      <div className="call-top">
        <button aria-label="Kembali" onClick={() => setSelesai(true)}><ArrowLeft size={20} /></button>
        <button aria-label="Tambah peserta" onClick={() => setUndang(true)}><UserPlus size={20} /></button>
      </div>
      <div className="call-info">
        <h1>{p?.nama || '…'}</h1>
        <span>{mmss}</span>
        {peserta.length > 0 && <small className="call-guest">+ {peserta.join(', ')}</small>}
      </div>
      <div className="call-avatar"><UserRound size={64} /></div>
      <div className="call-actions">
        <button className={speaker ? 'on' : ''} aria-label="Speaker" onClick={() => setSpeaker(!speaker)}><Volume2 size={20} /></button>
        <button className={cam ? 'on' : ''} aria-label="Kamera" onClick={() => setCam(!cam)}>{cam ? <Video size={20} /> : <VideoOff size={20} />}</button>
        <button className={mic ? 'on' : ''} aria-label="Mikrofon" onClick={() => setMic(!mic)}>{mic ? <Mic size={20} /> : <MicOff size={20} />}</button>
        <button className="end" aria-label="Akhiri panggilan" onClick={() => setSelesai(true)}><PhoneOff size={20} /></button>
      </div>

      <Modal
        open={undang}
        closable
        onClose={() => setUndang(false)}
        title="Tambah Peserta"
        actions={UNDANGAN.map((u) => (
          <button key={u} className="btn btn-outline" disabled={peserta.includes(u)} onClick={() => { setPeserta([...peserta, u]); setUndang(false); }}>
            {peserta.includes(u) ? `${u} sudah bergabung` : u}
          </button>
        ))}
      >
        <p>Ajak tenaga kesehatan atau keluarga pasien bergabung dalam panggilan ini.</p>
      </Modal>

      <Modal
        open={selesai}
        tone="red"
        icon={<Siren size={40} color="var(--red)" />}
        title="Lapor Follow-Up"
        actions={
          <>
            <button className="btn btn-red" onClick={() => navigate(`/kader/follow-up?pasien=${id}`, { replace: true })}>Isi laporan hasil follow-up</button>
            <button className="btn btn-outline btn-outline-red" onClick={() => navigate('/kader/beranda', { replace: true })}>Kembali ke beranda</button>
          </>
        }
      >
        <p>Catat hasil follow-up kamu terhadap pasien, pastikan setiap detail yang diceritakan oleh pasien terdokumentasi</p>
      </Modal>
    </div>
  );
}
