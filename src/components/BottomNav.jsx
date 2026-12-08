import { NavLink } from 'react-router-dom';
import { Home, Pill, HeartPulse, HandHeart, User } from 'lucide-react';

const items = [
  { to: '/pasien/beranda', label: 'Beranda', Icon: Home },
  { to: '/pasien/pengobatan', label: 'Pengobatan', Icon: Pill },
  { to: '/pasien/kesehatan', label: 'Kesehatan', Icon: HeartPulse },
  { to: '/pasien/dukungan', label: 'Dukungan', Icon: HandHeart },
  { to: '/pasien/profil', label: 'Profil', Icon: User },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navigasi utama">
      {items.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to}>
          <Icon size={20} strokeWidth={1.8} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
