import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Award,
  Flame,
  LogOut,
  Music,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { MobileShell } from '../components/MobileShell';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useAudioSettings } from '../hooks/useAudioSettings';
import { useStudentState } from '../hooks/useStudentState';
import { audioManager } from '../services/audioManager';
import { gameService } from '../services/gameService';

export const ProfilPage: React.FC = () => {
  const navigate = useNavigate();
  const { student, refreshAll } = useStudentState();
  const {
    settings: audioSettings,
    updateSettings: updateAudioSettings,
    toggleBgm,
    toggleSfx,
    toggleMuteAll,
  } = useAudioSettings();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  useEffect(() => {
    void audioManager.playBgm('home');
  }, []);

  const handleResetDemo = () => {
    audioManager.playSfx('click');
    gameService.resetAllDemoData();
    refreshAll();
    setResetNotice(true);
    window.setTimeout(() => setResetNotice(false), 2500);
  };

  return (
    <MobileShell theme="light" withBottomNav>
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="px-4 pt-5 pb-6 space-y-5"
      >
        {/* Profile Card */}
        <section className="rounded-3xl bg-[#315FE5] text-white p-5 shadow-lg shadow-[#315FE5]/25">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0">
              {student.initials}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-bold truncate">{student.name}</h1>
              <p className="text-xs text-blue-100 mt-0.5">
                {student.className} · {student.school}
              </p>
              <p className="text-[11px] font-mono text-blue-100/90 mt-1 tabular-nums">
                NIS {student.nis}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white/15 p-3">
              <p className="text-[11px] text-blue-100">Total poin kumulatif</p>
              <p className="font-display text-xl font-extrabold tabular-nums mt-0.5">
                {student.totalPoints.toLocaleString('id-ID')}
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 p-3">
              <p className="text-[11px] text-blue-100">Poin minggu ini</p>
              <p className="font-display text-xl font-extrabold text-[#5EEAD4] tabular-nums mt-0.5">
                {student.weeklyPoints}
              </p>
            </div>
          </div>
        </section>

        {/* Stats Summary */}
        <section className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 text-center">
            <Trophy className="w-5 h-5 text-[#F97316] mx-auto" />
            <p className="mt-1.5 font-display text-lg font-bold text-slate-900 tabular-nums">
              #{student.rank}
            </p>
            <p className="text-[11px] text-slate-500">Peringkat</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 text-center">
            <Target className="w-5 h-5 text-[#315FE5] mx-auto" />
            <p className="mt-1.5 font-display text-lg font-bold text-slate-900 tabular-nums">
              {student.accuracy}%
            </p>
            <p className="text-[11px] text-slate-500">Akurasi</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 text-center">
            <Flame className="w-5 h-5 text-teal-600 mx-auto" />
            <p className="mt-1.5 font-display text-lg font-bold text-slate-900 tabular-nums">
              {student.streakDays} hari
            </p>
            <p className="text-[11px] text-slate-500">Beruntun</p>
          </div>
        </section>

        {/* PWA Install */}
        <PWAInstallButton variant="banner" />

        {/* Audio Control Settings */}
        <section
          aria-label="Pengaturan Audio"
          className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#315FE5] flex items-center justify-center shrink-0">
                {audioSettings.muted ? (
                  <VolumeX className="w-5 h-5 text-rose-600" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </div>
              <div>
                <h2 className="text-xs font-bold text-slate-900">Pengaturan Audio</h2>
                <p className="text-[11px] text-slate-500">
                  Kontrol musik latar & efek suara secara terpisah
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                toggleMuteAll();
                if (audioSettings.muted) {
                  audioManager.playSfx('click');
                }
              }}
              className={`min-h-[34px] px-3 rounded-xl text-xs font-bold border transition-colors ${
                audioSettings.muted
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {audioSettings.muted ? 'Suara Mati' : 'Mute Semua'}
            </button>
          </div>

          <div className="h-px bg-slate-100" />

          {/* Backsound Toggle + Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Music className="w-4 h-4 text-[#315FE5]" />
                Musik Latar (BGM)
              </span>
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('click');
                  toggleBgm();
                }}
                aria-pressed={audioSettings.bgmEnabled}
                className={`min-w-[54px] min-h-[30px] px-2.5 rounded-full text-[11px] font-bold transition-colors ${
                  audioSettings.bgmEnabled && !audioSettings.muted
                    ? 'bg-[#315FE5] text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {audioSettings.bgmEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(audioSettings.bgmVolume * 100)}
                onChange={(e) =>
                  updateAudioSettings({ bgmVolume: Number(e.target.value) / 100 })
                }
                aria-label="Volume musik latar"
                disabled={!audioSettings.bgmEnabled || audioSettings.muted}
                className="flex-1 accent-[#315FE5] cursor-pointer disabled:opacity-45"
              />
              <span className="w-10 text-right font-mono text-[11px] font-bold text-slate-500 tabular-nums">
                {Math.round(audioSettings.bgmVolume * 100)}%
              </span>
            </div>
          </div>

          {/* Sound Effect Toggle + Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Sparkles className="w-4 h-4 text-teal-600" />
                Efek Suara (SFX)
              </span>
              <button
                type="button"
                onClick={() => {
                  const willEnable = !audioSettings.sfxEnabled;
                  toggleSfx();
                  if (willEnable) {
                    audioManager.playSfx('select');
                  }
                }}
                aria-pressed={audioSettings.sfxEnabled}
                className={`min-w-[54px] min-h-[30px] px-2.5 rounded-full text-[11px] font-bold transition-colors ${
                  audioSettings.sfxEnabled && !audioSettings.muted
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {audioSettings.sfxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(audioSettings.sfxVolume * 100)}
                onChange={(e) =>
                  updateAudioSettings({ sfxVolume: Number(e.target.value) / 100 })
                }
                onMouseUp={() => audioManager.playSfx('click')}
                onTouchEnd={() => audioManager.playSfx('click')}
                aria-label="Volume efek suara"
                disabled={!audioSettings.sfxEnabled || audioSettings.muted}
                className="flex-1 accent-teal-600 cursor-pointer disabled:opacity-45"
              />
              <span className="w-10 text-right font-mono text-[11px] font-bold text-slate-500 tabular-nums">
                {Math.round(audioSettings.sfxVolume * 100)}%
              </span>
            </div>
          </div>
        </section>

        {/* App Info & Actions */}
        <section className="rounded-2xl bg-white border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
          <div className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#315FE5] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900">DOLAN · ASALink Arena</p>
              <p className="text-[11px] text-slate-500">
                Pendidikan Teknologi Informasi · Universitas Nurul Huda
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="w-full min-h-[52px] px-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-slate-700">
              <RotateCcw className="w-4 h-4 text-slate-500" />
              Reset progres demo lokal
            </span>
            {resetNotice && (
              <span className="text-xs font-semibold text-teal-600">Direset</span>
            )}
          </button>
        </section>

        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('click');
            setConfirmLogout(true);
          }}
          className="w-full min-h-[50px] rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>

        {confirmLogout && (
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-xs rounded-3xl bg-white p-5 shadow-2xl space-y-4">
              <div>
                <h2 className="font-display font-bold text-base text-slate-900">
                  Keluar dari sesi siswa?
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Kamu akan kembali ke layar pembuka DOLAN. Progres latihanmu tetap tersimpan.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('click');
                    setConfirmLogout(false);
                  }}
                  className="min-h-[44px] rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('click');
                    void audioManager.stopBgm();
                    navigate('/', { replace: true });
                  }}
                  className="min-h-[44px] rounded-xl bg-rose-600 text-white font-semibold text-xs"
                >
                  Ya, keluar
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.main>

      <BottomNav />
    </MobileShell>
  );
};
