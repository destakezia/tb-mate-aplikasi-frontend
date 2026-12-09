import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import PasienLayout from './components/PasienLayout.jsx';

import Splash from './pages/auth/Splash.jsx';
import SignIn from './pages/auth/SignIn.jsx';
import SignUp from './pages/auth/SignUp.jsx';
import RoleSelect from './pages/auth/RoleSelect.jsx';
import Kenalan from './pages/auth/Kenalan.jsx';
import LupaSandi from './pages/auth/LupaSandi.jsx';
import {
  ProfilSaya, PengaturanNotifikasi, Bahasa, KeamananAkun, KebijakanPrivasi, Bantuan, WilayahKerja, ModePrivat,
} from './pages/akun/Akun.jsx';
import KaderLayout from './components/KaderLayout.jsx';
import KaderBeranda from './pages/kader/KaderBeranda.jsx';
import InboxUrgensi from './pages/kader/InboxUrgensi.jsx';
import { TugasDetail, TugasBaru } from './pages/kader/Tugas.jsx';
import Panggilan from './pages/kader/Panggilan.jsx';
import PasienList from './pages/kader/PasienList.jsx';
import PasienDetail from './pages/kader/PasienDetail.jsx';
import PasienBaru from './pages/kader/PasienBaru.jsx';
import { FollowUpForm, FollowUpRiwayat } from './pages/kader/FollowUp.jsx';
import {
  KunjunganList, KunjunganForm, KunjunganNavigasi, KunjunganRekam, KunjunganHasil, KunjunganRiwayatDetail,
} from './pages/kader/Kunjungan.jsx';
import ProfilKader from './pages/kader/ProfilKader.jsx';

import NakesLayout from './components/nakes/NakesLayout.jsx';
import NakesMasuk from './pages/nakes/NakesMasuk.jsx';
import NakesLupaSandi from './pages/nakes/NakesLupaSandi.jsx';
import PilihAkses from './pages/nakes/PilihAkses.jsx';
import Dashboard from './pages/nakes/Dashboard.jsx';
import Intervensi from './pages/nakes/Intervensi.jsx';
import ManajemenPasien from './pages/nakes/ManajemenPasien.jsx';
import ManajemenKader from './pages/nakes/ManajemenKader.jsx';
import Laporan from './pages/nakes/Laporan.jsx';
import Pengaturan from './pages/nakes/Pengaturan.jsx';

import Beranda from './pages/pasien/Beranda.jsx';
import Notifikasi from './pages/pasien/Notifikasi.jsx';
import Pengobatan from './pages/pasien/Pengobatan.jsx';
import KalenderDetail from './pages/pasien/KalenderDetail.jsx';
import Kesehatan from './pages/pasien/Kesehatan.jsx';
import LaporKeluhan from './pages/pasien/LaporKeluhan.jsx';
import RiwayatLaporan from './pages/pasien/RiwayatLaporan.jsx';
import Dukungan from './pages/pasien/Dukungan.jsx';
import Edukasi from './pages/pasien/Edukasi.jsx';
import Artikel from './pages/pasien/Artikel.jsx';
import Forum from './pages/pasien/Forum.jsx';
import CeritaDetail from './pages/pasien/CeritaDetail.jsx';
import PostingCerita from './pages/pasien/PostingCerita.jsx';
import PendampingSaya from './pages/pasien/PendampingSaya.jsx';
import Profil from './pages/pasien/Profil.jsx';
import Asisten from './pages/pasien/Asisten.jsx';

/** Halaman yang butuh login. `role` = peran yang boleh membuka. */
function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to={role === 'nakes' ? '/nakes/masuk' : '/masuk'} replace />;
  if (!user.role) return <Navigate to="/pilih-peran" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  // Dashboard tenaga kesehatan tampil lebar (web); peran lain tampil dalam bingkai HP.
  const { pathname } = useLocation();
  const frame = pathname.startsWith('/nakes') ? 'desk' : 'phone';

  return (
    <AuthProvider>
      <div className={frame}>
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/kenalan" element={<Kenalan />} />
          <Route path="/masuk" element={<SignIn />} />
          <Route path="/lupa-sandi" element={<LupaSandi />} />
          <Route path="/daftar" element={<SignUp />} />
          <Route path="/pilih-peran" element={<RoleSelect />} />

          {/* ---------- TENAGA KESEHATAN (dashboard web) ---------- */}
          <Route path="/nakes/masuk" element={<NakesMasuk />} />
          <Route path="/nakes/lupa-sandi" element={<NakesLupaSandi />} />
          <Route path="/nakes/pilih-akses" element={<Protected role="nakes"><PilihAkses /></Protected>} />
          <Route path="/nakes" element={<Protected role="nakes"><NakesLayout /></Protected>}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="intervensi" element={<Intervensi />} />
            <Route path="pasien" element={<ManajemenPasien />} />
            <Route path="kader" element={<ManajemenKader />} />
            <Route path="laporan" element={<Laporan />} />
            <Route path="pengaturan" element={<Pengaturan />} />
          </Route>

          {/* ---------- KADER / PMO ---------- */}
          <Route path="/kader/panggilan/:id" element={<Protected role="kader"><Panggilan /></Protected>} />
          <Route path="/kader/kunjungan/:id/navigasi" element={<Protected role="kader"><KunjunganNavigasi /></Protected>} />
          <Route path="/kader" element={<Protected role="kader"><KaderLayout /></Protected>}>
            <Route index element={<Navigate to="beranda" replace />} />
            <Route path="beranda" element={<KaderBeranda />} />
            <Route path="inbox" element={<InboxUrgensi />} />
            <Route path="tugas/baru" element={<TugasBaru />} />
            <Route path="tugas/:id" element={<TugasDetail />} />
            <Route path="pasien" element={<PasienList />} />
            <Route path="pasien/baru" element={<PasienBaru />} />
            <Route path="pasien/:id" element={<PasienDetail />} />
            <Route path="follow-up" element={<FollowUpForm />} />
            <Route path="follow-up/riwayat" element={<FollowUpRiwayat />} />
            <Route path="kunjungan" element={<KunjunganList />} />
            <Route path="kunjungan/baru" element={<KunjunganForm />} />
            <Route path="kunjungan/riwayat/:id" element={<KunjunganRiwayatDetail />} />
            <Route path="kunjungan/:id/edit" element={<KunjunganForm />} />
            <Route path="kunjungan/:id/rekam" element={<KunjunganRekam />} />
            <Route path="kunjungan/:id/catat" element={<KunjunganHasil />} />
            <Route path="profil" element={<ProfilKader />} />
            <Route path="profil/saya" element={<ProfilSaya />} />
            <Route path="profil/notifikasi" element={<PengaturanNotifikasi />} />
            <Route path="profil/bahasa" element={<Bahasa />} />
            <Route path="profil/keamanan" element={<KeamananAkun />} />
            <Route path="profil/privasi" element={<KebijakanPrivasi />} />
            <Route path="profil/bantuan" element={<Bantuan />} />
            <Route path="profil/wilayah" element={<WilayahKerja />} />
          </Route>

          {/* ---------- PASIEN ---------- */}

          <Route path="/pasien" element={<Protected role="pasien"><PasienLayout /></Protected>}>
            <Route index element={<Navigate to="beranda" replace />} />
            <Route path="beranda" element={<Beranda />} />
            <Route path="notifikasi" element={<Notifikasi />} />
            <Route path="pengobatan" element={<Pengobatan />} />
            <Route path="pengobatan/kalender" element={<KalenderDetail />} />
            <Route path="kesehatan" element={<Kesehatan />} />
            <Route path="kesehatan/lapor" element={<LaporKeluhan />} />
            <Route path="kesehatan/riwayat" element={<RiwayatLaporan />} />
            <Route path="dukungan" element={<Dukungan />} />
            <Route path="dukungan/edukasi" element={<Edukasi />} />
            <Route path="dukungan/edukasi/:id" element={<Artikel />} />
            <Route path="dukungan/forum" element={<Forum />} />
            <Route path="dukungan/forum/posting" element={<PostingCerita />} />
            <Route path="dukungan/forum/:id" element={<CeritaDetail />} />
            <Route path="dukungan/pendamping" element={<PendampingSaya />} />
            <Route path="profil" element={<Profil />} />
            <Route path="profil/saya" element={<ProfilSaya />} />
            <Route path="profil/notifikasi" element={<PengaturanNotifikasi />} />
            <Route path="profil/mode-privat" element={<ModePrivat />} />
            <Route path="profil/bahasa" element={<Bahasa />} />
            <Route path="profil/keamanan" element={<KeamananAkun />} />
            <Route path="profil/privasi" element={<KebijakanPrivasi />} />
            <Route path="profil/bantuan" element={<Bantuan />} />
            <Route path="asisten" element={<Asisten />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
