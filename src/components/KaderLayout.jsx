import { Outlet } from 'react-router-dom';
import BottomNav, { NAV_KADER } from './BottomNav.jsx';
import '../styles/kader.css';

/** Layout semua halaman kader: konten + bottom navigation kader. */
export default function KaderLayout() {
  return (
    <div className="screen with-nav">
      <Outlet />
      <BottomNav items={NAV_KADER} />
    </div>
  );
}
