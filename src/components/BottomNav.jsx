import { NavLink } from 'react-router-dom';
import { Home, Pill, HeartPulse, HandHeart, User, ClipboardPlus, Stethoscope, MapPinHouse } from 'lucide-react';

export const NAV_PASIEN = [
  { to: '/pasien/beranda', label: 'Beranda', Icon: Home },
  { to: '/pasien/pengobatan', label: 'Pengobatan', Icon: Pill },
  { to: '/pasien/kesehatan', label: 'Kesehatan', Icon: HeartPulse },
  { to: '/pasien/dukungan', label: 'Dukungan', Icon: HandHeart },
  { to: '/pasien/profil', label: 'Profil', Icon: User },
];

export const NAV_KADER = [
  { to: '/kader/beranda', label: 'Beranda', Icon: Home },
  { to: '/kader/pasien', label: 'Pasien', Icon: ClipboardPlus },
  { to: '/kader/follow-up', label: 'Follow-up', Icon: Stethoscope },
  { to: '/kader/kunjungan', label: 'Kunjungan', Icon: MapPinHouse },
  { to: '/kader/profil', label: 'Profil', Icon: User },
];

export default function BottomNav({ items = NAV_PASIEN }) {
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
