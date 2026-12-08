import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pill, HeartPulse, Users } from 'lucide-react';
import '../../styles/auth.css';

const KEY = 'tbmate_sudah_kenalan';
export const sudahKenalan = () => localStorage.getItem(KEY) === '1';

const SLIDE = [
  { Icon: Pill, judul: 'Minum obat tepat waktu', isi: 'Dapatkan pengingat setiap jadwal minum obat dan konfirmasi dengan video singkat agar pengobatanmu tidak terputus.' },
  { Icon: HeartPulse, judul: 'Pantau kondisi kesehatan', isi: 'Catat kondisi harian dan laporkan keluhan atau efek samping obat langsung ke kader dan fasilitas kesehatan.' },
  { Icon: Users, judul: 'Tidak berjuang sendirian', isi: 'Kader pendamping, tenaga kesehatan, dan sesama pejuang TBC siap mendukungmu sampai dinyatakan sembuh.' },
];

/** Perkenalan singkat aplikasi (hanya tampil saat pertama kali dibuka). */
export default function Kenalan() {
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const selesai = () => { localStorage.setItem(KEY, '1'); navigate('/masuk', { replace: true }); };
  const s = SLIDE[i];
  const akhir = i === SLIDE.length - 1;

  return (
    <div className="kenalan">
      <button className="kenalan-skip" onClick={selesai}>Lewati</button>
      <div className="kenalan-art"><s.Icon size={72} strokeWidth={1.4} /></div>
      <h1>{s.judul}</h1>
      <p>{s.isi}</p>
      <div className="dots" role="tablist" aria-label="Halaman perkenalan">
        {SLIDE.map((x, n) => <button key={x.judul} role="tab" aria-selected={n === i} aria-label={`Halaman ${n + 1}`} className={n === i ? 'on' : ''} onClick={() => setI(n)} />)}
      </div>
      <div className="kenalan-act">
        {i > 0 && <button className="btn btn-outline" onClick={() => setI(i - 1)}>Kembali</button>}
        <button className="btn btn-primary" onClick={() => (akhir ? selesai() : setI(i + 1))}>{akhir ? 'Mulai sekarang' : 'Lanjut'}</button>
      </div>
    </div>
  );
}
