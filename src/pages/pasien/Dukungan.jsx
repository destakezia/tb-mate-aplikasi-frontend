import { useNavigate } from 'react-router-dom';
import { BookOpen, MessagesSquare, UserRound, ChevronRight, Siren, Phone } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import { kesehatan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/dukungan.css';

const MENU = [
  { to: '/pasien/dukungan/edukasi', Icon: BookOpen, title: 'Pusat Edukasi TB', desc: 'Artikel dan video tentang TBC dan pengobatan' },
  { to: '/pasien/dukungan/forum', Icon: MessagesSquare, title: 'Forum Peer Support', desc: 'Berbagi cerita secara anonim bersama sesama' },
  { to: '/pasien/dukungan/pendamping', Icon: UserRound, title: 'Pendamping Saya', desc: 'Hubungi kader yang mendampingimu.' },
];

export default function Dukungan() {
  const navigate = useNavigate();
  const { data: faskes } = useApi(() => kesehatan.faskes(), []);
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
        <section className="card darurat">
          <div className="darurat-head">
            <span className="icon-box"><Siren size={20} /></span>
            <div>
              <b>Bantuan Darurat</b>
              <span>Batuk darah banyak, sesak napas berat, atau pingsan? Jangan tunggu, segera minta bantuan.</span>
            </div>
          </div>
          <div className="grid2">
            <a className="btn btn-red" href="tel:119"><Phone size={15} /> Telepon 119</a>
            <a className="btn btn-outline-red" href={`tel:${(faskes?.telepon || '').replace(/[^\d+]/g, '')}`}>Hubungi faskes</a>
          </div>
          {faskes && <small className="xs muted">{faskes.nama} · {faskes.telepon}</small>}
        </section>
      </div>
    </>
  );
}
