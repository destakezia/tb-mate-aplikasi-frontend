import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Plus, MapPin, Clock, Pencil, ClipboardCheck, Navigation, Bike, Footprints, CheckCircle2,
  Mic, FileText, ArrowLeft, Image as ImageIcon, ChevronRight, Square, CircleCheck, CalendarDays,
  Check, AudioLines, Pause, Play, RotateCcw,
} from 'lucide-react';
import { kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import TopBar from '../../components/TopBar.jsx';
import Modal from '../../components/Modal.jsx';
import Kalender from '../../components/Kalender.jsx';
import DayPicker from '../../components/kader/DayPicker.jsx';
import FotoInput from '../../components/kader/FotoInput.jsx';
import { StatusBadge } from '../../components/kader/Badges.jsx';
import { HARI_INI, NAMA_BULAN, formatPanjang, formatTanggal, inisial } from '../../utils/tanggal.js';
import MiniMap from './MiniMap.jsx';

const groupBy = (list) =>
  list.reduce((acc, k) => ((acc[k.tanggal] = acc[k.tanggal] || []).push(k), acc), {});

/* ---------------- Daftar kunjungan ---------------- */
export function KunjunganList() {
  const navigate = useNavigate();
  const { data, loading } = useApi(() => kader.kunjungan(), []);
  const [tab, setTab] = useState(useLocation().state?.tab || 'terjadwal');
  const [catat, setCatat] = useState(null);

  const all = data || [];
  const list = all.filter((k) => k.status === (tab === 'terjadwal' ? 'terjadwal' : 'selesai'))
    .sort((a, b) => (tab === 'terjadwal' ? a.tanggal.localeCompare(b.tanggal) : b.tanggal.localeCompare(a.tanggal)));
  const status = {};
  all.filter((k) => k.tanggal.startsWith(HARI_INI.slice(0, 7)))
    .forEach((k) => { status[Number(k.tanggal.slice(8))] = k.status === 'selesai' ? 'selesai' : 'terjadwal'; });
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
            <Kalender bulan={NAMA_BULAN[Number(HARI_INI.slice(5, 7)) - 1]} tahun={Number(HARI_INI.slice(0, 4))} status={status} legend={[['Selesai', '#9aa5a4'], ['Terjadwal', 'var(--primary)'], ['Hari ini', 'var(--yellow)']]} />
            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => navigate('/kader/kunjungan/baru')}>
              Tambah kunjungan baru
            </button>
          </div>
        )}

        {loading && <div className="empty">Memuat…</div>}
        {!loading && list.length === 0 && <div className="empty">Belum ada kunjungan.</div>}

        {Object.entries(groups).map(([tgl, items]) => (
          <div key={tgl} className="stack">
            <div className="group-date"><span><CalendarDays size={12} /> {formatPanjang(tgl)}</span></div>
            {items.map((k) => tab === 'terjadwal' ? (
              <div key={k.id} className="card visit-card">
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <b className="small">{k.nama}</b>
                    <div className="xs muted row-gap" style={{ gap: 8 }}><span className="row-gap" style={{ gap: 3 }}><MapPin size={11} /> {k.alamat}</span><span className="row-gap" style={{ gap: 3 }}><Clock size={11} /> {k.jam} WIB</span></div>
                  </div>
                  <StatusBadge status={k.prioritas} />
                </div>
                <button className="map-btn" onClick={() => navigate(`/kader/kunjungan/${k.id}/navigasi`)} aria-label="Buka navigasi">
                  <MiniMap />
                </button>
                <div className="grid2">
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/kader/kunjungan/${k.id}/edit`)}>Edit jadwal</button>
                  <button className="btn btn-primary btn-sm" onClick={() => setCatat(k)}>Catat kunjungan</button>
                </div>
              </div>
            ) : (
              <div key={k.id} className="card visit-card">
                <div className="row-between" style={{ alignItems: "flex-start" }}>
                  <div>
                    <b className="small">{k.nama}</b>
                    <div className="xs muted row-gap" style={{ gap: 8 }}><span className="row-gap" style={{ gap: 3 }}><MapPin size={11} /> {k.alamat}</span><span className="row-gap" style={{ gap: 3 }}><Clock size={11} /> {k.jam} WIB</span></div>
                  </div>
                  <StatusBadge status={k.prioritas} />
                </div>
                <hr className="sep" />
                <div className="field-label" style={{ marginTop: 0 }}>Hambatan</div>
                <div className="chips">{k.hasil?.hambatan.map((h) => <span key={h} className="chip chip-teal">{h}</span>)}</div>
                <div className="field-label">Kondisi Pasien Ditemukan</div>
                <p className="small" style={{ margin: 0 }}>{k.hasil?.kondisi}</p>
                <div className="field-label">Foto kondisi fisik</div>
                {k.hasil?.foto ? <img className="foto-img" src={k.hasil.foto} alt="Foto kunjungan" /> : <div className="foto-ph"><ImageIcon size={18} /></div>}
                <button className="btn btn-primary btn-sm" style={{ width: "100%" }} onClick={() => navigate(`/kader/kunjungan/riwayat/${k.id}`)}>Lihat detail</button>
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
      <p className="card-sub">{k.nama} | {formatTanggal(k.tanggal)} | {k.jam} WIB</p>
      <div className="sep" />
      <p className="field-label">Pilih cara mencatat</p>
      <div className="stack" style={{ margin: '8px 0 16px' }}>
        {[
          ['suara', 'Cerita dengan suara', 'Kamu cukup bercerita, lalu periksa hasilnya sebelum disimpan'],
          ['manual', 'Isi formulir manual', 'Ketik dan pilih sendiri setiap kolom formulir kunjungan'],
        ].map(([m, judul, desc]) => (
          <button key={m} className={`opt-card ${mode === m ? 'active' : ''}`} onClick={() => setMode(m)}>
            <span className="radio">{mode === m && <Check size={12} strokeWidth={3} />}</span>
            <div><b>{judul}</b><small>{desc}</small></div>
          </button>
        ))}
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
        <div className="card form-card">
        <h2 className="card-title" style={{ margin: 0 }}>Jadwal Kunjungan</h2>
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
          <div className="input-wrap"><Clock size={15} className="input-lead" /><input id="jam" type="time" className="input" value={f.jam} onChange={(e) => setF({ ...f, jam: e.target.value })} /></div>
        </div>
        {err && <p className="error-text">{err}</p>}
        <button className="btn btn-primary">{edit ? "Perbarui jadwal kunjungan" : "Tambahkan jadwal kunjungan"}</button>
        </div>
      </form>
      <Modal
        open={ok}
        tone="green"
        icon={<CircleCheck size={48} color="var(--primary)" />}
        title={edit ? 'Edit Berhasil' : 'Hasil Tersimpan'}
        actions={<><button className="btn btn-primary" onClick={() => navigate("/kader/beranda")}>Kembali ke beranda</button><button className="btn btn-outline" onClick={() => navigate("/kader/kunjungan")}>Lihat kalender kunjungan</button></>}
      >
        <p>{edit ? "Jadwal kunjungan berhasil diperbarui, pastikan kunjungan tidak terlewat" : 'Jadwal kunjungan berhasil ditambahkan ke kalender kunjungan.'}</p>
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
      <MiniMap route height="100%" />
      <div className="nav-top">
        <div><i className="pin me" /><span>Lokasi kamu saat ini</span></div>
        <div><i className="pin to" /><span>{k.alamat}</span></div>
      </div>
      <div className="nav-panel">
        <b>Kunjungan ke {k.nama}</b>
        <div className="xs muted row-gap" style={{ gap: 3 }}><MapPin size={11} /> {k.alamat}</div>
        <div className="grid2">
          <button className={`mode ${mode === "motor" ? "active" : ""}`} onClick={() => setMode("motor")}><span><Bike size={14} /> Motor</span><b>{k.waktuMotor || "-"}</b><small>{k.jarak}</small></button>
          <button className={`mode ${mode === "jalan" ? "active" : ""}`} onClick={() => setMode("jalan")}><span><Footprints size={14} /> Jalan kaki</span><b>{k.waktuJalan || "-"}</b><small>{k.jarak}</small></button>
        </div>
        <div className="xs muted row-gap" style={{ gap: 3 }}><Clock size={11} /> Jadwal {k.jam} WIB</div>
        <div className="grid2">
          <button className="btn btn-outline" onClick={() => navigate(-1)}>Kembali</button>
          <a className="btn btn-primary" href={mapsUrl} target="_blank" rel="noreferrer">Mulai Navigasi</a>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Rekam suara ---------------- */
const CONTOH_CERITA = 'Terlihat lelah, kurang bersemangat. Keluhan batuk berdahak disertai darah dan mual. Masih dipantau dan diberikan edukasi, apabila terdapat keluhan baru maka akan di rujuk ke faskes';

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

  useEffect(() => { mulai(); return () => sr.current?.stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const jeda = () => {
    if (rec) { setRec(false); sr.current?.stop(); } else { setRec(true); sr.current?.start?.(); }
  };

  const stop = () => {
    setRec(false);
    sr.current?.stop();
    const hasil = teks.trim() || CONTOH_CERITA;
    navigate(`/kader/kunjungan/${id}/catat`, { replace: true, state: { cerita: hasil } });
  };

  const mmss = `${String(Math.floor(detik / 60)).padStart(2, '0')}:${String(detik % 60).padStart(2, '0')}`;
  const cerita = teks || (detik > 2 ? CONTOH_CERITA.split('. ')[0] + '…' : '');
  const poin = [
    ['Kondisi pasien yang ditemukan', cerita.length > 0],
    ['Hambatan yang ditemukan', /lupa|efek|mual|ekonomi|stigma|hambatan/i.test(teks) || detik > 6],
  ];

  return (
    <>
      <TopBar title="Rekam Hasil Kunjungan" back />
      <div className="content rekam">
        <div className={`rec-circle ${rec ? 'on' : ''}`}>
          <AudioLines size={46} />
        </div>
        <div>
          <p className="card-sub" style={{ margin: 0 }}>{rec ? 'Merekam cerita kunjungan...' : 'Rekaman dijeda'}</p>
          <b className="rec-time">{mmss}</b>
        </div>
        <div className="rec-guide">
          <b>Sebutkan hal berikut:</b>
          {poin.map(([t, ok]) => (
            <span key={t} className={ok ? 'ok' : ''}><CircleCheck size={13} /> {t}</span>
          ))}
          {cerita && <p className="rec-text">"...{cerita}"</p>}
        </div>
        <div className="rec-ctrl">
          <button type="button" onClick={() => { setTeks(''); setDetik(0); }} aria-label="Ulangi rekaman"><RotateCcw size={16} /></button>
          <button type="button" className="main" onClick={jeda} aria-label={rec ? 'Jeda' : 'Lanjutkan'}>{rec ? <Pause size={22} fill="#fff" /> : <Play size={22} fill="#fff" />}</button>
          <button type="button" onClick={stop} aria-label="Selesai merekam"><Square size={14} /></button>
        </div>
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
  const kalimat = cerita ? cerita.split('. ') : [];
  const [f, setF] = useState({
    kondisi: kalimat.length > 1 ? kalimat.slice(0, -1).join('. ') + '.' : cerita || '',
    hambatan: cerita ? ['Efek samping obat', 'Lupa minum obat'].filter((h) => cerita === CONTOH_CERITA || new RegExp(h.split(' ')[0], 'i').test(cerita)) : [],
    rekomendasi: kalimat.length > 1 ? kalimat[kalimat.length - 1] : '',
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
      <TopBar title={cerita ? 'Hasil Rekaman' : 'Formulir Hasil Kunjungan'} back />
      <form className="content" onSubmit={submit} noValidate>
        <div className="card form-card">
          <h2 className="card-title" style={{ margin: 0 }}>Catat Hasil Kunjungan</h2>
          <div className="field"><label>Nama Pasien</label><input className="input" disabled value={k.nama} /></div>
          <div className="field"><label>Tanggal Kunjungan</label><DayPicker value={k.tanggal} disabled /></div>
          <div className="field"><label>Jam Kunjungan</label><div className="input-wrap"><Clock size={15} className="input-lead" /><input className="input" disabled value={k.jam} /></div></div>
          <div className="field">
            <label htmlFor="kondisi">Kondisi Pasien Ditemukan<span className="req">*</span></label>
            <textarea id="kondisi" className="textarea" placeholder="Catat kondisi fisik dan mental saat kunjungan" value={f.kondisi} onChange={(e) => setF({ ...f, kondisi: e.target.value })} />
          </div>
          <div className="field">
            <label>Hambatan yang Ditemukan<span className="req">*</span></label>
            <div className="chips">
              {hambatanList?.map((h) => (
                <button type="button" key={h} className={`chip ${f.hambatan.includes(h) ? 'active' : ''}`} onClick={() => toggle(h)}>{h}</button>
              ))}
            </div>
          </div>
          <div className="field">
            <label htmlFor="rek">Rekomendasi Tindak Lanjut</label>
            <textarea id="rek" className="textarea" placeholder="Berikan rekomendasi yang perlu dilakukan" value={f.rekomendasi} onChange={(e) => setF({ ...f, rekomendasi: e.target.value })} />
          </div>
          <div className="field">
            <label>Foto Dokumentasi Kunjungan (Opsional)</label>
            <FotoInput file={f.foto} onChange={(foto) => setF({ ...f, foto })} label="Unggah foto kunjungan" />
          </div>
          {err && <p className="error-text">{err}</p>}
          <button className="btn btn-primary">Simpan hasil kunjungan</button>
        </div>
      </form>
      <Modal
        open={ok}
        tone="green"
        icon={<CircleCheck size={48} color="var(--primary)" />}
        title="Hasil Tersimpan"
        actions={
          <>
            <button className="btn btn-primary" onClick={() => navigate('/kader/beranda')}>Kembali ke beranda</button>
            <button className="btn btn-outline" onClick={() => navigate('/kader/kunjungan', { replace: true, state: { tab: 'riwayat' } })}>Lihat riwayat kunjungan</button>
          </>
        }
      >
        <p>Hasil kunjungan kamu ke pasien hari ini berhasil dicatat</p>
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
      <section className={`detail-hero compact h-${k.prioritas}`}>
        <button className="hero-back" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Detail Riwayat Kunjungan</button>
        <div className="row-gap" style={{ marginTop: 14 }}>
          <span className="hero-avatar sm">{inisial(k.nama)}</span>
          <div><h1>{k.nama}</h1><div className="xs">{k.pasienId}</div></div>
        </div>
      </section>
      <div className="content">
        <div className="card">
          <h2 className="card-title">Waktu & Lokasi Kunjungan</h2>
          <div className="kv"><span>Lokasi Kunjungan</span><b>{k.alamat}</b></div>
          <div className="kv"><span>Tanggal Kunjungan</span><b>{formatPanjang(k.tanggal)}</b></div>
          <div className="kv"><span>Waktu</span><b>{k.jam} WIB</b></div>
        </div>
        <div className="card">
          <h2 className="card-title">Detail Info Kunjungan</h2>
          <div className="field-label" style={{ marginTop: 0 }}>Kondisi Pasien Ditemukan</div>
          <p className="small" style={{ margin: 0 }}>{h.kondisi || '—'}</p>
          <div className="field-label">Hambatan yang Ditemukan</div>
          <div className="chips">{h.hambatan?.map((x) => <span key={x} className="chip chip-teal">{x}</span>)}</div>
          <div className="field-label">Rekomendasi Tindak Lanjut</div>
          <p className="small" style={{ margin: 0 }}>{h.rekomendasi || '—'}</p>
          <div className="field-label">Foto kondisi fisik</div>
          {h.foto ? <img className="foto-img" src={h.foto} alt="Foto dokumentasi kunjungan" /> : <div className="foto-ph"><ImageIcon size={18} /></div>}
        </div>
      </div>
    </>
  );
}
