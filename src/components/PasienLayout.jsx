import { Outlet, useNavigate } from 'react-router-dom';
import { Bot } from 'lucide-react';
import BottomNav from './BottomNav.jsx';

/** Layout semua halaman pasien: konten + bottom navigation + tombol chatbot. */
export default function PasienLayout() {
  const navigate = useNavigate();
  return (
    <div className="screen with-nav">
      <Outlet />
      <button className="fab-bot" aria-label="Buka asisten TB Mate" onClick={() => navigate('/pasien/asisten')}>
        <Bot size={20} />
      </button>
      <BottomNav />
    </div>
  );
}
