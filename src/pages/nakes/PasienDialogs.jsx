import { useState } from 'react';
import { X, Play, ShieldCheck, Check, Phone, MapPin, AlertTriangle, Clock } from 'lucide-react';
import { nakes } from '../../services/api.js';
import { HARI } from '../../data/mockNakes.js';
import { RISIKO } from '../../components/nakes/Charts.jsx';
import Dialog from './Dialog.jsx';

/** Pratinjau bukti Video VDOT dari aplikasi pasien. */
export function VdotDialog({ item, onClose }) {
  const [main, setMain] = useState(false);
  return (
    <Dialog open={Boolean(item)} onClose={onClose} title={<span>Video VDOT Preview<small className="nk-sub">{item?.pasien} · {item?.pasienId}</small></span>}
      footer={<button className="nk-btn primary" onClick={onClose}>Tutup</button>}>
      <div className="nk-video" onClick={() => setMain(!main)} role="button" tabIndex={0} aria-label={main ? 'Jeda video' : 'Putar video'}>
        {!main && <span className="play"><Play size={22} fill="currentColor" /></span>}
        {main && <span className="nk-video-rec">Memutar…</span>}
        <small>Video VDOT · {item?.waktu}</small>
      </div>
      <div className="nk-ok-box">
        <ShieldCheck size={18} />
        <div><b>Terverifikasi Otomatis</b><span>Wajah & gerakan minum cocok dengan profil pasien</span></div>
      </div>
    </Dialog>
  );
}

/** Detail kondisi pasien dari daftar prioritas / intervensi. */
export function DetailDialog({ pasien: p, onClose, onEskalasi }) {
  if (!p) return null;
  const r = RISIKO[p.risiko] || RISIKO.normal;
  return (
    <Dialog open onClose={onClose}
      head={
        <div className="nk-panel-head">
          <div className="nk-detail-head">
            <span className={`nb ${r.cls}`}><i />{r.label}</span>
            <h2>{p.nama}, {p.usia} thn</h2>
            <p className="nk-muted">{p.id} · {p.fase}</p>
          </div>
          <button className="nk-x" aria-label="Tutup" onClick={onClose}><X size={16} /></button>
        </div>
      }
      footer={<>
        <button className="nk-btn" onClick={onClose}>Tutup</button>
        {p.risiko !== 'normal' && <button className="nk-btn danger" onClick={() => onEskalasi(p)}>Eskalasi Medis</button>}
      </>}>
      <div className="nk-boxes">
        <div><small>PMO / Kader</small><b>{p.kader}</b><span>{p.wilayah}</span></div>
        <div><small>Terakhir Dipantau</small><b>{p.terakhirDipantau}</b><span>{p.sumber}</span></div>
      </div>
      <h3 className="nk-cap">KEPATUHAN DOSIS MINGGU INI</h3>
      <div className="nk-days">
        {HARI.map((h, i) => (
          <div key={h} className={p.dosisMinggu[i] ? 'ok' : 'miss'}>
            <small>{h}</small>
            {p.dosisMinggu[i] ? <Check size={14} /> : <X size={14} />}
          </div>
        ))}
      </div>
      <h3 className="nk-cap">RIWAYAT EFEK SAMPING</h3>
      {p.efekSamping.length === 0
        ? <p className="nk-muted">Tidak ada laporan efek samping.</p>
        : p.efekSamping.map((e) => (
          <div key={e.tanggal + e.isi} className="nk-warn-row"><AlertTriangle size={14} /><span>{e.isi}</span><small>{e.tanggal}</small></div>
        ))}
      <div className="nk-info-box">
        <b>Catatan Kader</b>
        <p>{p.catatanKader}</p>
      </div>
    </Dialog>
  );
}

/** Form eskalasi kasus ke dokter paru. */
export function EskalasiDialog({ pasien: p, onClose, onSent }) {
  const [catatan, setCatatan] = useState('');
  const [sending, setSending] = useState(false);
  if (!p) return null;

  const kirim = async () => {
    setSending(true);
    await nakes.eskalasi(p.id, catatan);
    setSending(false);
    setCatatan('');
    onSent?.(p);
  };

  return (
    <Dialog open onClose={onClose} className="nk-esk"
      head={
        <div className="nk-esk-head">
          <div>
            <small>FORM ESKALASI MEDIS</small>
            <h2>Eskalasi ke Dokter Paru</h2>
            <span>Unit RSUA · {p.nama} • {p.id}</span>
          </div>
          <button className="nk-x" aria-label="Tutup" onClick={onClose}><X size={16} /></button>
        </div>
      }
      footer={<>
        <button className="nk-btn" onClick={onClose}>Batal</button>
        <a className="nk-btn" href={`tel:+${p.telepon}`}><Phone size={14} /> Hubungi Pasien</a>
        <button className="nk-btn danger" disabled={sending} onClick={kirim}>{sending ? 'Mengirim…' : 'Kirim Eskalasi'}</button>
      </>}>
      <h3 className="nk-cap">RINGKASAN PASIEN</h3>
      <dl className="nk-sum">
        <dt>Nama</dt><dd>{p.nama}</dd>
        <dt>ID</dt><dd>{p.id}</dd>
        <dt>Fase</dt><dd>{p.fase}</dd>
        <dt>Kader</dt><dd>{p.kader} · {p.wilayah}</dd>
      </dl>
      <p className="nk-muted nk-row left"><MapPin size={13} /> {p.alamat}</p>
      <p className="nk-muted nk-row left"><Phone size={13} /> +{p.telepon}</p>
      <div className="nk-danger-box">
        <AlertTriangle size={18} />
        <div><small>MASALAH TERDETEKSI</small><b>{p.masalah}</b><span>Sumber: {p.sumber} · {p.waktu}</span></div>
      </div>
      <ol className="nk-timeline">
        <li><Clock size={12} /> Terdeteksi oleh sistem dari {p.sumber}</li>
        <li><Clock size={12} /> Kader {p.kader} sudah diberi notifikasi</li>
        <li className="now"><Clock size={12} /> Menunggu tindak lanjut dokter</li>
      </ol>
      <label className="nk-label" htmlFor="esk-cat">CATATAN UNTUK DOKTER</label>
      <textarea id="esk-cat" className="nk-textarea" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: mohon jadwalkan pemeriksaan ulang" />
    </Dialog>
  );
}
