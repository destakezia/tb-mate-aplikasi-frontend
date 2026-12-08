import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Siren, Users, UserCog, FileBarChart, Settings, Search, Phone, Bell, LogOut, Menu, ChevronDown, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { telemetri } from '../../data/mockNakes.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { inisialSapaan } from '../../utils/tanggal.js';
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
  const [pop, setPop] = useState(null); // 'notif' | 'me' | null
  const { pathname } = useLocation();
  const judul = pathname.startsWith('/nakes/dashboard') ? 'Dashboard Overview' : (MENU.find((m) => pathname.startsWith(m.to))?.label || '');
  const notif = telemetri.slice(0, 5);
  useEffect(() => setPop(null), [pathname]);
  const keluar = () => { logout(); navigate('/nakes/masuk', { replace: true }); };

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
          <span className="nk-av">{inisialSapaan(user?.nama)}</span>
          <div><b>{user?.nama}</b><small>{user?.jabatan || 'Petugas Faskes'}</small></div>
          <button aria-label="Keluar" title="Keluar" onClick={keluar}><LogOut size={14} /></button>
        </div>
      </aside>
      <div className="nk-backdrop" onClick={() => setOpen(false)} />

      <div className="nk-main">
        <header className="nk-head">
          <button className="nk-burger" aria-label="Buka menu" onClick={() => setOpen(true)}><Menu size={18} /></button>
          <div className="nk-faskes">
            <span className="nk-logo-sm">RS</span>
            <div><small>Faskes Partner</small><b>{user?.faskes || 'RSUA Surabaya'}</b></div>
          </div>
          <span className="nk-online"><i /> Sistem Online · Sinkron 44 dtk lalu</span>
          <span className="nk-crumb">/ {judul}</span>
          <form className="nk-search" onSubmit={cari}>
            <Search size={14} />
            <input placeholder="Cari Pasien ID / NIK..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari pasien" />
          </form>
          <a className="nk-hotline" href="tel:119"><Phone size={13} /> Hotline</a>
          <div className="nk-me">
            <button className="nk-bell" aria-label={`Notifikasi, ${notif.length} baru`} aria-expanded={pop === 'notif'} onClick={() => setPop(pop === 'notif' ? null : 'notif')}><Bell size={16} /><em>{notif.length}</em></button>
            {pop === 'notif' && (
              <div className="nk-notif">
                <h3>Notifikasi</h3>
                {notif.map((n) => (
                  <button key={n.id} className="item" onClick={() => navigate('/nakes/intervensi')}>
                    <AlertTriangle size={14} color={n.tipe === 'efek' || n.tipe === 'dosis' ? 'var(--red)' : 'var(--primary)'} />
                    <span><b>{n.pasien}</b> {n.isi}<small>{n.waktu}</small></span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="nk-me">
            <button aria-label="Menu akun" aria-expanded={pop === 'me'} onClick={() => setPop(pop === 'me' ? null : 'me')}><span className="nk-av sm dark">{inisialSapaan(user?.nama)}</span><ChevronDown size={14} /></button>
            {pop === 'me' && (
              <div className="nk-menu">
                <div className="who"><b>{user?.nama}</b><small>{user?.email}</small></div>
                <button onClick={() => navigate('/nakes/pengaturan')}><Settings size={14} /> Pengaturan</button>
                <button className="red" onClick={keluar}><LogOut size={14} /> Keluar</button>
              </div>
            )}
          </div>
        </header>
        <main className="nk-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
