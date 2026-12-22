import { useEffect, useRef, useState } from 'react';
import { VideoOff, X } from 'lucide-react';
import '../styles/pengobatan.css';

const MAKS_DETIK = 60;
// Server online menolak video di atas 4 MB: bitrate dibuat kecil dan rekaman berhenti sendiri sebelum batas itu.
const BITRATE = 400_000;
const BITRATE_SUARA = 64_000; // Windows menaikkannya sendiri ke 96 kbps, dan 1 menit tetap di bawah batas
const MAKS_BYTE = 3.8 * 1024 * 1024;

// MP4 (H.264 + AAC) didahulukan: durasinya terbaca dan bisa diputar di semua browser nakes.
// WebM hanya cadangan untuk browser yang tidak bisa merekam MP4 (mis. Firefox); dari Chrome/Edge durasinya tidak terbaca.
const FORMAT = [
  'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
  'video/mp4;codecs=avc1.42E01E,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
  'video/mp4',
];

const PESAN = {
  NotAllowedError: 'Izin kamera belum diberikan. Izinkan kamera untuk situs ini di pengaturan browser, lalu coba lagi.',
  NotFoundError: 'Kamera tidak ditemukan di perangkat ini.',
  NotReadableError: 'Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu, lalu coba lagi.',
};
const PESAN_LAIN = 'Kamera tidak bisa dibuka. Coba lagi, atau unggah video.';

const mmss = (d) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`;
const matikan = (stream) => stream?.getTracks().forEach((t) => t.stop());

/**
 * Track suara untuk direkam; kosong bila suara tidak bisa dipakai.
 * Perekam browser baru menulis video setelah data suara mengalir: mikrofon yang telat menyala menghilangkan awal
 * video, dan yang macet menghilangkan hampir semuanya. Karena itu mikrofon dicampur sumber hening yang selalu mengalir.
 */
async function alirkanSuara(kamera, konteks) {
  const tujuan = konteks.createMediaStreamDestination();
  const hening = konteks.createConstantSource();
  hening.offset.value = 0;
  hening.connect(tujuan);
  hening.start();
  konteks.createMediaStreamSource(kamera).connect(tujuan);
  await Promise.race([konteks.resume(), new Promise((r) => { setTimeout(r, 1000); })]);
  return konteks.state === 'running' ? tujuan.stream.getAudioTracks() : [];
}

/**
 * Layar kamera untuk merekam video minum obat langsung di aplikasi, dengan suara bila mikrofon diizinkan.
 * onSelesai(file) = hasil rekaman, onUnggah = tombol unggah berkas bila kamera tidak bisa dipakai.
 */
export default function RekamVideo({ onSelesai, onTutup, onUnggah }) {
  const videoRef = useRef(null);
  const perekam = useRef(null);
  const terbuka = useRef(false);
  const [stream, setStream] = useState(null);
  const [percobaan, setPercobaan] = useState(0);
  const [merekam, setMerekam] = useState(false);
  const [detik, setDetik] = useState(0);
  const [galat, setGalat] = useState('');

  // Kamera menyala selama layar ini terbuka, dan selalu dimatikan saat ditutup
  useEffect(() => {
    let batal = false;
    let kamera = null;
    let konteks = null;
    let rekaman = null; // video dari kamera + suara yang sudah dicampur
    terbuka.current = true;
    const video = { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 30 } };
    const buka = (audio) => navigator.mediaDevices.getUserMedia({ audio, video });
    buka(true)
      .catch((e) => {
        if (batal) throw e;
        return buka(false); // mikrofon tidak ada atau tidak diizinkan: tetap bisa merekam tanpa suara
      })
      .then(async (s) => {
        if (batal) {
          matikan(s); // layar sudah ditutup sebelum izin diberikan
          return;
        }
        kamera = s;
        let suara = [];
        if (s.getAudioTracks().length) {
          try {
            konteks = new AudioContext();
            suara = await alirkanSuara(s, konteks);
          } catch {
            suara = []; // tetap bisa merekam tanpa suara
          }
        }
        if (batal) return;
        rekaman = new MediaStream([...s.getVideoTracks(), ...suara]);
        setStream(rekaman);
      })
      .catch((e) => !batal && setGalat(PESAN[e.name] || PESAN_LAIN));
    return () => {
      batal = true;
      terbuka.current = false;
      matikan(kamera);
      matikan(rekaman);
      konteks?.close();
      setStream(null);
    };
  }, [percobaan]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = stream;
  }, [stream, galat]);

  const berhenti = () => {
    if (perekam.current?.state === 'recording') perekam.current.stop();
  };

  useEffect(() => {
    if (!merekam) return undefined;
    const awal = performance.now();
    const t = setInterval(() => {
      const d = Math.floor((performance.now() - awal) / 1000);
      setDetik(Math.min(d, MAKS_DETIK));
      if (d >= MAKS_DETIK) berhenti();
    }, 200);
    return () => clearInterval(t);
  }, [merekam]);

  const gagalMerekam = () => {
    setMerekam(false);
    setGalat('Rekaman terhenti. Coba lagi, atau unggah video.');
  };

  const mulai = () => {
    const potongan = [];
    let ukuran = 0;
    try {
      const rec = new MediaRecorder(stream, {
        mimeType: FORMAT.find((f) => MediaRecorder.isTypeSupported(f)),
        videoBitsPerSecond: BITRATE,
        audioBitsPerSecond: BITRATE_SUARA,
        videoKeyFrameIntervalDuration: 2000, // MP4 dikirim per keyframe; tanpa ini ukuran terlambat diketahui
      });
      rec.ondataavailable = (e) => {
        if (e.data.size) potongan.push(e.data);
        ukuran += e.data.size;
        // potongan berikutnya kira-kira sebesar ini; berhenti sebelum ia melewati batas
        if (ukuran + e.data.size * 1.5 >= MAKS_BYTE) berhenti();
      };
      rec.onstop = () => {
        if (!terbuka.current) return; // ditutup saat merekam: rekaman dibuang
        if (!ukuran) {
          gagalMerekam();
          return;
        }
        const tipe = (rec.mimeType || potongan[0].type).split(';')[0];
        onSelesai(new File(potongan, `minum-obat.${tipe === 'video/webm' ? 'webm' : 'mp4'}`, { type: tipe }));
      };
      rec.start(1000);
      perekam.current = rec;
      setDetik(0);
      setMerekam(true);
    } catch {
      gagalMerekam();
    }
  };

  const ulang = () => {
    setGalat('');
    setPercobaan((n) => n + 1);
  };

  let petunjuk = 'Membuka kamera dan mikrofon. Pilih Izinkan bila browser bertanya.';
  if (merekam) petunjuk = 'Minum obatmu sekarang, lalu tekan Selesai.';
  else if (stream?.getAudioTracks().length) petunjuk = 'Pastikan wajah dan obat terlihat. Suara ikut terekam, paling lama 1 menit.';
  else if (stream) petunjuk = 'Pastikan wajah dan obat terlihat. Mikrofon tidak aktif, jadi video ini tanpa suara.';

  return (
    <div className="kamera" role="dialog" aria-modal="true" aria-label="Rekam video minum obat" onKeyDown={(e) => e.key === 'Escape' && onTutup()}>
      <div className="kamera-atas">
        <button type="button" aria-label="Tutup kamera" onClick={onTutup} autoFocus><X size={22} /></button>
        {merekam && <span className="kamera-waktu"><i />{mmss(detik)} / {mmss(MAKS_DETIK)}</span>}
      </div>

      {galat ? (
        <div className="kamera-galat">
          <VideoOff size={40} strokeWidth={1.6} />
          <p role="alert">{galat}</p>
          <button type="button" className="btn btn-primary" onClick={ulang}>Coba lagi</button>
          <label className="btn btn-outline">
            Unggah video
            <input type="file" accept="video/*" capture="user" onChange={onUnggah} />
          </label>
        </div>
      ) : (
        <>
          <video ref={videoRef} autoPlay muted playsInline />
          <div className="kamera-bawah">
            <p>{petunjuk}</p>
            <button
              type="button"
              className={`kamera-tombol ${merekam ? 'aktif' : ''}`}
              disabled={!stream || (merekam && detik < 2)}
              onClick={merekam ? berhenti : mulai}
            >
              <i />
              {merekam ? 'Selesai' : 'Mulai rekam'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
