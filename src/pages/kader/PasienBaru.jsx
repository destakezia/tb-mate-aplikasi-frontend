import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import { kader } from '../../services/api.js';
import TopBar from '../../components/TopBar.jsx';
import Modal from '../../components/Modal.jsx';

const KOSONG = {
  nama: '', nik: '', tanggalLahir: '', gender: '', telepon: '', alamat: '',
  mulai: '', fase: 'Fase Intensif', persetujuan: false,
};

/** Kader mendaftarkan pasien baru yang akan didampinginya. */
export default function PasienBaru() {
  const navigate = useNavigate();
  const [f, setF] = useState(KOSONG);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [baru, setBaru] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.nama.trim() || !f.tanggalLahir || !f.gender || !f.telepon || !f.mulai) return setErr('Lengkapi semua kolom yang wajib diisi.');
    if (f.nik && !/^\d{16}$/.test(f.nik)) return setErr('NIK harus 16 digit angka.');
    if (!/^[+\d][\d\s-]{8,}$/.test(f.telepon)) return setErr('Nomor telepon tidak valid.');
    if (!f.persetujuan) return setErr('Pasien perlu menyetujui pendampingan lewat TB Mate terlebih dahulu.');
    setErr('');
    setSaving(true);
    setBaru(await kader.daftarPasien({ ...f, nama: f.nama.trim() }));
    setSaving(false);
  };

  return (
    <>
      <TopBar title="Pasien Baru" back />
      <form className="content" onSubmit={submit} noValidate>
        <div className="card form-card">
          <h2 className="card-title" style={{ margin: 0 }}>Daftarkan Pasien Baru</h2>
          <p className="card-sub">Isi data pasien yang akan kamu dampingi. Pasien akan menerima undangan untuk masuk ke aplikasi TB Mate.</p>
          <div className="field">
            <label htmlFor="nama">Nama Lengkap<span className="req">*</span></label>
            <input id="nama" className="input" placeholder="Masukkan nama pasien" value={f.nama} onChange={set('nama')} />
          </div>
          <div className="field">
            <label htmlFor="nik">NIK (Opsional)</label>
            <input id="nik" className="input" inputMode="numeric" maxLength={16} placeholder="16 digit NIK" value={f.nik} onChange={set('nik')} />
          </div>
          <div className="grid2">
            <div className="field">
              <label htmlFor="lahir">Tanggal Lahir<span className="req">*</span></label>
              <input id="lahir" type="date" className="input" value={f.tanggalLahir} onChange={set('tanggalLahir')} />
            </div>
            <div className="field">
              <label htmlFor="gender">Jenis Kelamin<span className="req">*</span></label>
              <select id="gender" className="input" value={f.gender} onChange={set('gender')}>
                <option value="">Pilih</option>
                <option>Perempuan</option>
                <option>Laki-Laki</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="telp">Nomor Telepon/WhatsApp<span className="req">*</span></label>
            <input id="telp" className="input" inputMode="tel" placeholder="08xx-xxxx-xxxx" value={f.telepon} onChange={set('telepon')} />
          </div>
          <div className="field">
            <label htmlFor="alamat">Alamat</label>
            <textarea id="alamat" className="textarea" placeholder="Masukkan alamat rumah pasien" value={f.alamat} onChange={set('alamat')} />
          </div>
          <div className="grid2">
            <div className="field">
              <label htmlFor="mulai">Mulai Pengobatan<span className="req">*</span></label>
              <input id="mulai" type="date" className="input" value={f.mulai} onChange={set('mulai')} />
            </div>
            <div className="field">
              <label htmlFor="fase">Fase</label>
              <select id="fase" className="input" value={f.fase} onChange={set('fase')}>
                <option>Fase Intensif</option>
                <option>Fase Lanjutan</option>
              </select>
            </div>
          </div>
          <label className="consent">
            <input type="checkbox" checked={f.persetujuan} onChange={set('persetujuan')} />
            <span>Pasien sudah setuju didampingi lewat TB Mate dan datanya dapat dilihat oleh kader serta faskes tempatnya berobat.</span>
          </label>
          {err && <p className="error-text">{err}</p>}
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Daftarkan pasien'}</button>
        </div>
      </form>
      <Modal
        open={Boolean(baru)}
        tone="green"
        icon={<CircleCheck size={48} color="var(--primary)" />}
        title="Pasien Terdaftar"
        actions={
          <>
            <button className="btn btn-primary" onClick={() => navigate(`/kader/pasien/${baru.id}`, { replace: true })}>Lihat detail pasien</button>
            <button className="btn btn-outline" onClick={() => navigate('/kader/pasien', { replace: true })}>Kembali ke daftar pasien</button>
          </>
        }
      >
        <p>{baru?.nama} berhasil ditambahkan ke daftar pasien dampinganmu dengan ID {baru?.id}.</p>
      </Modal>
    </>
  );
}
