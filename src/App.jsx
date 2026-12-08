import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import PasienLayout from './components/PasienLayout.jsx';

import Splash from './pages/auth/Splash.jsx';
import SignIn from './pages/auth/SignIn.jsx';
import SignUp from './pages/auth/SignUp.jsx';
import RoleSelect from './pages/auth/RoleSelect.jsx';
import KaderComingSoon from './pages/kader/KaderComingSoon.jsx';

import Beranda from './pages/pasien/Beranda.jsx';
import Notifikasi from './pages/pasien/Notifikasi.jsx';
import Pengobatan from './pages/pasien/Pengobatan.jsx';
import KalenderDetail from './pages/pasien/KalenderDetail.jsx';
import Kesehatan from './pages/pasien/Kesehatan.jsx';
import LaporKeluhan from './pages/pasien/LaporKeluhan.jsx';
import RiwayatLaporan from './pages/pasien/RiwayatLaporan.jsx';

/** Halaman yang butuh login. `role` = peran yang boleh membuka. */
function Protected({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/masuk" replace />;
  if (!user.role) return <Navigate to="/pilih-peran" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <div className="phone">
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/masuk" element={<SignIn />} />
          <Route path="/daftar" element={<SignUp />} />
          <Route path="/pilih-peran" element={<RoleSelect />} />

          <Route path="/kader/*" element={<Protected role="kader"><KaderComingSoon /></Protected>} />

          <Route path="/pasien" element={<Protected role="pasien"><PasienLayout /></Protected>}>
            <Route index element={<Navigate to="beranda" replace />} />
            <Route path="beranda" element={<Beranda />} />
            <Route path="notifikasi" element={<Notifikasi />} />
            <Route path="pengobatan" element={<Pengobatan />} />
            <Route path="pengobatan/kalender" element={<KalenderDetail />} />
            <Route path="kesehatan" element={<Kesehatan />} />
            <Route path="kesehatan/lapor" element={<LaporKeluhan />} />
            <Route path="kesehatan/riwayat" element={<RiwayatLaporan />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
