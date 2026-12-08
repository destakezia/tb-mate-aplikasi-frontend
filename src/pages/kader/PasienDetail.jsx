import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, MessageCircle, Building2, CalendarClock, MapPin, Clock, Image as ImageIcon } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import Kalender from '../../components/Kalender.jsx';
import Ornament from '../../components/Ornament.jsx';
import { TingkatBadge, STATUS_LABEL } from '../../components/kader/Badges.jsx';
import { inisial } from '../../utils/tanggal.js';

const TABS = ['Kepatuhan Obat', 'Keluhan TB', 'Jadwal Faskes', 'Follow-up'];
const RIWAYAT_CLS = { diminum: 'text-primary', terlewat: 'text-red', menunggu: 'text-yellow' };

export default function PasienDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: p, loading } = useApi(() => kader.pasienDetail(id), [id]);
  const [tab, setTab] = useState(0);

  if (loading) return <div className="empty">Memuat…</div>;
  if (!p?.nama) return <div className="empty">Pasien tidak ditemukan.</div>;

  return (
    <>
      <section className={`detail-hero h-${p.status}`}>
        <Ornament />
        <button className="hero-back" aria-label="Kembali" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <div className="row-gap" style={{ position: 'relative' }}>
          <span className="avatar avatar-lg">{inisial(p.nama)}</span>
          <div style={{ flex: 1 }}>
            <h1>{p.nama}</h1>
            <div className="xs" style={{ opacity: 0.9 }}>{p.id} | {p.usia}th | {p.gender}</div>
            <div className="row-gap" style={{ marginTop: 6, flexWrap: 'wrap' }}>
              <span className="hero-tag">{STATUS_LABEL[p.status]}</span>
              <span className="hero-tag"><Building2 size={10} /> {p.faskes}</span>
            </div>
          </div>
          <div className="stack" style={{ gap: 6 }}>
            <button className="hero-icon" aria-label="Telepon" onClick={() => navigate(`/kader/panggilan/${p.id}`)}><Phone size={16} /></button>
            <a className="hero-icon" aria-label="Chat WhatsApp" href={`https://wa.me/${p.telepon}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /></a>
          </div>
        </div>
      </section>

      <div className="content" style={{ marginTop: -28 }}>
        <div className="card stats3">
          <div><b>{p.kepatuhan}%</b><span>Kepatuhan</span></div>
          <div><b>{p.hariKe}/{p.totalHari}</b><span>Hari Selesai</span></div>
          <div><b>{p.konfirmasiTerakhir}</b><span>Terakhir</span></div>
        </div>

        <div className="tabs" role="tablist">
          {TABS.map((t, i) => (
            <button key={t} role="tab" aria-selected={tab === i} className={tab === i ? 'active' : ''} onClick={() => setTab(i)}>{t}</button>
          ))}
        </div>

        {tab === 0 && (
          <>
            <div className="card">
              <h2 className="card-title">Statistik Kepatuhan</h2>
              <div className="stats3 flat">
                <div><b>{p.statistik.totalDiminum}</b><span>Total Diminum</span></div>
                <div><b className="text-red">{p.statistik.terlewat}</b><span>Terlewat</span></div>
                <div><b>{p.statistik.kepatuhan}%</b><span>Kepatuhan</span></div>
              </div>
            </div>
            <div className="card"><Kalender {...p.kalender} /></div>
            <div className="card">
              <h2 className="card-title">Riwayat Minum Obat</h2>
              <ul className="timeline">
                {p.riwayatMinum.map((r) => (
                  <li key={r.tanggal} className={`tl-${r.status}`}>
                    <b className="small">{r.tanggal}</b>
                    <span className={`xs ${RIWAYAT_CLS[r.status]}`}>{r.keterangan}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {tab === 1 && (
          <div className="stack">
            {p.keluhan.map((k) => (
              <div key={k.id} className="card">
                <div className="row-between">
                  <div><b className="small">Keluhan TB</b><div className="xs muted">{k.tanggal} • {k.jam}</div></div>
                  <TingkatBadge tingkat={k.tingkat === 'Berat' ? 'darurat' : k.tingkat.toLowerCase()} />
                </div>
                <div className="chips" style={{ margin: '10px 0' }}>{k.keluhan.map((x) => <span key={x} className="chip">{x}</span>)}</div>
                <p className="card-sub">{k.catatan}</p>
                <div className="foto-ph"><ImageIcon size={18} /> Foto kondisi</div>
              </div>
            ))}
          </div>
        )}

        {tab === 2 && (
          <>
            <div className="card"><Kalender bulan={p.jadwalFaskes.bulan} tahun={p.jadwalFaskes.tahun} status={{ [p.jadwalFaskes.tanggalKontrol]: 'kontrol' }} legend={false} /></div>
            <div className="card kontrol-card">
              <div className="row-between">
                <h2 className="card-title" style={{ margin: 0 }}>Jadwal Kontrol & Ambil Obat</h2>
                <span className="badge badge-yellow">{p.jadwalFaskes.sisaHari} hari lagi</span>
              </div>
              <div className="info-row"><span className="icon-box"><CalendarClock size={16} /></span><div><b>{p.jadwalFaskes.tanggal}</b><small>{p.jadwalFaskes.jam}</small></div></div>
              <div className="info-row"><span className="icon-box"><MapPin size={16} /></span><div><b>{p.jadwalFaskes.lokasi}</b><small>{p.jadwalFaskes.detailLokasi}</small></div></div>
            </div>
          </>
        )}

        {tab === 3 && (
          <div className="stack">
            {p.followUp.length === 0 && <div className="empty">Belum ada laporan follow-up.</div>}
            {p.followUp.map((f) => (
              <div key={f.id} className="card">
                <div className="row-gap xs muted"><Clock size={12} /> {f.jam}, {f.tanggal}</div>
                <p className="card-sub" style={{ marginTop: 8 }}>{f.catatan}</p>
                {f.foto ? <img className="foto-img" src={f.foto} alt="Foto kondisi pasien" /> : <div className="foto-ph"><ImageIcon size={18} /> Tidak ada foto</div>}
              </div>
            ))}
            <button className="btn btn-primary" onClick={() => navigate(`/kader/follow-up?pasien=${p.id}`)}>Lapor hasil follow-up</button>
          </div>
        )}
      </div>
    </>
  );
}
