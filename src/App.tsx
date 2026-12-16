import { ReactNode, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { OfflineIndicator } from './components/OfflineIndicator';
import { BerandaPage } from './pages/BerandaPage';
import { LatihanPage } from './pages/LatihanPage';
import { LatihanPlayPage } from './pages/LatihanPlayPage';
import { MasukArenaPage } from './pages/MasukArenaPage';
import { MasukPage } from './pages/MasukPage';
import { NotifikasiPage } from './pages/NotifikasiPage';
import { PeringkatPage } from './pages/PeringkatPage';
import { ProfilPage } from './pages/ProfilPage';
import { RebutSawahPage } from './pages/RebutSawahPage';
import { SpeedClashPage } from './pages/SpeedClashPage';
import { SplashPage } from './pages/SplashPage';
import { getAuthToken } from './services/api';
import { audioManager } from './services/audioManager';

function ProtectedRoute({ children }: { children: ReactNode }) {
  if (!getAuthToken()) {
    return <Navigate to="/masuk" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  useEffect(() => {
    audioManager.init();
    return () => {
      audioManager.disposeAll();
    };
  }, []);

  return (
    <BrowserRouter>
      <OfflineIndicator />
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/masuk" element={<MasukPage />} />
        <Route path="/beranda" element={<ProtectedRoute><BerandaPage /></ProtectedRoute>} />
        <Route path="/arena" element={<ProtectedRoute><MasukArenaPage /></ProtectedRoute>} />
        <Route path="/speed-clash/:roomCode" element={<ProtectedRoute><SpeedClashPage /></ProtectedRoute>} />
        <Route path="/rebut-sawah/:roomCode" element={<ProtectedRoute><RebutSawahPage /></ProtectedRoute>} />
        <Route path="/latihan" element={<ProtectedRoute><LatihanPage /></ProtectedRoute>} />
        <Route path="/latihan/:moduleId" element={<ProtectedRoute><LatihanPlayPage /></ProtectedRoute>} />
        <Route path="/peringkat" element={<ProtectedRoute><PeringkatPage /></ProtectedRoute>} />
        <Route path="/profil" element={<ProtectedRoute><ProfilPage /></ProtectedRoute>} />
        <Route path="/notifikasi" element={<ProtectedRoute><NotifikasiPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/beranda" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
