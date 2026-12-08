import { useNavigate } from 'react-router-dom';
import { BookOpen, MessagesSquare, UserRound, ChevronRight } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import '../../styles/dukungan.css';

const MENU = [
  { to: '/pasien/dukungan/edukasi', Icon: BookOpen, title: 'Pusat Edukasi TB', desc: 'Artikel dan video tentang TBC dan pengobatan' },
  { to: '/pasien/dukungan/forum', Icon: MessagesSquare, title: 'Forum Peer Support', desc: 'Berbagi cerita secara anonim bersama sesama' },
  { to: '/pasien/dukungan/pendamping', Icon: UserRound, title: 'Pendamping Saya', desc: 'Hubungi kader yang mendampingimu.' },
];

export default function Dukungan() {
  const navigate = useNavigate();
  return (
    <>
      <TopBar title="Dukungan" />
      <div className="content">
        {MENU.map(({ to, Icon, title, desc }) => (
          <button key={to} className="menu-card" onClick={() => navigate(to)}>
            <span className="icon-box"><Icon size={20} /></span>
            <div>
              <b>{title}</b>
              <span>{desc}</span>
            </div>
            <ChevronRight className="chev" size={18} />
          </button>
        ))}
      </div>
    </>
  );
}
