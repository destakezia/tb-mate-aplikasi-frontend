import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pill, HeartPulse, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { homePath } from '../../utils/roles.js';
import { sudahKenalan } from './Kenalan.jsx';
import '../../styles/auth.css';

const DURASI = 2800;

/** Bumper pembuka: logo, nama aplikasi, dan gambaran singkat TB Mate. Ketuk untuk melewati. */
export default function Splash() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const lanjut = useCallback(() => {
    if (user) navigate(homePath(user.role), { replace: true });
    else navigate(sudahKenalan() ? '/masuk' : '/kenalan', { replace: true });
  }, [navigate, user]);

  useEffect(() => {
    const t = setTimeout(lanjut, DURASI);
    return () => clearTimeout(t);
  }, [lanjut]);

  return (
    <div className="splash" onClick={lanjut} role="button" tabIndex={0} aria-label="Lanjut ke aplikasi" onKeyDown={(e) => e.key === 'Enter' && lanjut()}>
      <div className="splash-main">
        <img className="logo" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" />
        <h1>TB Mate</h1>
        <p className="tagline">Teman setia menuju sembuh dari TBC</p>
        <ul className="splash-points">
          <li><Pill size={14} /> Pengingat minum obat</li>
          <li><HeartPulse size={14} /> Pantau keluhan</li>
          <li><Users size={14} /> Didampingi kader</li>
        </ul>
      </div>
      <div className="splash-foot">
        <div className="splash-load"><i style={{ animationDuration: `${DURASI}ms` }} /></div>
        <small>Bersama RS Universitas Airlangga</small>
      </div>
    </div>
  );
}
