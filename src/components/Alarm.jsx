import { useState } from 'react';
import { BellRing, ArrowRight, Check } from 'lucide-react';

/**
 * Layar alarm minum obat (full screen).
 * tone 'yellow' = pengingat awal (15 menit sebelum), 'red' = waktunya minum.
 */
export default function Alarm({ tone = 'yellow', jam, onClose }) {
  const [done, setDone] = useState(false);

  const matikan = () => {
    setDone(true);
    setTimeout(onClose, 700);
  };

  return (
    <div className={`alarm ${tone}`} role="alertdialog" aria-label="Alarm minum obat">
      <div className="rings">
        <BellRing size={72} strokeWidth={1.6} />
      </div>
      <div className="clock">{jam}</div>
      <h2>Segera minum dosis obat pagi ini!</h2>

      <button className={`swipe ${done ? 'done' : ''}`} onClick={matikan}>
        {done ? (
          <>
            Alarm Dimatikan <span className="knob"><Check size={16} /></span>
          </>
        ) : (
          <>
            <span className="knob"><ArrowRight size={16} /></span> Matikan Alarm
          </>
        )}
      </button>
    </div>
  );
}
