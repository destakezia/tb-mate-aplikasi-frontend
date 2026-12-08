import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Plus, MapPin, Clock, Pencil, ClipboardCheck, Navigation, Bike, Footprints, CheckCircle2,
  Mic, FileText, ArrowLeft, Image as ImageIcon, ChevronRight, Square,
} from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import TopBar from '../../components/TopBar.jsx';
import Modal from '../../components/Modal.jsx';
import Kalender from '../../components/Kalender.jsx';
import Ornament from '../../components/Ornament.jsx';
import DayPicker from '../../components/kader/DayPicker.jsx';
import FotoInput from '../../components/kader/FotoInput.jsx';
import { StatusBadge } from '../../components/kader/Badges.jsx';
import { HARI_INI, formatPanjang, formatTanggal, inisial } from '../../utils/tanggal.js';
import MiniMap from './MiniMap.jsx';

const groupBy = (list) =>
  list.reduce((acc, k) => ((acc[k.tanggal] = acc[k.tanggal] || []).push(k), acc), {});

/* ---------------- Daftar kunjungan ---------------- */
export function KunjunganList() {
  const navigate = useNavigate();
  const { data, loading } = useApi(() => kader.kunjungan(), []);
  const [tab, setTab] = useState('terjadwal');
  const [catat, setCatat] = useState(null);

  const all = data || [];
  const list = all.filter((k) => k.status === (tab === 'terjadwal' ? 'terjadwal' : 'selesai'))
    .sort((a, b) => (tab === 'terjadwal' ? a.tanggal.localeCompare(b.tanggal) : b.tanggal.localeCompare(a.tanggal)));
  const status = {};
  all.forEach((k) => { status[Number(k.tanggal.slice(8))] = k.status === 'selesai' ? 'selesai' : 'terjadwal'; });
  status[Number(HARI_INI.slice(8))] = 'hari-ini';
  const groups = groupBy(list);

  return (
    <>
      <TopBar title="Kunjungan" />
      <div className="content">
        <div className="seg">
          <button className={tab === 'terjadwal' ? 'active' : ''} onClick={() => setTab('terjadwal')}>Terjadwal</button>
          <button className={tab === 'riwayat' ? 'active' : ''} onClick={() => setTab('riwayat')}>Riwayat</button>
        </div>

        {tab === 'terjadwal' && (
          <div className="card">
            <h2 className="card-title">Kalender Kunjungan</h2>
            <Kalender bulan="Agustus" tahun={2026} status={status} legend={[['Selesai', '#9aa5a4'], ['Terjadwal', 'var(--primary)'], ['Hari ini', 'var(--yellow)']]} />
            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => navigate('/kader/kunjungan/baru')}>
              <Plus size={16} /> Tambah kunjungan baru
            </button>
          </div>
        )}

        {loading && <div className="empty">Memuat…</div>}
        {!loading && list.length === 0 && <div className="empty">Belum ada kunjungan.</div>}

        {Object.entries(groups).map(([tgl, items]) => (
          <div key={tgl} className="stack">
            <div className="group-date">{formatPanjang(tgl)}</div>
            {items.map((k) => tab === 'terjadwal' ? (
              <div key={k.id} className="card visit-card">
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <div className="row-gap">
                    <span className={`avatar av-${k.prioritas}`}>{inisial(k.nama)}</span>
                    <div>
                      <b className="small">{k.nama}</b>
                      <div className="xs muted row-gap"><MapPin size={11} /> {k.alamat}</div>
                      <div className="xs muted row-gap"><Clock size={11} /> {k.jam} WIB</div>
                    </div>
                  </div>
                  <StatusBadge status={k.prioritas} />
                </div>
                <button className="map-btn" onClick={() => navigate(`/kader/kunjungan/${k.id}/navigasi`)} aria-label="Buka navigasi">
                  <MiniMap />
                  <span><Navigation size={12} /> Navigasi • {k.jarak}</span>
                </button>
                <div className="grid2">
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/kader/kunjungan/${k.id}/edit`)}><Pencil size={14} /> Edit jadwal</button>
                  <button className="btn btn-primary btn-sm" onClick={() => setCatat(k)}><ClipboardCheck size={14} /> Catat kunjungan</button>
                </div>
              </div>
            ) : (
              <div key={k.id} className="card visit-card">
                <div className="row-between">
                  <div className="row-gap">
                    <span className={`avatar av-${k.prioritas}`}>{inisial(k.nama)}</span>
                    <div><b className="small">{k.nama}</b><div className="xs muted">{k.jam} WIB • {k.alamat}</div></div>
                  </div>
                  <span className="badge badge-green">Selesai</span>
                </div>
                <div className="xs bold" style={{ marginTop: 10 }}>Kendala</div>
                <div className="chips" style={{ marginTop: 4 }}>{k.hasil?.hambatan.map((h) => <span key={h} className="chip">{h}</span>)}</div>
                <div className="xs bold" style={{ marginTop: 10 }}>Kondisi Pasien Ditemukan</div>
                <p className="card-sub">{k.hasil?.kondisi}</p>
                <button className="link-sm" style={{ marginTop: 8 }} onClick={() => navigate(`/kader/kunjungan/riwayat/${k.id}`)}>Lihat detail <ChevronRight size={14} /></button>
              </div>
            ))}
          </div>
        ))}
      </div>

      {catat && (
        <div className="sheet-backdrop" onClick={() => setCatat(null)}>
          <CatatSheet k={catat} onClose={() => setCatat(null)} />
        </div>
      )}
    </>
  );
}

/** Bottom sheet: pilih cara mencatat hasil kunjungan. */
function CatatSheet({ k, onClose }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('suara');
  return (
    <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
      <span className="sheet-handle" />
      <h2>Catat Hasil Kunjungan</h2>
      <p className="card-sub">Pilih cara mencatat hasil kunjungan ke {k.nama}.</p>
      <div className="stack" style={{ margin: '14px 0' }}>
        <button className={`opt-card ${mode === 'suara' ? 'active' : ''}`} onClick={() => setMode('suara')}>
          <span className="icon-box"><Mic size={18} /></span>
          <div><b>Cerita dengan suara</b><small>Ceritakan hasil kunjungan, formulir terisi otomatis</small></div>
        </button>
        <button className={`opt-card ${mode === 'manual' ? 'active' : ''}`} onClick={() => setMode('manual')}>
          <span className="icon-box"><FileText size={18} /></span>
          <div><b>Isi formulir manual</b><small>Ketik sendiri hasil kunjungan</small></div>
        </button>
      </div>
      <div className="grid2">
        <button className="btn btn-outline" onClick={onClose}>Kembali</button>
        <button className="btn btn-primary" onClick={() => navigate(`/kader/kunjungan/${k.id}/${mode === 'suara' ? 'rekam' : 'catat'}`)}>Lanjut catat hasil</button>
      </div>
    </div>
  );
}

/* ---------------- Tambah / edit jadwal ---------------- */
export function KunjunganForm() {
  const { id } = useParams();
  const edit = Boolean(id);
  const navigate = useNavigate();
  const { data: pasien } = useApi(() => kader.pasien(), []);
  const { data: lama } = useApi(() => (edit ? kader.kunjunganDetail(id) : Promise.resolve(null)), [id]);
  const [f, setF] = useState({ pasienId: '', tanggal: HARI_INI, jam: '09:00' });
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (lama) setF({ pasienId: lama.pasienId, tanggal: lama.tanggal, jam: lama.jam });
  }, [lama]);

  const submit = async (e) => {
    e.preventDefault();
    if (!f.pasienId || !f.jam) return setErr('Nama pasien dan jam wajib diisi.');
    setErr('');
    await kader.simpanKunjungan(f, id);
    setOk(true);
  };

  return (
    <>
      <TopBar title={edit ? 'Edit Jadwal Kunjungan' : 'Tambah Jadwal Kunjungan'} back />
      <form className="content" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="pasien">Nama Pasien<span className="req">*</span></label>
          <select id="pasien" className="input" value={f.pasienId} onChange={(e) => setF({ ...f, pasienId: e.target.value })}>
            <option value="">Pilih pasien</option>
            {pasien?.map((x) => <option key={x.id} value={x.id}>{x.nama}</option>)}
          </select>
        </div>
        <div className="field">
          <label>Tanggal Kunjungan<span className="req">*</span></label>
          <DayPicker value={f.tanggal} onChange={(tanggal) => setF({ ...f, tanggal })} />
        </div>
        <div className="field">
          <label htmlFor="jam">Jam<span className="req">*</span></label>
          <input id="jam" type="time" className="input" value={f.jam} onChange={(e) => setF({ ...f, jam: e.target.value })} />
        </div>
        {err && <p className="error-text">{err}</p>}
        <button className="btn btn-primary">{edit ? 'Perbarui jadwal kunjungan' : 'Tambahkan jadwal kunjungan'}</button>
      </form>
      <Modal
        open={ok}
        tone="green"
        icon={<CheckCircle2 size={44} color="var(--primary)" />}
        title={edit ? 'Edit Berhasil' : 'Hasil Tersimpan'}
        actions={<button className="btn btn-primary" onClick={() => navigate('/kader/kunjungan')}>Lihat kalender kunjungan</button>}
      >
        <p>{edit ? 'Jadwal kunjungan berhasil diperbarui.' : 'Jadwal kunjungan berhasil ditambahkan ke kalender kunjungan.'}</p>
      </Modal>
    </>
  );
}

/* ---------------- Navigasi ---------------- */
export function KunjunganNavigasi() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: k } = useApi(() => kader.kunjunganDetail(id), [id]);
  const [mode, setMode] = useState('motor');
  if (!k) return <div className="empty">Memuat…</div>;
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(k.alamat + ', Surabaya')}&travelmode=${mode === 'motor' ? 'two-wheeler' : 'walking'}`;

  return (
    <div className="nav-screen">
      <button className="nav-back" aria-label="Kembali" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
      <MiniMap route height="100%" />
      <div className="nav-panel">
        <span className="sheet-handle" />
        <div className="nav-route">
          <div><i className="pin me" /><div><small>Lokasi kamu saat ini</small><b>Jl. Keputih Tegal Timur, Sukolilo</b></div></div>
          <div><i className="pin to" /><div><small>Kunjungan ke {k.nama}</small><b>{k.alamat}</b></div></div>
        </div>
        <div className="grid2">
          <button className={`mode ${mode === 'motor' ? 'active' : ''}`} onClick={() => setMode('motor')}><Bike size={18} /><b>{k.waktuMotor || '5 Menit'}</b><small>{k.jarak}</small></button>
          <button className={`mode ${mode === 'jalan' ? 'active' : ''}`} onClick={() => setMode('jalan')}><Footprints size={18} /><b>{k.waktuJalan || '18 Menit'}</b><small>{k.jarak}</small></button>
        </div>
        <div className="grid2">
          <button className="btn btn-outline" onClick={() => navigate(-1)}>Kembali</button>
          <a className="btn btn-primary" href={mapsUrl} target="_blank" rel="noreferrer"><Navigation size={16} /> Mulai Navigasi</a>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Rekam suara ---------------- */
const CONTOH_CERITA = 'Pasien tampak lebih segar, batuk berkurang. Pasien mengaku dua kali lupa minum obat karena bekerja sampai malam. Disarankan memasang alarm dan melibatkan keluarga sebagai pengingat.';

/** Rekam cerita kunjungan. Memakai Web Speech API jika browser mendukung; jika tidak, memakai contoh teks. */
export function KunjunganRekam() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rec, setRec] = useState(false);
  const [teks, setTeks] = useState('');
  const [detik, setDetik] = useState(0);
  const sr = useRef(null);

  useEffect(() => {
    if (!rec) return undefined;
    const t = setInterval(() => setDetik((d) => d + 1), 1000);
    return () => clearInterval(t);
  }, [rec]);

  const mulai = () => {
    setTeks('');
    setDetik(0);
    setRec(true);
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      const r = new SR();
      r.lang = 'id-ID';
      r.continuous = true;
      r.interimResults = true;
      r.onresult = (e) => setTeks(Array.from(e.results).map((x) => x[0].transcript).join(' '));
      r.onerror = () => {};
      r.start();
      sr.current = r;
    }
  };

  const stop = () => {
    setRec(false);
    sr.current?.stop();
    const hasil = teks.trim() || CONTOH_CERITA;
    navigate(`/kader/kunjungan/${id}/catat`, { replace: true, state: { cerita: hasil } });
  };

  const mmss = `${String(Math.floor(detik / 60)).padStart(2, '0')}:${String(detik % 60).padStart(2, '0')}`;

  return (
    <>
      <TopBar title="Cerita dengan Suara" back />
      <div className="content rekam">
        <p className="card-sub" style={{ textAlign: 'center' }}>
          Ceritakan kondisi pasien, hambatan yang ditemukan, dan rekomendasi tindak lanjut. Formulir akan terisi otomatis.
        </p>
        <button className={`rec-circle ${rec ? 'on' : ''}`} onClick={rec ? stop : mulai} aria-label={rec ? 'Selesai merekam' : 'Mulai merekam'}>
          <span className="wave">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />)}</span>
          {rec ? <Square size={26} fill="#fff" /> : <Mic size={34} />}
        </button>
        <b className="text-primary">{rec ? `Merekam… ${mmss}` : 'Ketuk untuk mulai bercerita'}</b>
        {teks && <div className="card small" style={{ width: '100%' }}>{teks}</div>}
        {rec && <button className="btn btn-primary" onClick={stop}>Selesai & isi formulir</button>}
      </div>
    </>
  );
}

/* ---------------- Formulir hasil kunjungan ---------------- */
export function KunjunganHasil() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: k } = useApi(() => kader.kunjunganDetail(id), [id]);
  const { data: hambatanList } = useApi(() => kader.hambatan(), []);
  const cerita = useLocation().state?.cerita;
  const [f, setF] = useState({
    kondisi: cerita ? cerita.split('. ').slice(0, 1).join('. ') + '.' : '',
    hambatan: cerita && /lupa/i.test(cerita) ? ['Lupa minum obat'] : [],
    rekomendasi: cerita ? cerita.split('. ').slice(-1)[0] : '',
    foto: null,
  });
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);

  const toggle = (h) => setF({ ...f, hambatan: f.hambatan.includes(h) ? f.hambatan.filter((x) => x !== h) : [...f.hambatan, h] });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.kondisi.trim() || f.hambatan.length === 0) return setErr('Kondisi pasien dan hambatan wajib diisi.');
    setErr('');
    await kader.catatHasilKunjungan(id, f);
    setOk(true);
  };

  if (!k) return <div className="empty">Memuat…</div>;

  return (
    <>
      <TopBar title="Formulir Hasil Kunjungan" back />
      <form className="content" onSubmit={submit} noValidate>
        {cerita && <div className="intro-card"><b>Terisi otomatis dari cerita suara</b><span>Periksa kembali sebelum disimpan.</span></div>}
        <div className="field"><label>Nama Pasien</label><input className="input" disabled value={k.nama} /></div>
        <div className="grid2">
          <div className="field"><label>Tanggal</label><input className="input" disabled value={formatTanggal(k.tanggal)} /></div>
          <div className="field"><label>Jam</label><input className="input" disabled value={`${k.jam} WIB`} /></div>
        </div>
        <div className="field">
          <label htmlFor="kondisi">Kondisi Pasien Ditemukan<span className="req">*</span></label>
          <textarea id="kondisi" className="textarea" placeholder="Ceritakan kondisi pasien saat kunjungan" value={f.kondisi} onChange={(e) => setF({ ...f, kondisi: e.target.value })} />
        </div>
        <div className="field">
          <label>Hambatan<span className="req">*</span></label>
          <div className="chips">
            {hambatanList?.map((h) => (
              <button type="button" key={h} className={`chip ${f.hambatan.includes(h) ? 'active' : ''}`} onClick={() => toggle(h)}>{h}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="rek">Rekomendasi Tindak Lanjut</label>
          <textarea id="rek" className="textarea" placeholder="Saran tindak lanjut untuk pasien" value={f.rekomendasi} onChange={(e) => setF({ ...f, rekomendasi: e.target.value })} />
        </div>
        <div className="field">
          <label>Foto Dokumentasi (Opsional)</label>
          <FotoInput file={f.foto} onChange={(foto) => setF({ ...f, foto })} />
        </div>
        {err && <p className="error-text">{err}</p>}
        <button className="btn btn-primary">Simpan hasil kunjungan</button>
      </form>
      <Modal
        open={ok}
        tone="green"
        icon={<CheckCircle2 size={44} color="var(--primary)" />}
        title="Hasil Tersimpan"
        actions={
          <>
            <button className="btn btn-primary" onClick={() => navigate('/kader/kunjungan')}>Kembali ke kunjungan</button>
            <button className="btn btn-outline" onClick={() => navigate(`/kader/kunjungan/riwayat/${id}`, { replace: true })}>Lihat detail kunjungan</button>
          </>
        }
      >
        <p>Hasil kunjungan ke {k.nama} berhasil disimpan.</p>
      </Modal>
    </>
  );
}

/* ---------------- Detail riwayat kunjungan ---------------- */
export function KunjunganRiwayatDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: k } = useApi(() => kader.kunjunganDetail(id), [id]);
  if (!k) return <div className="empty">Memuat…</div>;
  const h = k.hasil || {};

  return (
    <>
      <section className={`detail-hero h-${k.prioritas}`}>
        <Ornament />
        <button className="hero-back" aria-label="Kembali" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <div className="xs" style={{ opacity: 0.85, position: 'relative' }}>Detail Riwayat Kunjungan</div>
        <div className="row-gap" style={{ marginTop: 8, position: 'relative' }}>
          <span className="avatar avatar-lg">{inisial(k.nama)}</span>
          <div><h1>{k.nama}</h1><div className="xs" style={{ opacity: 0.9 }}>{k.pasienId}</div></div>
        </div>
      </section>
      <div className="content" style={{ marginTop: -28 }}>
        <div className="card">
          <h2 className="card-title">Waktu & Lokasi Kunjungan</h2>
          <div className="info-row"><span className="icon-box"><Clock size={16} /></span><div><b>{formatPanjang(k.tanggal)}</b><small>Pukul {k.jam} WIB</small></div></div>
          <div className="info-row"><span className="icon-box"><MapPin size={16} /></span><div><b>{k.alamat}</b><small>{k.jarak} dari lokasi kader</small></div></div>
        </div>
        <div className="card">
          <h2 className="card-title">Detail Info Kunjungan</h2>
          <div className="xs bold">Kondisi Pasien Ditemukan</div>
          <p className="card-sub" style={{ marginBottom: 10 }}>{h.kondisi || '—'}</p>
          <div className="xs bold">Hambatan</div>
          <div className="chips" style={{ margin: '4px 0 10px' }}>{h.hambatan?.map((x) => <span key={x} className="chip">{x}</span>)}</div>
          <div className="xs bold">Rekomendasi Tindak Lanjut</div>
          <p className="card-sub" style={{ marginBottom: 10 }}>{h.rekomendasi || '—'}</p>
          <div className="xs bold">Foto Dokumentasi</div>
          {h.foto ? <img className="foto-img" src={h.foto} alt="Foto dokumentasi kunjungan" /> : <div className="foto-ph"><ImageIcon size={18} /> Tidak ada foto</div>}
        </div>
      </div>
    </>
  );
}
