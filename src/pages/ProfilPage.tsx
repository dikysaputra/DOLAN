import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Award,
  BookOpenCheck,
  LogOut,
  Music,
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
import { clearAuthSession, getInitials, mobileApi } from '../services/api';
import { audioManager } from '../services/audioManager';
import { TEAM_META } from '../services/gameService';

export const ProfilPage: React.FC = () => {
  const navigate = useNavigate();
  const { siswa, beranda } = useStudentState();
  const {
    settings: audioSettings,
    updateSettings: updateAudioSettings,
    toggleBgm,
    toggleSfx,
    toggleMuteAll,
  } = useAudioSettings();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [myRank, setMyRank] = useState<number>(1);
  const [weeklyPoints, setWeeklyPoints] = useState<number>(0);
  const [monthlyPoints, setMonthlyPoints] = useState<number>(0);

  useEffect(() => {
    void audioManager.playBgm('home');
    void mobileApi
      .peringkat('minggu')
      .then((res) => {
        const me = res.siswa.find((s) => s.saya);
        if (me) {
          setMyRank(me.peringkat);
          setWeeklyPoints(me.poin);
        }
      })
      .catch(() => {});
    void mobileApi
      .peringkat('bulan')
      .then((res) => {
        const me = res.siswa.find((s) => s.saya);
        if (me) setMonthlyPoints(me.poin);
      })
      .catch(() => {});
  }, []);

  const displayName = siswa?.nama ?? 'Siswa DOLAN';
  const initials = getInitials(displayName);
  const myTeam = siswa?.tim ? TEAM_META[siswa.tim] : TEAM_META.A;
  const accuracy = beranda?.statistik.akurasi ?? 0;
  const latihanSelesai = beranda?.statistik.latihanSelesai ?? 0;

  return (
    <MobileShell theme="light" withBottomNav>
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="px-4 pt-5 pb-6 space-y-5"
      >
        <section className="rounded-3xl bg-[#315FE5] text-white p-5 shadow-lg shadow-[#315FE5]/25">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-bold truncate">{displayName}</h1>
              <p className="text-xs text-blue-100 mt-0.5">
                {siswa?.kelas ?? 'Kelas'} · {myTeam.name}
              </p>
              <p className="text-[11px] font-mono text-blue-100/90 mt-1 tabular-nums">
                ID Siswa #{siswa?.id ?? '-'}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white/15 p-3">
              <p className="text-[11px] text-blue-100">Poin 30 hari terakhir</p>
              <p className="font-display text-xl font-extrabold tabular-nums mt-0.5">
                {monthlyPoints.toLocaleString('id-ID')}
              </p>
            </div>
            <div className="rounded-2xl bg-white/15 p-3">
              <p className="text-[11px] text-blue-100">Poin minggu ini</p>
              <p className="font-display text-xl font-extrabold text-[#5EEAD4] tabular-nums mt-0.5">
                {weeklyPoints}
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 text-center">
            <Trophy className="w-5 h-5 text-[#F97316] mx-auto" />
            <p className="mt-1.5 font-display text-lg font-bold text-slate-900 tabular-nums">
              #{myRank}
            </p>
            <p className="text-[11px] text-slate-500">Peringkat</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 text-center">
            <Target className="w-5 h-5 text-[#315FE5] mx-auto" />
            <p className="mt-1.5 font-display text-lg font-bold text-slate-900 tabular-nums">
              {accuracy}%
            </p>
            <p className="text-[11px] text-slate-500">Akurasi</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 text-center">
            <BookOpenCheck className="w-5 h-5 text-teal-600 mx-auto" />
            <p className="mt-1.5 font-display text-lg font-bold text-slate-900 tabular-nums">
              {latihanSelesai}
            </p>
            <p className="text-[11px] text-slate-500">Latihan</p>
          </div>
        </section>

        <PWAInstallButton variant="banner" />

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
                if (audioSettings.muted) audioManager.playSfx('click');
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
                  if (willEnable) audioManager.playSfx('select');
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

        <section className="rounded-2xl bg-white border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
          <div className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#315FE5] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900">DOLAN · ASALink Arena</p>
              <p className="text-[11px] text-slate-500">
                Terhubung ke DOLAN REST API
              </p>
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={() => {
            audioManager.playSfx('click');
            setConfirmLogout(true);
          }}
          className="w-full min-h-[50px] rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Keluar akun siswa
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
                  Keluar dari akun siswa?
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Kamu akan kembali ke halaman masuk untuk memilih kelas atau NIS lain.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('click');
                    setConfirmLogout(false);
                  }}
                  className="min-h-[44px] rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('click');
                    void audioManager.stopBgm();
                    clearAuthSession();
                    navigate('/masuk', { replace: true });
                  }}
                  className="min-h-[44px] rounded-xl bg-rose-600 text-white font-semibold text-xs cursor-pointer"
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
