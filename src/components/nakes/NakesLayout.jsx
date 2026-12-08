import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Siren, Users, UserCog, FileBarChart, Settings, Search, Phone, Bell, LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { inisial } from '../../utils/tanggal.js';
import '../../styles/nakes.css';

const MENU = [
  { to: '/nakes/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/nakes/intervensi', label: 'Intervensi', Icon: Siren, badge: 14 },
  { to: '/nakes/pasien', label: 'Manajemen Pasien', Icon: Users },
  { to: '/nakes/kader', label: 'Manajemen Kader', Icon: UserCog },
  { to: '/nakes/laporan', label: 'Laporan', Icon: FileBarChart },
  { to: '/nakes/pengaturan', label: 'Pengaturan', Icon: Settings },
];

/** Kerangka dashboard tenaga kesehatan: sidebar kiri + header atas. */
export default function NakesLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  const cari = (e) => {
    e.preventDefault();
    navigate(`/nakes/pasien?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className={`nk ${open ? 'nk-open' : ''}`}>
      <aside className="nk-side">
        <div className="nk-brand">
          <img src="/logo.svg" alt="" />
          <div><b>TBMate</b><small>TB Care Platform</small></div>
        </div>
        <nav onClick={() => setOpen(false)}>
          {MENU.map(({ to, label, Icon, badge }) => (
            <NavLink key={to} to={to}>
              <Icon size={16} /> <span>{label}</span>
              {badge && <em>{badge}</em>}
            </NavLink>
          ))}
        </nav>
        <div className="nk-user">
          <span className="nk-av">{inisial(user?.nama)}</span>
          <div><b>{user?.nama}</b><small>{user?.jabatan || 'Petugas Faskes'}</small></div>
          <button aria-label="Keluar" title="Keluar" onClick={() => { logout(); navigate('/nakes/masuk', { replace: true }); }}><LogOut size={14} /></button>
        </div>
      </aside>
      <div className="nk-backdrop" onClick={() => setOpen(false)} />

      <div className="nk-main">
        <header className="nk-head">
          <button className="nk-burger" aria-label="Buka menu" onClick={() => setOpen(true)}><Menu size={18} /></button>
          <div className="nk-faskes">
            <span className="nk-logo-sm">RS</span>
            <div><small>Faskes Pratama</small><b>{user?.faskes || 'RSUA Surabaya'}</b></div>
          </div>
          <span className="nk-online"><i /> Sistem Online · Sinkron 4 dtk lalu</span>
          <form className="nk-search" onSubmit={cari}>
            <Search size={14} />
            <input placeholder="Cari Pasien ID / NIK..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari pasien" />
          </form>
          <a className="nk-hotline" href="tel:119"><Phone size={13} /> Hotline</a>
          <button className="nk-bell" aria-label="Notifikasi" onClick={() => navigate('/nakes/intervensi')}><Bell size={16} /><i /></button>
          <span className="nk-av sm">{inisial(user?.nama)}</span>
        </header>
        <main className="nk-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
