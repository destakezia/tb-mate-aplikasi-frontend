import { useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, Check, TriangleAlert } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';

const sapaan = () => {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
};

const tanggalHariIni = () =>
  new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// Tinggi batang grafik kecil di kartu ringkasan (hiasan sesuai Figma)
const BARS = [30, 45, 40, 60, 55, 75, 65];

export default function KaderBeranda() {
  const navigate = useNavigate();
  const { data, loading, setData } = useApi(() => kader.beranda(), []);

  if (loading || !data) return <div className="empty">Memuat…</div>;
  const { profil, tugas, inbox, ringkasan, jumlahInboxBaru } = data;
  const sisa = tugas.filter((t) => !t.selesai).length;

  const toggle = async (t) => {
    setData({ ...data, tugas: tugas.map((x) => (x.id === t.id ? { ...x, selesai: !x.selesai } : x)) });
    await kader.setTugasSelesai(t.id, !t.selesai);
  };

  return (
    <>
      <section className="home-hero kader-hero">
        <div className="row-between" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="date">{tanggalHariIni()}</div>
            <h1>{sapaan()}, <span>{profil.nama.split(' ')[0]}</span></h1>
            <div className="sub">Kader TB {profil.instansi}</div>
          </div>
          <button className="bell" aria-label="Inbox urgensi" onClick={() => navigate('/kader/inbox')}>
            <Bell size={18} />
            {jumlahInboxBaru > 0 && <span className="dot" />}
          </button>
        </div>
        <div className="hero-chips">
          <div className="hero-chip yellow">
            <small>Tugas Hari Ini</small>
            <div><b>{sisa}</b> tersisa</div>
          </div>
          <button className="hero-chip red" onClick={() => navigate('/kader/inbox')}>
            <small>Butuh Tindak Lanjut</small>
            <div><b>{jumlahInboxBaru}</b> baru</div>
          </button>
        </div>
      </section>

      <div className="content home-body">
        <div className="card">
          <h2 className="card-title">Ringkasan Pasien Dampingan</h2>
          <div className="ringkasan" onClick={() => navigate('/kader/pasien')} role="button" tabIndex={0}>
            <div>
              <b className="total">{ringkasan.total}</b>
              <span className="xs muted">Total pasien didampingi</span>
            </div>
            <div className="bars" aria-hidden="true">{BARS.map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>
          </div>
          <div className="sum-tiles">
            <div className="t-normal"><b>{ringkasan.normal}</b><span>Normal</span></div>
            <div className="t-perhatian"><b>{ringkasan.perhatian}</b><span>Perhatian</span></div>
            <div className="t-prioritas"><b>{ringkasan.prioritas}</b><span>Prioritas</span></div>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Tugas Hari Ini</h2>
          <ul className="tasks">
            {tugas.map((t) => (
              <li key={t.id} className={t.selesai ? 'done' : ''}>
                <button className="check" aria-label={t.selesai ? 'Tandai belum selesai' : 'Tandai selesai'} onClick={() => toggle(t)}>
                  {t.selesai && <Check size={11} strokeWidth={3} />}
                </button>
                <button className="task-body" onClick={() => navigate(`/kader/tugas/${t.id}`)}>{t.judul}</button>
                <span className="jam">{t.jam}</span>
              </li>
            ))}
          </ul>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => navigate('/kader/tugas/baru')}>Tambah tugas baru</button>
        </div>

        <div className="card">
          <div className="row-between">
            <h2 className="card-title" style={{ margin: 0 }}>Inbox Urgensi</h2>
            <button className="link-sm" onClick={() => navigate('/kader/inbox')}>Lihat semua <ChevronRight size={14} /></button>
          </div>
          <div className="stack" style={{ marginTop: 10 }}>
            {inbox.map((i) => <InboxItem key={i.id} item={i} />)}
          </div>
        </div>
      </div>
    </>
  );
}

const BTN = { darurat: 'btn-red', sedang: 'btn-olive', ringan: 'btn-primary' };

export function InboxItem({ item }) {
  const navigate = useNavigate();
  return (
    <div className={`inbox-item t-${item.tingkat}`}>
      <span className="ib-ic"><TriangleAlert size={14} /></span>
      <div style={{ flex: 1 }}>
        <div className="row-between">
          <b className="ib-name">{item.nama}</b>
          <span className="xs text-2">{item.jam}</span>
        </div>
        <p className="ib-text">{item.isi}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className={`btn btn-sm ${BTN[item.tingkat]}`} onClick={() => navigate(`/kader/panggilan/${item.pasienId}`)}>Hubungi Pasien</button>
        </div>
      </div>
    </div>
  );
}
