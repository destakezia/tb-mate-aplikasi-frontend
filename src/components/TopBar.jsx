import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/** Header putih dengan judul di tengah. `back` = tampilkan tombol kembali. */
export default function TopBar({ title, back = false, onBack }) {
  const navigate = useNavigate();
  return (
    <header className="topbar">
      {back && (
        <button className="back" aria-label="Kembali" onClick={onBack || (() => navigate(-1))}>
          <ArrowLeft size={20} />
        </button>
      )}
      <h1>{title}</h1>
    </header>
  );
}
