import { useEffect, useRef, useState } from 'react';
import { Circle, Square, X, AlertCircle } from 'lucide-react';

const MIME_CANDIDATES = [
  'video/mp4',
  'video/webm;codecs=vp8,opus',
  'video/webm;codecs=vp8',
  'video/webm',
];

function pilihMimeType() {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
  return MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

function formatDetik(detik) {
  const m = String(Math.floor(detik / 60)).padStart(2, '0');
  const s = String(detik % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function pesanErrorKamera(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Izin kamera ditolak. Izinkan akses kamera di browser atau pilih video dari galeri.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'Kamera tidak ditemukan di perangkat ini. Kamu masih bisa mengunggah file video.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.';
  }
  return 'Tidak bisa membuka kamera langsung. Gunakan pilihan unggah video dari galeri/kamera HP.';
}

export default function VideoRecorder({ onRecorded, onCancel, maxDuration = 30 }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const dibatalkanRef = useRef(false);

  const [siap, setSiap] = useState(false);
  const [merekam, setMerekam] = useState(false);
  const [durasi, setDurasi] = useState(0);
  const [error, setError] = useState('');

  const hentikanTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const hentikanKamera = () => {
    hentikanTimer();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    let aktif = true;

    async function bukaKamera() {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        if (aktif) setError('Browser ini belum mendukung rekam video langsung. Gunakan pilihan unggah video.');
        return;
      }

      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true });
        } catch (err) {
          // Jika mikrofon bermasalah/tidak tersedia, tetap izinkan rekam video tanpa audio
          if (err?.name === 'NotFoundError' || err?.name === 'NotReadableError') {
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
          } else {
            throw err;
          }
        }

        if (!aktif) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setSiap(true);
      } catch (err) {
        if (aktif) setError(pesanErrorKamera(err));
      }
    }

    bukaKamera();

    return () => {
      aktif = false;
      dibatalkanRef.current = true;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      hentikanKamera();
    };
  }, []);

  const mulaiRekam = () => {
    const stream = streamRef.current;
    if (!stream || merekam) return;

    setError('');
    setDurasi(0);
    chunksRef.current = [];
    dibatalkanRef.current = false;

    try {
      const mimeType = pilihMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onerror = () => {
        hentikanTimer();
        setMerekam(false);
        setError('Terjadi kendala saat merekam video. Silakan coba lagi.');
      };

      recorder.onstop = () => {
        hentikanTimer();
        setMerekam(false);
        if (dibatalkanRef.current) return;

        const tipe = recorder.mimeType || mimeType || 'video/webm';
        const blob = new Blob(chunksRef.current, { type: tipe });
        if (!blob.size) {
          setError('Rekaman kosong. Silakan coba rekam ulang.');
          return;
        }

        const ext = tipe.includes('mp4') ? 'mp4' : 'webm';
        const file = new File([blob], `vdot-${Date.now()}.${ext}`, { type: tipe });
        hentikanKamera();
        onRecorded(file);
      };

      recorder.start(250);
      setMerekam(true);

      let elapsed = 0;
      timerRef.current = setInterval(() => {
        elapsed += 1;
        setDurasi(elapsed);
        if (elapsed >= maxDuration && recorder.state === 'recording') {
          recorder.stop();
        }
      }, 1000);
    } catch {
      setError('Gagal memulai perekaman video di browser ini.');
    }
  };

  const selesaiRekam = () => {
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
    }
  };

  const batal = () => {
    dibatalkanRef.current = true;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    hentikanKamera();
    onCancel();
  };

  if (error) {
    return (
      <div className="recorder-error">
        <div className="recorder-error-msg">
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={batal}>
          Tutup
        </button>
      </div>
    );
  }

  return (
    <div className="video-recorder">
      <video ref={videoRef} autoPlay playsInline muted className="mirrored" />
      <button type="button" className="rec-close" onClick={batal} aria-label="Tutup kamera">
        <X size={16} />
      </button>
      {merekam && (
        <span className="rec-badge">
          <i className="rec-dot" /> REC {formatDetik(durasi)} / {formatDetik(maxDuration)}
        </span>
      )}
      {!siap && <div className="rec-loading">Membuka kamera…</div>}
      <div className="rec-actions">
        {!merekam ? (
          <button type="button" className="rec-btn start" disabled={!siap} onClick={mulaiRekam}>
            <Circle size={14} fill="currentColor" /> Mulai Rekam
          </button>
        ) : (
          <button type="button" className="rec-btn stop" onClick={selesaiRekam}>
            <Square size={12} fill="currentColor" /> Selesai
          </button>
        )}
      </div>
    </div>
  );
}
