import { useEffect, useRef, useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import '../../styles/profil.css';

/**
 * Asisten TB Mate (tombol robot melayang).
 * Saat ini jawaban masih berbasis kata kunci sederhana.
 * Backend bisa mengganti fungsi `jawab` dengan endpoint chatbot sungguhan.
 */
const FAQ = [
  { k: ['lupa', 'terlewat', 'telat'], a: 'Jika lupa minum obat, segera minum begitu ingat. Jika sudah dekat jadwal berikutnya, lewati dosis yang terlupa dan jangan menggandakan dosis. Laporkan ke kadermu, ya.' },
  { k: ['urine', 'oranye', 'merah'], a: 'Urine berwarna oranye/kemerahan adalah efek wajar dari Rifampisin dan tidak berbahaya.' },
  { k: ['mual', 'muntah'], a: 'Coba minum obat sebelum tidur atau bersama makanan ringan. Jika mual berat atau muntah terus, laporkan lewat menu Kesehatan.' },
  { k: ['kontrol', 'jadwal'], a: 'Jadwal kontrol berikutnya bisa kamu lihat di menu Pengobatan, bagian "Kontrol dan Pengambilan Obat Berikutnya".' },
  { k: ['menular', 'tular'], a: 'TB menular lewat udara saat batuk/bersin. Gunakan masker, jaga ventilasi rumah, dan tetap minum obat teratur agar tidak menular.' },
];

const jawab = (q) => {
  const t = q.toLowerCase();
  return FAQ.find((f) => f.k.some((k) => t.includes(k)))?.a
    || 'Maaf, aku belum paham pertanyaanmu. Coba tanyakan soal obat terlewat, efek samping, atau jadwal kontrol. Untuk kondisi darurat, segera hubungi faskes terdekat.';
};

const SARAN = ['Aku lupa minum obat', 'Urine jadi oranye', 'Kapan jadwal kontrol?'];

export default function Asisten() {
  const [msgs, setMsgs] = useState([{ from: 'bot', text: 'Halo! Aku asisten TB Mate. Ada yang ingin kamu tanyakan seputar pengobatan TB?' }]);
  const [text, setText] = useState('');
  const end = useRef(null);

  useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth' }), [msgs]);

  const kirim = (q) => {
    if (!q.trim()) return;
    setMsgs((m) => [...m, { from: 'me', text: q }, { from: 'bot', text: jawab(q) }]);
    setText('');
  };

  return (
    <>
      <TopBar title="Asisten TB Mate" back />
      <div className="chat">
        {msgs.map((m, i) => (
          <div key={i} className={`bubble ${m.from}`}>{m.text}</div>
        ))}
        {msgs.length === 1 && (
          <div className="quick">
            {SARAN.map((s) => <button key={s} className="chip" onClick={() => kirim(s)}>{s}</button>)}
          </div>
        )}
        <div ref={end} />
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); kirim(text); }}>
        <input className="input" placeholder="Tulis pertanyaan…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Pertanyaan" />
        <button aria-label="Kirim"><SendHorizontal size={18} /></button>
      </form>
    </>
  );
}
