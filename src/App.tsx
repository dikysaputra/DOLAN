import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { OfflineIndicator } from './components/OfflineIndicator';
import { BerandaPage } from './pages/BerandaPage';
import { LatihanPage } from './pages/LatihanPage';
import { LatihanPlayPage } from './pages/LatihanPlayPage';
import { MasukArenaPage } from './pages/MasukArenaPage';
import { NotifikasiPage } from './pages/NotifikasiPage';
import { PeringkatPage } from './pages/PeringkatPage';
import { ProfilPage } from './pages/ProfilPage';
import { RebutSawahPage } from './pages/RebutSawahPage';
import { SpeedClashPage } from './pages/SpeedClashPage';
import { SplashPage } from './pages/SplashPage';
import { audioManager } from './services/audioManager';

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
        <Route path="/beranda" element={<BerandaPage />} />
        <Route path="/arena" element={<MasukArenaPage />} />
        <Route path="/speed-clash/:roomCode" element={<SpeedClashPage />} />
        <Route path="/rebut-sawah/:roomCode" element={<RebutSawahPage />} />
        <Route path="/latihan" element={<LatihanPage />} />
        <Route path="/latihan/:moduleId" element={<LatihanPlayPage />} />
        <Route path="/peringkat" element={<PeringkatPage />} />
        <Route path="/profil" element={<ProfilPage />} />
        <Route path="/notifikasi" element={<NotifikasiPage />} />
        <Route path="*" element={<Navigate to="/beranda" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
