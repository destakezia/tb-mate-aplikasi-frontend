/**
 * Halaman menu Profil yang dipakai bersama oleh pasien & kader:
 * Profil Saya, Pengaturan Notifikasi, Bahasa, Keamanan Akun, Kebijakan Privasi, Bantuan & FAQ, Wilayah Kerja (kader).
 * Desain mengikuti pola kartu & form yang sudah ada di Figma (TopBar putih, kartu, tombol hijau).
 */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CircleCheck, ChevronDown, MapPin, Phone, Building2, Users, MessageCircle, Mail, Check } from 'lucide-react';
import { akun, auth, profil, kader } from '../../services/api.js';
import useApi from '../../services/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import TopBar from '../../components/TopBar.jsx';
import Modal from '../../components/Modal.jsx';
import PasswordInput from '../../components/PasswordInput.jsx';
import '../../styles/profil.css';

function Berhasil({ open, title, text, onClose }) {
  return (
    <Modal open={open} tone="green" icon={<CircleCheck size={48} color="var(--primary)" />} title={title}
      actions={<button className="btn btn-primary" onClick={onClose}>Oke</button>}>
      <p>{text}</p>
    </Modal>
  );
}

function Toggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)}><i /></button>
  );
}

/* ---------------- Foto profil (ganti / hapus) ---------------- */
function FotoProfil({ foto, nama, keterangan, onChange, onError }) {
  const { updateUser } = useAuth();
  const input = useRef(null);
  const [busy, setBusy] = useState('');

  const jalankan = async (jenis, aksi) => {
    setBusy(jenis);
    onError('');
    try {
      const res = await aksi();
      onChange(res.foto || null);
      updateUser({ foto: res.foto || null });
    } catch (e) {
      onError(e.message || 'Foto gagal disimpan.');
    } finally {
      setBusy('');
    }
  };

  const pilih = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return onError('Pilih berkas gambar (JPG/PNG).');
    jalankan('unggah', () => akun.gantiFoto(file));
  };

  return (
    <div className="profile-photo">
      <button type="button" className="avatar-edit" onClick={() => input.current?.click()} disabled={!!busy} aria-label="Ganti foto profil">
        <span className="avatar">{foto ? <img src={foto} alt="" /> : (nama[0] || '?')}</span>
        <span className="cam"><Camera size={14} /></span>
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={pilih} />
      <div className="photo-actions">
        <button type="button" className="link-btn" onClick={() => input.current?.click()} disabled={!!busy}>
          {busy === 'unggah' ? 'Mengunggah…' : foto ? 'Ganti foto' : 'Tambah foto'}
        </button>
        {foto && (
          <button type="button" className="link-btn danger" onClick={() => jalankan('hapus', akun.hapusFoto)} disabled={!!busy}>
            {busy === 'hapus' ? 'Menghapus…' : 'Hapus'}
          </button>
        )}
      </div>
      <small className="muted">{keterangan}</small>
    </div>
  );
}

/* ---------------- Profil Saya ---------------- */
export function ProfilSaya() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const isKader = user?.role === 'kader';
  const { data } = useApi(() => (isKader ? kader.profil() : profil.get()), [isKader]);
  const [f, setF] = useState(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const [foto, setFoto] = useState(null);

  useEffect(() => {
    if (data) setFoto(data.foto || null);
  }, [data]);

  useEffect(() => {
    if (data) setF({ nama: user?.nama || data.nama, telepon: data.telepon || '', alamat: data.alamat || data.wilayah || '', tanggalLahir: data.tanggalLahir || '', gender: data.gender || '' });
  }, [data, user?.nama]);

  if (!f) return <><TopBar title="Profil Saya" back /><div className="empty">Memuat…</div></>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const simpan = async (e) => {
    e.preventDefault();
    if (!f.nama.trim()) return setErr('Nama lengkap wajib diisi.');
    if (f.telepon && !/^[+\d][\d\s-]{8,}$/.test(f.telepon)) return setErr('Nomor telepon tidak valid.');
    setErr('');
    setSaving(true);
    await akun.ubahProfil(f);
    updateUser({ nama: f.nama.trim() });
    setSaving(false);
    setOk(true);
  };

  return (
    <>
      <TopBar title="Profil Saya" back />
      <form className="content" onSubmit={simpan} noValidate>
        <FotoProfil foto={foto} nama={f.nama} keterangan={isKader ? data.peran : `ID Pasien: ${data.id}`} onChange={setFoto} onError={setErr} />
        <div className="card form-card">
          <div className="field"><label htmlFor="p-nama">Nama Lengkap<span className="req">*</span></label><input id="p-nama" className="input" value={f.nama} onChange={set('nama')} /></div>
          <div className="field"><label htmlFor="p-email">Email</label><input id="p-email" className="input" value={user?.email || data.email} disabled /></div>
          <div className="field"><label htmlFor="p-telp">Nomor Telepon</label><input id="p-telp" className="input" inputMode="tel" placeholder="+62 8xx-xxxx-xxxx" value={f.telepon} onChange={set('telepon')} /></div>
          {!isKader && (
            <div className="grid2">
              <div className="field"><label htmlFor="p-tgl">Tanggal Lahir</label><input id="p-tgl" type="date" className="input" value={f.tanggalLahir} onChange={set('tanggalLahir')} /></div>
              <div className="field">
                <label htmlFor="p-gender">Jenis Kelamin</label>
                <select id="p-gender" className="input" value={f.gender} onChange={set('gender')}>
                  <option value="">Pilih</option><option>Perempuan</option><option>Laki-Laki</option>
                </select>
              </div>
            </div>
          )}
          <div className="field"><label htmlFor="p-alamat">{isKader ? 'Wilayah Tugas' : 'Alamat'}</label><textarea id="p-alamat" className="textarea" rows={2} value={f.alamat} onChange={set('alamat')} /></div>
          {err && <p className="error-text">{err}</p>}
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan perubahan'}</button>
        </div>
      </form>
      <Berhasil open={ok} title="Profil Diperbarui" text="Data diri kamu berhasil disimpan." onClose={() => navigate(-1)} />
    </>
  );
}

/* ---------------- Pengaturan Notifikasi ---------------- */
export function PengaturanNotifikasi() {
  const { user } = useAuth();
  const isKader = user?.role === 'kader';
  const { data, setData } = useApi(() => akun.preferensi(), []);
  if (!data) return <><TopBar title="Pengaturan Notifikasi" back /><div className="empty">Memuat…</div></>;
  const ubah = (k, v) => { setData({ ...data, [k]: v }); akun.simpanPreferensi({ [k]: v }); };

  const daftar = isKader
    ? [['pengingatObat', 'Inbox urgensi', 'Pasien telat minum obat atau melapor gejala berat'], ['pengingatKontrol', 'Jadwal kunjungan', 'Pengingat 1 jam sebelum kunjungan rumah'], ['pesanKader', 'Pesan dari faskes', 'Instruksi dan penugasan dari tenaga kesehatan'], ['forum', 'Ringkasan mingguan', 'Rekap performa pendampingan setiap Senin']]
    : [['pengingatObat', 'Pengingat minum obat', 'Alarm setiap jadwal minum obat'], ['pengingatKontrol', 'Jadwal kontrol', 'Pengingat H-1 sebelum kontrol ke faskes'], ['pesanKader', 'Pesan dari kader', 'Catatan dan pesan dari pendamping'], ['forum', 'Aktivitas forum', 'Balasan dan dukungan pada ceritamu']];

  return (
    <>
      <TopBar title="Pengaturan Notifikasi" back />
      <div className="content">
        <section className="card menu-list">
          {daftar.map(([k, t, d]) => (
            <div key={k} className="menu-item">
              <div><b>{t}</b><span>{d}</span></div>
              <span className="chev"><Toggle on={data[k]} onChange={(v) => ubah(k, v)} label={t} /></span>
            </div>
          ))}
        </section>
        {!isKader && (
          <section className="card stack">
            <h2 className="card-title" style={{ margin: 0 }}>Alarm Minum Obat</h2>
            <div className="field">
              <label htmlFor="n-jam">Jam pengingat</label>
              <input id="n-jam" type="time" className="input" value={data.jamPengingat} onChange={(e) => ubah('jamPengingat', e.target.value)} disabled={!data.pengingatObat} />
            </div>
            <div className="row-between small"><span>Bunyikan suara alarm</span><Toggle on={data.suaraAlarm} onChange={(v) => ubah('suaraAlarm', v)} label="Suara alarm" /></div>
            <p className="xs muted" style={{ margin: 0 }}>Jam ini mengikuti jadwal dari faskes. Ubah hanya jika kamu sudah berdiskusi dengan kader atau dokter.</p>
          </section>
        )}
      </div>
    </>
  );
}

/* ---------------- Mode Privat & Offline (pasien) ---------------- */
export function ModePrivat() {
  const { data, setData } = useApi(() => akun.preferensi(), []);
  const [online, setOnline] = useState(navigator.onLine);
  const [sinkron, setSinkron] = useState(null); // null | 'proses' | 'ok'
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (!data) return <><TopBar title="Mode Privat & Offline" back /><div className="empty">Memuat…</div></>;
  const ubah = (k, v) => { setData({ ...data, [k]: v }); akun.simpanPreferensi({ [k]: v }); };
  const sinkronkan = () => { setSinkron('proses'); setTimeout(() => setSinkron('ok'), 900); };

  return (
    <>
      <TopBar title="Mode Privat & Offline" back />
      <div className="content">
        <section className="card stack">
          <h2 className="card-title" style={{ margin: 0 }}>Mode Privat</h2>
          <div className="row-between small gap-12">
            <div><b>Samarkan notifikasi</b><p className="xs muted" style={{ margin: '2px 0 0' }}>Layar kunci tidak menampilkan kata &quot;TB&quot; maupun nama obat</p></div>
            <Toggle on={data.samarkanNotifikasi} onChange={(v) => ubah('samarkanNotifikasi', v)} label="Samarkan notifikasi" />
          </div>
          <div className="notif-preview" aria-label="Contoh tampilan notifikasi di layar kunci">
            <small>Contoh di layar kunci</small>
            {data.samarkanNotifikasi
              ? <div><b>Pengingat harian</b><span>Saatnya rutinitas pagi kamu · 07.00</span></div>
              : <div><b>TB Mate</b><span>Waktunya minum Isoniazid + Rifampisin · 07.00</span></div>}
          </div>
          <hr className="sep" />
          <div className="row-between small gap-12">
            <div><b>Izinkan kader pendamping melihat dataku</b><p className="xs muted" style={{ margin: '2px 0 0' }}>Kepatuhan minum obat, keluhan, dan jadwal kontrol. Bisa kamu cabut kapan saja.</p></div>
            <Toggle on={data.aksesPendamping} onChange={(v) => ubah('aksesPendamping', v)} label="Akses kader pendamping" />
          </div>
          {!data.aksesPendamping && <p className="xs" style={{ margin: 0, color: 'var(--red)' }}>Kader tidak bisa memantau perkembanganmu. Tenaga kesehatan di faskes tetap bisa melihat datamu untuk keperluan pengobatan.</p>}
        </section>
        <section className="card stack">
          <h2 className="card-title" style={{ margin: 0 }}>Mode Offline</h2>
          <div className="row-between small gap-12">
            <div><b>Simpan pencatatan saat tidak ada sinyal</b><p className="xs muted" style={{ margin: '2px 0 0' }}>Konfirmasi minum obat dan laporan keluhan disimpan di HP, lalu dikirim otomatis saat sinyal kembali</p></div>
            <Toggle on={data.modeOffline} onChange={(v) => ubah('modeOffline', v)} label="Mode offline" />
          </div>
          <div className={`sync-box ${online ? 'on' : 'off'}`}>
            <span className="dot" />
            <div>
              <b>{online ? 'Terhubung ke internet' : 'Tidak ada koneksi'}</b>
              <span>{sinkron === 'ok' ? 'Semua data sudah tersinkron' : online ? 'Data akan disinkronkan otomatis' : 'Pencatatan disimpan di HP sementara'}</span>
            </div>
          </div>
          <button className="btn btn-outline" disabled={!online || sinkron === 'proses'} onClick={sinkronkan}>
            {sinkron === 'proses' ? 'Menyinkronkan…' : 'Sinkronkan sekarang'}
          </button>
        </section>
      </div>
    </>
  );
}

/* ---------------- Bahasa ---------------- */
const BAHASA = [['id', 'Bahasa Indonesia', 'Indonesia'], ['jv', 'Basa Jawa', 'Jawa'], ['en', 'English', 'Inggris']];
export const namaBahasa = (kode) => (BAHASA.find((b) => b[0] === kode) || BAHASA[0])[2];

export function Bahasa() {
  const navigate = useNavigate();
  const { data, setData } = useApi(() => akun.preferensi(), []);
  if (!data) return <><TopBar title="Bahasa" back /><div className="empty">Memuat…</div></>;
  const pilih = async (kode) => { setData({ ...data, bahasa: kode }); await akun.simpanPreferensi({ bahasa: kode }); };

  return (
    <>
      <TopBar title="Bahasa" back />
      <div className="content">
        <section className="card menu-list" role="radiogroup" aria-label="Pilih bahasa">
          {BAHASA.map(([kode, label]) => (
            <button key={kode} role="radio" aria-checked={data.bahasa === kode} className="menu-item" onClick={() => pilih(kode)}>
              <div><b>{label}</b></div>
              <span className={`radio-dot chev ${data.bahasa === kode ? 'on' : ''}`}>{data.bahasa === kode && <Check size={12} />}</span>
            </button>
          ))}
        </section>
        <p className="xs muted" style={{ margin: 0 }}>Terjemahan Basa Jawa dan English masih tahap uji coba. Sebagian teks tetap tampil dalam Bahasa Indonesia.</p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>Simpan</button>
      </div>
    </>
  );
}

/* ---------------- Keamanan Akun ---------------- */
export function KeamananAkun() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [f, setF] = useState({ lama: '', baru: '', ulang: '' });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const simpan = async (e) => {
    e.preventDefault();
    if (!f.lama || !f.baru) return setErr('Semua kolom wajib diisi.');
    if (f.baru.length < 8) return setErr('Kata sandi baru minimal 8 karakter.');
    if (f.baru !== f.ulang) return setErr('Konfirmasi kata sandi tidak sama.');
    setErr('');
    setSaving(true);
    try {
      await auth.ubahSandi(user?.email, f.lama, f.baru);
      setOk(true);
    } catch (er) {
      setErr(er.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <TopBar title="Keamanan Akun" back />
      <form className="content" onSubmit={simpan} noValidate>
        <div className="card form-card">
          <h2 className="card-title" style={{ margin: 0 }}>Ubah Kata Sandi</h2>
          <p className="card-sub">Gunakan minimal 8 karakter. Jangan bagikan kata sandi kepada siapa pun, termasuk petugas.</p>
          <div className="field"><label htmlFor="k-lama">Kata Sandi Lama<span className="req">*</span></label><PasswordInput id="k-lama" placeholder="Masukkan kata sandi lama" value={f.lama} onChange={set('lama')} /></div>
          <div className="field"><label htmlFor="k-baru">Kata Sandi Baru<span className="req">*</span></label><PasswordInput id="k-baru" placeholder="Masukkan kata sandi baru" value={f.baru} onChange={set('baru')} /></div>
          <div className="field"><label htmlFor="k-ulang">Konfirmasi Kata Sandi Baru<span className="req">*</span></label><PasswordInput id="k-ulang" placeholder="Ulangi kata sandi baru" value={f.ulang} onChange={set('ulang')} /></div>
          {err && <p className="error-text">{err}</p>}
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan kata sandi'}</button>
        </div>
      </form>
      <Berhasil open={ok} title="Kata Sandi Diganti" text="Gunakan kata sandi baru saat masuk berikutnya." onClose={() => navigate(-1)} />
    </>
  );
}

/* ---------------- Kebijakan Privasi ---------------- */
const PRIVASI = [
  ['Data yang kami kumpulkan', 'Nama, email, nomor telepon, alamat, jadwal dan riwayat minum obat, video konfirmasi minum obat, keluhan kesehatan, serta catatan kunjungan kader.'],
  ['Cara data digunakan', 'Data dipakai untuk mengingatkan jadwal obat, memantau kepatuhan pengobatan, dan membantu kader serta tenaga kesehatan menindaklanjuti keluhanmu.'],
  ['Siapa yang dapat melihat', 'Hanya kader pendamping dan tenaga kesehatan di faskes tempat kamu berobat. Postingan forum ditampilkan tanpa nama lengkap.'],
  ['Penyimpanan & keamanan', 'Data disimpan di server faskes mitra dan dikirim melalui koneksi terenkripsi. Video konfirmasi dihapus otomatis setelah pengobatan selesai.'],
  ['Hak kamu', 'Kamu dapat meminta salinan, perbaikan, atau penghapusan data dengan menghubungi tim dukungan melalui menu Bantuan & FAQ.'],
];

export function KebijakanPrivasi() {
  return (
    <>
      <TopBar title="Kebijakan Privasi" back />
      <div className="content">
        <section className="card stack">
          <p className="xs muted" style={{ margin: 0 }}>Terakhir diperbarui: 1 Agustus 2026</p>
          {PRIVASI.map(([j, isi]) => (
            <div key={j}>
              <h2 className="card-title" style={{ marginBottom: 4 }}>{j}</h2>
              <p className="card-sub">{isi}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}

/* ---------------- Bantuan & FAQ ---------------- */
export function Bantuan() {
  const { data } = useApi(() => akun.faq(), []);
  const [buka, setBuka] = useState(0);
  const [pesan, setPesan] = useState('');
  const [sending, setSending] = useState(false);
  const [ok, setOk] = useState(false);

  const kirim = async (e) => {
    e.preventDefault();
    if (!pesan.trim()) return;
    setSending(true);
    await akun.kirimBantuan(pesan);
    setSending(false);
    setPesan('');
    setOk(true);
  };

  return (
    <>
      <TopBar title="Bantuan & FAQ" back />
      <div className="content">
        <h2 className="card-title" style={{ margin: 0 }}>Pertanyaan yang sering diajukan</h2>
        <section className="card menu-list">
          {(data || []).map((f, i) => (
            <div key={f.q} className="faq">
              <button className="menu-item" aria-expanded={buka === i} onClick={() => setBuka(buka === i ? -1 : i)}>
                <div><b>{f.q}</b></div>
                <ChevronDown className="chev" size={16} style={{ transform: buka === i ? 'rotate(180deg)' : 'none' }} />
              </button>
              {buka === i && <p className="faq-a">{f.a}</p>}
            </div>
          ))}
        </section>

        <form className="card form-card" onSubmit={kirim}>
          <h2 className="card-title" style={{ margin: 0 }}>Masih butuh bantuan?</h2>
          <p className="card-sub">Tulis pertanyaanmu, tim dukungan TB Mate akan membalas melalui email dalam 1×24 jam.</p>
          <textarea className="textarea" rows={3} placeholder="Tulis pertanyaan atau kendala kamu..." value={pesan} onChange={(e) => setPesan(e.target.value)} aria-label="Pesan untuk tim dukungan" />
          <button className="btn btn-primary" disabled={sending || !pesan.trim()}>{sending ? 'Mengirim…' : 'Kirim pesan'}</button>
          <div className="grid2">
            <a className="btn btn-outline btn-sm" style={{ width: '100%' }} href="https://wa.me/6281100001234" target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a>
            <a className="btn btn-outline btn-sm" style={{ width: '100%' }} href="mailto:bantuan@tbmate.id"><Mail size={14} /> Email</a>
          </div>
        </form>
      </div>
      <Berhasil open={ok} title="Pesan Terkirim" text="Terima kasih, tim kami akan segera membalas pesanmu." onClose={() => setOk(false)} />
    </>
  );
}

/* ---------------- Wilayah Kerja (kader) ---------------- */
export function WilayahKerja() {
  const { data: p } = useApi(() => kader.profil(), []);
  const { data: pasien } = useApi(() => kader.pasien(), []);
  if (!p) return <><TopBar title="Wilayah Kerja" back /><div className="empty">Memuat…</div></>;
  return (
    <>
      <TopBar title="Wilayah Kerja" back />
      <div className="content">
        <section className="card stack">
          <div className="row-gap"><span className="icon-box"><MapPin size={16} /></span><div><b className="small">{p.wilayah}</b><div className="xs muted">Wilayah tugas pendampingan</div></div></div>
          <div className="row-gap"><span className="icon-box"><Building2 size={16} /></span><div><b className="small">{p.instansi}</b><div className="xs muted">Faskes yang terhubung</div></div></div>
          <div className="row-gap"><span className="icon-box"><Users size={16} /></span><div><b className="small">{pasien?.length ?? '-'} pasien</b><div className="xs muted">Sedang didampingi</div></div></div>
          <a className="btn btn-outline" href="tel:0315501234"><Phone size={14} /> Hubungi faskes</a>
        </section>
        <h2 className="card-title" style={{ margin: 0 }}>Faskes lain di wilayah ini</h2>
        <section className="card menu-list">
          {[['Puskesmas Sukolilo', 'Jl. Raya Sukolilo No 1 · 1.2 km'], ['Puskesmas Keputih', 'Jl. Keputih Tegal No 2 · 2.4 km'], ['Puskesmas Mulyorejo', 'Jl. Mulyorejo Utara No 201 · 3.1 km']].map(([n, a]) => (
            <div key={n} className="menu-item"><span className="icon-box"><Building2 size={16} /></span><div><b>{n}</b><span>{a}</span></div></div>
          ))}
        </section>
      </div>
    </>
  );
}
