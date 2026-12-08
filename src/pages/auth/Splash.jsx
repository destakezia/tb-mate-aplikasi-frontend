import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../styles/auth.css';

export default function Splash() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const t = setTimeout(() => {
      if (!user) navigate('/masuk', { replace: true });
      else if (!user.role) navigate('/pilih-peran', { replace: true });
      else navigate(user.role === 'kader' ? '/kader' : '/pasien/beranda', { replace: true });
    }, 1500);
    return () => clearTimeout(t);
  }, [navigate, user]);

  return (
    <div className="splash">
      <img className="logo" src="/logo.svg" alt="" />
      <h1>TB Mate</h1>
    </div>
  );
}
