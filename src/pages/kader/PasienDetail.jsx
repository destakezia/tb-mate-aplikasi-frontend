import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, MessageSquare, CalendarDays, MapPin, Clock, Image as ImageIcon } from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import Kalender from '../../components/Kalender.jsx';
import { TingkatBadge, STATUS_LABEL, StatusKasusBadge } from '../../components/kader/Badges.jsx';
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
        <div className="row-between">
          <button className="hero-back" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Pasien</button>
          <div className="row-gap" style={{ gap: 6 }}>
            <button className="hero-icon" aria-label="Telepon" onClick={() => navigate(`/kader/panggilan/${p.id}`)}><Phone size={14} /></button>
            <a className="hero-icon" aria-label="Chat WhatsApp" href={`https://wa.me/${p.telepon}`} target="_blank" rel="noreferrer"><MessageSquare size={14} /></a>
          </div>
        </div>
        <div className="hero-center">
          <span className="hero-avatar">{inisial(p.nama)}</span>
          <h1>{p.nama}</h1>
          <div className="xs">{p.id} | {p.usia} th | {p.gender}</div>
          <div className="row-gap" style={{ justifyContent: 'center', marginTop: 8 }}>
            <span className="hero-tag light">{STATUS_LABEL[p.status]}</span>
            <span className="hero-tag">{p.faskes}</span>
          </div>
        </div>
        <div className="hero-stats">
          <div><b>{p.kepatuhan}%</b><span>Kepatuhan</span></div>
          <div><b>{p.hariKe}/{p.totalHari}</b><span>Hari Selesai</span></div>
          <div><b>{p.konfirmasiTerakhir}</b><span>Terakhir</span></div>
        </div>
      </section>

      <div className="line-tabs" role="tablist">
        {TABS.map((t, i) => (
          <button key={t} role="tab" aria-selected={tab === i} className={tab === i ? 'active' : ''} onClick={() => setTab(i)}>{t}</button>
        ))}
      </div>

      <div className="content">
        {p.aksesDibatasi && (
          <div className="card" role="status" style={{ borderLeft: '4px solid var(--yellow)' }}>
            <b>Akses data dibatasi</b>
            <p className="xs" style={{ marginTop: 4 }}>
              {p.keteranganAkses || 'Pasien membatasi akses data pengobatan untuk pendamping.'} Kepatuhan dan keluhan tidak ditampilkan.
            </p>
          </div>
        )}
        {tab === 0 && (
          <>
            <div className="card">
              <h2 className="card-title">Statistik Kepatuhan</h2>
              <div className="stat-tiles">
                <div className="t-green"><b>{p.statistik.totalDiminum}</b><small>dosis</small><span>Total Diminum</span></div>
                <div className="t-red"><b>{p.statistik.terlewat}</b><small>dosis</small><span>Terlewat</span></div>
                <div className="t-red"><b>{p.statistik.kepatuhan}%</b><small>bulan ini</small><span>Kepatuhan</span></div>
              </div>
            </div>
            <div className="card">
              <h2 className="card-title">Kalender Kepatuhan</h2>
              <Kalender {...p.kalender} />
            </div>
            <div className="card">
              <h2 className="card-title">Riwayat Minum Obat</h2>
              <div className="stack">
                {p.riwayatMinum.length === 0 && <div className="empty">Belum ada riwayat minum obat.</div>}
                {p.riwayatMinum.map((r) => (
                  <div key={r.tanggal} className={`riwayat-row r-${r.status}`}>
                    <b className="small">{r.tanggal}</b>
                    <span className={`xs ${RIWAYAT_CLS[r.status]}`}>{r.keterangan}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 1 && p.keluhan.length === 0 && <div className="empty">Belum ada laporan keluhan.</div>}
        {tab === 1 && p.keluhan.map((k) => (
          <div key={k.id} className="card">
            <div className="row-between" style={{ alignItems: 'flex-start' }}>
              <div><b className="card-title" style={{ margin: 0 }}>Keluhan TB</b><div className="xs muted">{k.tanggal} | {k.jam}</div></div>
              <TingkatBadge tingkat={k.tingkat === 'Berat' ? 'darurat' : k.tingkat.toLowerCase()} />
            </div>
            <hr className="sep" />
            <div className="field-label">Keluhan</div>
            <div className="chips">{k.keluhan.map((x) => <span key={x} className="chip chip-teal">{x}</span>)}</div>
            <div className="field-label">Catatan tambahan</div>
            <p className="small" style={{ margin: 0 }}>{k.catatan}</p>
            <div className="field-label">Foto kondisi fisik</div>
            {k.foto ? <img className="foto-img" src={k.foto} alt="Foto kondisi" /> : <div className="foto-ph"><ImageIcon size={18} /></div>}
          </div>
        ))}

        {tab === 2 && (
          <>
            <div className="card">
              <h2 className="card-title">Kalender Faskes</h2>
              <Kalender bulan={p.jadwalFaskes.bulan} tahun={p.jadwalFaskes.tahun} status={{ [p.jadwalFaskes.tanggalKontrol]: 'kontrol' }} legend={[['Jadwal Faskes', 'var(--yellow)']]} />
            </div>
            <div className="card">
              <div className="row-between">
                <h2 className="card-title" style={{ margin: 0 }}>Jadwal Kontrol & Ambil Obat</h2>
              </div>
              <div className="info-row">
                <span className="icon-box"><CalendarDays size={16} /></span>
                <div style={{ flex: 1 }}><b>{p.jadwalFaskes.tanggal}</b><small>{p.jadwalFaskes.jam}</small></div>
                <span className="badge badge-yellow">{p.jadwalFaskes.sisaHari} hari lagi</span>
              </div>
              <div className="info-row">
                <span className="icon-box"><MapPin size={16} /></span>
                <div><small>Lokasi Pengambilan</small><b>{p.jadwalFaskes.lokasi}</b><small>{p.jadwalFaskes.detailLokasi}</small></div>
              </div>
            </div>
          </>
        )}

        {tab === 3 && (p.followUp.length === 0 ? <div className="empty">Belum ada laporan follow-up.</div> : p.followUp.map((f) => (
          <div key={f.id} className="card">
            <div className="row-between"><div className="field-label" style={{ marginTop: 0 }}>Waktu Follow-Up</div><StatusKasusBadge status={f.status} /></div>
            <div className="row-gap small"><Clock size={14} /> {f.jam}</div>
            <div className="row-gap small" style={{ marginTop: 4 }}><CalendarDays size={14} /> {f.tanggal}</div>
            <div className="field-label">Catatan Follow-Up</div>
            <p className="small" style={{ margin: 0 }}>{f.catatan}</p>
            <div className="field-label">Foto kondisi fisik</div>
            {f.foto ? <img className="foto-img" src={f.foto} alt="Foto kondisi pasien" /> : <div className="foto-ph"><ImageIcon size={18} /></div>}
          </div>
        )))}
      </div>
    </>
  );
}
