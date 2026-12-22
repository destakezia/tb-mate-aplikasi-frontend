import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Pill, AlertCircle, Hospital, CalendarCheck, Upload } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import Kalender from '../../components/Kalender.jsx';
import Modal from '../../components/Modal.jsx';
import VideoRecorder from '../../components/VideoRecorder.jsx';
import { pengobatan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/pengobatan.css';

export default function Pengobatan() {
  const navigate = useNavigate();
  const { data, loading, reload } = useApi(() => pengobatan.get(), []);
  const [video, setVideo] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [rekamAktif, setRekamAktif] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sukses, setSukses] = useState(null);

  useEffect(() => () => videoUrl && URL.revokeObjectURL(videoUrl), [videoUrl]);

  const simpanVideo = (f) => {
    if (!f) return;
    setError('');
    setVideo(f);
    setVideoUrl(URL.createObjectURL(f));
    setRekamAktif(false);
  };

  const pilihVideo = (e) => {
    simpanVideo(e.target.files?.[0]);
    e.target.value = '';
  };

  const konfirmasi = async () => {
    setError('');
    setSending(true);
    try {
      const res = await pengobatan.konfirmasiMinum(video);
      setSukses(res.streakHari);
      setVideo(null);
      setVideoUrl(null);
    } catch (err) {
      setError(err?.message || 'Gagal mengirim video konfirmasi. Silakan coba lagi.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <TopBar title="Pengobatan" />
      <div className="content">
        {loading || !data ? (
          <div className="card empty">Memuat data…</div>
        ) : (
          <>
            <section className="card">
              <h2 className="card-title" style={{ marginBottom: 6 }}>Konfirmasi Minum Obat</h2>
              <span className="badge badge-green"><Pill size={12} /> {data.konfirmasi.obat}</span>

              {data.konfirmasi.sudahKonfirmasi ? (
                <div className="upload-box" style={{ cursor: 'default', borderStyle: 'solid', background: 'var(--primary-soft)' }}>
                  <CalendarCheck size={22} />
                  Dosis hari ini sudah dikonfirmasi
                </div>
              ) : videoUrl ? (
                <div className="video-preview">
                  <video src={videoUrl} controls playsInline />
                  <button className="remove" onClick={() => { setVideo(null); setVideoUrl(null); }}>Hapus</button>
                </div>
              ) : rekamAktif ? (
                <VideoRecorder onRecorded={simpanVideo} onCancel={() => setRekamAktif(false)} />
              ) : (
                <>
                  <button type="button" className="upload-box upload-box-btn" onClick={() => { setError(''); setRekamAktif(true); }}>
                    <Camera size={20} />
                    Ambil video minum obat
                    <small>Rekam langsung lewat kamera</small>
                  </button>
                  <label className="upload-alt">
                    <Upload size={13} />
                    Atau pilih video dari galeri / kamera HP
                    <input type="file" accept="video/*" capture="user" onChange={pilihVideo} />
                  </label>
                </>
              )}

              {error && <p className="pengobatan-error">{error}</p>}

              {!data.konfirmasi.sudahKonfirmasi && (
                <button className="btn btn-primary" disabled={!video || sending} onClick={konfirmasi}>
                  {sending ? 'Mengirim…' : 'Sudah minum obat'}
                </button>
              )}
            </section>

            <section className="card">
              <h2 className="card-title">Kalender Kepatuhan</h2>
              <Kalender {...data.kalender} />
              <button className="btn btn-primary" onClick={() => navigate('/pasien/pengobatan/kalender')}>Lihat detail</button>
            </section>

            <section className="card">
              <h2 className="card-title">Kontrol dan Pengambilan Obat Berikutnya</h2>
              {data.kontrol.stokHampirHabis && (
                <div className="alert-red">
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <div>
                    <b>Stok Hampir Habis</b>
                    <p>Segera kontrol dan ambil obat berikutnya agar pengobatanmu tidak terputus, ambil obat sesuai jadwal di bawah berikut</p>
                  </div>
                </div>
              )}
              <div className="kontrol-date">
                <span className="icon-box"><Hospital size={18} /></span>
                <div style={{ flex: 1 }}>
                  <b>{data.kontrol.tanggal}</b>
                  <span>{data.kontrol.jam}</span>
                </div>
                <span className="badge badge-yellow">{data.kontrol.sisaHari} hari lagi</span>
              </div>
              <div className="lokasi">
                <small>Lokasi Pengambilan</small>
                <b>{data.kontrol.lokasi}</b>
                <small>{data.kontrol.detailLokasi}</small>
              </div>
            </section>
          </>
        )}
      </div>

      <Modal
        open={sukses !== null}
        icon={<CalendarCheck size={44} color="var(--primary)" strokeWidth={1.6} />}
        title="Dosis Selesai!"
        actions={
          <button className="btn btn-primary" onClick={() => { setSukses(null); reload(); }}>
            Kembali
          </button>
        }
      >
        <p>
          Kamu berhasil mempertahankan <b className="text-primary">{sukses} Hari Rutin</b> tanpa putus. Satu langkah lebih dekat menuju sembuh total.
        </p>
      </Modal>
    </>
  );
}
