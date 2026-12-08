import { useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, Plus, Check, Phone, Siren, ListTodo, MapPin } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import Ornament from '../../components/Ornament.jsx';
import { TingkatBadge } from '../../components/kader/Badges.jsx';

const sapaan = () => {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
};

export default function KaderBeranda() {
  const navigate = useNavigate();
  const { data, loading, setData } = useApi(() => kader.beranda(), []);

  if (loading || !data) return <div className="empty">Memuat…</div>;
  const { profil, tugas, inbox, ringkasan, jumlahInboxBaru } = data;
  const sisa = tugas.filter((t) => !t.selesai).length;
  const max = Math.max(ringkasan.normal, ringkasan.perhatian, ringkasan.prioritas, 1);

  const toggle = async (t) => {
    setData({ ...data, tugas: tugas.map((x) => (x.id === t.id ? { ...x, selesai: !x.selesai } : x)) });
    await kader.setTugasSelesai(t.id, !t.selesai);
  };

  return (
    <>
      <section className="home-hero kader-hero">
        <Ornament />
        <div className="row-between">
          <div>
            <div className="date">Kader TB {profil.instansi}</div>
            <h1>{sapaan()}, <span>{profil.nama.split(' ')[0]}</span></h1>
          </div>
          <button className="bell" aria-label="Inbox urgensi" onClick={() => navigate('/kader/inbox')}>
            <Bell size={18} />
            {jumlahInboxBaru > 0 && <span className="dot" />}
          </button>
        </div>
        <div className="hero-chips">
          <div className="hero-chip yellow">
            <ListTodo size={16} />
            <div><b>Tugas Hari Ini</b><small>{sisa} tersisa</small></div>
          </div>
          <button className="hero-chip red" onClick={() => navigate('/kader/inbox')}>
            <Siren size={16} />
            <div><b>Butuh Tindak Lanjut</b><small>{jumlahInboxBaru} baru</small></div>
          </button>
        </div>
      </section>

      <div className="content home-body">
        <div className="card">
          <div className="row-between">
            <h2 className="card-title" style={{ margin: 0 }}>Ringkasan Pasien Dampingan</h2>
            <button className="link-sm" onClick={() => navigate('/kader/pasien')}>Lihat <ChevronRight size={14} /></button>
          </div>
          <div className="ringkasan">
            <div className="total" style={{ background: `conic-gradient(var(--primary) 0 ${(ringkasan.normal / ringkasan.total) * 100}%, var(--yellow) 0 ${((ringkasan.normal + ringkasan.perhatian) / ringkasan.total) * 100}%, var(--red) 0 100%)` }}><b>{ringkasan.total}</b><span>Total pasien</span></div>
            <div className="mini-bars">
              {[
                ['Normal', ringkasan.normal, 'var(--primary)'],
                ['Perhatian', ringkasan.perhatian, 'var(--yellow)'],
                ['Prioritas', ringkasan.prioritas, 'var(--red)'],
              ].map(([label, n, c]) => (
                <div key={label} className="mb">
                  <div className="col"><i style={{ height: `${(n / max) * 100}%`, background: c }} /></div>
                  <b>{n}</b>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Tugas Hari Ini</h2>
          <ul className="tasks">
            {tugas.map((t) => (
              <li key={t.id} className={t.selesai ? 'done' : ''}>
                <button className="check" aria-label={t.selesai ? 'Tandai belum selesai' : 'Tandai selesai'} onClick={() => toggle(t)}>
                  {t.selesai && <Check size={12} strokeWidth={3} />}
                </button>
                <button className="task-body" onClick={() => navigate(`/kader/tugas/${t.id}`)}>
                  <span className="jam">{t.jam}</span>
                  <span className="judul">{t.judul}</span>
                  {t.lokasi && <span className="lok"><MapPin size={11} /> {t.lokasi}</span>}
                </button>
                <ChevronRight size={16} className="muted" />
              </li>
            ))}
          </ul>
          <button className="btn btn-outline btn-dashed" onClick={() => navigate('/kader/tugas/baru')}>
            <Plus size={16} /> Tambah tugas baru
          </button>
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

export function InboxItem({ item }) {
  const navigate = useNavigate();
  return (
    <div className={`inbox-item t-${item.tingkat}`}>
      <div className="row-between">
        <div className="bold small">{item.nama}</div>
        <div className="row-gap">
          <TingkatBadge tingkat={item.tingkat} />
          <span className="xs muted">{item.jam}</span>
        </div>
      </div>
      <div className="xs bold" style={{ marginTop: 6 }}>{item.judul}</div>
      <p className="xs muted" style={{ margin: '2px 0 10px' }}>{item.isi}</p>
      <button className={`btn btn-sm ${item.tingkat === 'darurat' ? 'btn-red' : item.tingkat === 'sedang' ? 'btn-yellow' : 'btn-primary'}`} onClick={() => navigate(`/kader/panggilan/${item.pasienId}`)}>
        <Phone size={14} /> Hubungi Pasien
      </button>
    </div>
  );
}
