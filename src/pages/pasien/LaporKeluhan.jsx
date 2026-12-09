import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, CircleCheck } from 'lucide-react';
import TopBar from '../../components/TopBar.jsx';
import Modal from '../../components/Modal.jsx';
import { kesehatan } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import '../../styles/kesehatan.css';
import '../../styles/pengobatan.css';

export default function LaporKeluhan() {
  const navigate = useNavigate();
  const { data: daftar } = useApi(() => kesehatan.daftarKeluhan(), []);
  const [pilih, setPilih] = useState([]);
  const [catatan, setCatatan] = useState('');
  const [foto, setFoto] = useState(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const fotoUrl = useMemo(() => (foto ? URL.createObjectURL(foto) : null), [foto]);

  const toggle = (k) => setPilih((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  const submit = async () => {
    setSending(true);
    const hasil = await kesehatan.kirimLaporan({ keluhan: pilih, catatan, foto });
    setSending(false);
    setSent(hasil);
  };

  return (
    <>
      <TopBar title="Lapor Keluhan TB" back />
      <div className="content">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 6 }}>Lapor Keluhan TB</h2>
          <p className="card-sub">Bantu kami memantau perkembangan kesehatanmu. Pilih keluhan terkait TBC yang kamu rasakan dalam 24 jam terakhir. Kamu tidak perlu menilai sendiri seberapa berat keluhannya, sistem akan menilainya.</p>

          <div className="section-label">Pilih Keluhan yang Dirasakan Hari Ini</div>
          <div className="chips">
            {(daftar || []).map((k) => (
              <button key={k} type="button" className={`chip ${pilih.includes(k) ? 'active' : ''}`} onClick={() => toggle(k)} aria-pressed={pilih.includes(k)}>
                {k}
              </button>
            ))}
          </div>

          <div className="section-label">Catatan Tambahan</div>
          <textarea className="textarea" placeholder="Ceritakan lebih rinci jika ada keluhan lain…" value={catatan} onChange={(e) => setCatatan(e.target.value)} />

          <div className="section-label">Foto Kondisi Fisik (Opsional)</div>
          {foto ? (
            <div className="photo-preview">
              <img src={fotoUrl} alt="Pratinjau foto kondisi" />
              <button onClick={() => setFoto(null)}>Hapus</button>
            </div>
          ) : (
            <label className="upload-box" style={{ margin: 0 }}>
              <Upload size={18} />
              Unggah foto kondisi fisik
              <input type="file" accept="image/*" onChange={(e) => setFoto(e.target.files?.[0] || null)} />
            </label>
          )}

          <button className="btn btn-primary" style={{ marginTop: 16 }} disabled={pilih.length === 0 || sending} onClick={submit}>
            {sending ? 'Mengirim…' : 'Lapor kondisi saat ini'}
          </button>
        </section>
      </div>

      <Modal
        open={Boolean(sent)}
        icon={<CircleCheck size={48} color="var(--primary)" strokeWidth={1.6} />}
        title="Laporan Terkirim"
        actions={
          <>
            <button className="btn btn-primary" onClick={() => navigate('/pasien/beranda', { replace: true })}>Kembali ke beranda</button>
            <button className="btn btn-outline" onClick={() => navigate('/pasien/kesehatan/riwayat', { replace: true })}>Lihat riwayat laporan</button>
          </>
        }
      >
        <p>Laporan berhasil terkirim. Data ini membantu kami memantau kesehatanmu</p>
        {sent?.tingkat && (
          <div className={`triase-box triase-${sent.level}`}>
            <span className={`badge badge-tingkat-${sent.tingkat}`}>{sent.tingkat}</span>
            <p>{sent.saran}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
