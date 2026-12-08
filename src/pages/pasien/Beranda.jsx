import Ornament from '../../components/Ornament.jsx';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Clock, Smile, Meh, Frown, BellRing } from 'lucide-react';
import { beranda } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import JadwalObat from '../../components/JadwalObat.jsx';
import Modal from '../../components/Modal.jsx';
import Alarm from '../../components/Alarm.jsx';
import '../../styles/beranda.css';

const MOODS = [
  { id: 'sehat', label: 'Sehat Bugar', Icon: Smile, cls: 'sel-sehat' },
  { id: 'kurang_sehat', label: 'Kurang Sehat', Icon: Meh, cls: 'sel-kurang' },
  { id: 'buruk', label: 'Buruk/Darurat', Icon: Frown, cls: 'sel-buruk' },
];

const MOOD_POPUP = {
  sehat: {
    tone: 'green', Icon: Smile, color: 'var(--primary)', title: 'Senang Mendengarnya!',
    text: 'Kabar yang luar biasa! Tetap jaga pola hidup sehat dan jangan lupa untuk meminum obat sesuai jadwal hari ini, ya.',
    btn: 'Kembali ke beranda', btnCls: 'btn-primary',
  },
  kurang_sehat: {
    tone: 'yellow', Icon: Meh, color: '#9a7b06', title: 'Apa yang kamu rasakan?',
    text: 'Laporkan keluhanmu hari ini agar kami dapat memberikan bantuan dan penanganan yang tepat.',
    btn: 'Laporkan keluhan TB', btnCls: 'btn-yellow',
  },
  buruk: {
    tone: 'red', Icon: Frown, color: 'var(--red)', title: 'Apa yang kamu rasakan?',
    text: 'Laporkan keluhanmu hari ini agar kami dapat memberikan bantuan dan penanganan yang tepat.',
    btn: 'Laporkan keluhan TB', btnCls: 'btn-red',
  },
};

const tanggalHariIni = () =>
  new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

const sapaan = () => {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
};

export default function Beranda() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, loading } = useApi(() => beranda.get(), []);
  const [mood, setMood] = useState(null);
  const [popup, setPopup] = useState(null);
  const [alarm, setAlarm] = useState(null);

  const pilihMood = async (id) => {
    setMood(id);
    setPopup(id);
    await beranda.kirimKondisi(id);
  };

  const p = popup && MOOD_POPUP[popup];
  const namaDepan = (user?.nama || 'Pasien').split(' ')[0];

  return (
    <>
      <section className="home-hero">
        <Ornament />
        <div className="row-between">
          <div>
            <div className="date">{tanggalHariIni()}</div>
            <h1>{sapaan()}, <span>{namaDepan}</span></h1>
          </div>
          <button className="bell" aria-label="Notifikasi" onClick={() => navigate('/pasien/notifikasi')}>
            <Bell size={18} />
            {data?.adaNotifikasiBaru && <span className="dot" />}
          </button>
        </div>

        <div className="mood">
          <p>Bagaimana kondisimu hari ini?</p>
          <div className="opts">
            {MOODS.map(({ id, label, Icon, cls }) => (
              <button key={id} className={mood === id ? cls : ''} onClick={() => pilihMood(id)} aria-pressed={mood === id}>
                <Icon size={20} strokeWidth={1.6} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="content home-body">
        {loading || !data ? (
          <div className="card empty">Memuat data…</div>
        ) : (
          <>
            <div className="card reminder">
              <div className="row-between">
                <div className="head">
                  <span className="ic"><Clock size={14} /></span> Reminder Dosis
                </div>
                <button className="link-sm" style={{ color: '#fff' }} onClick={() => setAlarm('yellow')} title="Coba tampilan alarm">
                  <BellRing size={14} /> Tes alarm
                </button>
              </div>
              <div className="time">{data.reminder.jam}<small>WIB</small></div>
              <div className="drug">{data.reminder.obat}</div>
              <div className="rule">{data.reminder.aturan}</div>
            </div>

            <div className="card">
              <div className="row-between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <h2 className="card-title" style={{ marginBottom: 6 }}>Progress Pengobatan</h2>
                  <span className="badge badge-green">● {data.progres.faseAktif}</span>
                </div>
                <div className="progress-pct">{data.progres.persen}%<small>selesai</small></div>
              </div>
              <div className="bar"><div style={{ width: `${data.progres.persen}%` }} /></div>
              <div className="row-between xs muted">
                <span>Mulai: {new Date(data.progres.tanggalMulai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                <span>{data.progres.hariBerjalan} / {data.progres.totalHari} hari</span>
              </div>
              <div className="phases">
                {data.progres.fase.map((f) => (
                  <div className="phase" key={f.nama}>
                    <b>{f.nama}</b>
                    <span className="dur">{f.durasi}</span>
                    {f.status === 'selesai' ? (
                      <span className="badge badge-solid" style={{ display: 'inline-flex', margin: 0 }}>Selesai</span>
                    ) : (
                      <span className="badge badge-yellow-solid" style={{ display: 'inline-flex', margin: 0 }}>Sedang Berjalan</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h2 className="card-title">Jadwal Minum Obat Hari Ini</h2>
              <JadwalObat jadwal={data.jadwal} aktifIndex={0} />
            </div>
          </>
        )}
      </div>

      <Modal
        open={!!p}
        tone={p?.tone}
        closable
        onClose={() => setPopup(null)}
        icon={p && <p.Icon size={44} color={p.color} strokeWidth={1.6} />}
        title={p?.title}
        actions={
          p && (
            <button
              className={`btn ${p.btnCls}`}
              onClick={() => {
                setPopup(null);
                if (popup !== 'sehat') navigate('/pasien/kesehatan/lapor');
              }}
            >
              {p.btn}
            </button>
          )
        }
      >
        <p>{p?.text}</p>
      </Modal>

      {alarm && (
        <Alarm
          tone={alarm}
          jam={alarm === 'yellow' ? '06.45' : '07:00'}
          onClose={() => setAlarm(alarm === 'yellow' ? 'red' : null)}
        />
      )}
    </>
  );
}
