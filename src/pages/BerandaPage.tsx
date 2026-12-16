import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, ArrowRight, Bell, Gamepad2, QrCode, RefreshCw } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { MobileShell } from '../components/MobileShell';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { StatCard } from '../components/StatCard';
import { useStudentState } from '../hooks/useStudentState';
import { getInitials, mobileApi } from '../services/api';
import { audioManager } from '../services/audioManager';
import { gameService, TEAM_META } from '../services/gameService';
import type { ApiLatihanKuis, ApiPeringkatResponse } from '../types';

export const BerandaPage: React.FC = () => {
  const navigate = useNavigate();
  const { siswa, beranda, unreadCount, loading, error, refreshAll } = useStudentState();
  const [kuisList, setKuisList] = useState<ApiLatihanKuis[]>([]);
  const [peringkat, setPeringkat] = useState<ApiPeringkatResponse | null>(null);

  useEffect(() => {
    void audioManager.playBgm('home');
    void Promise.all([
      mobileApi.daftarLatihan().then(setKuisList).catch(() => {}),
      mobileApi.peringkat('minggu').then(setPeringkat).catch(() => {}),
    ]);
  }, []);

  const displayName = siswa?.nama ?? 'Siswa';
  const firstName = displayName.split(' ')[0];
  const initials = getInitials(displayName);
  const myTeam = siswa?.tim ? TEAM_META[siswa.tim] : TEAM_META.A;

  const sesiAktif = beranda?.sesiBerlangsung ?? [];
  const primarySesi = sesiAktif[0] ?? null;
  const sawahSesi = sesiAktif.find((s) => s.template === 'rebut_sawah') ?? null;

  const myRankEntry = peringkat?.siswa.find((s) => s.saya) ?? null;
  const myRank = myRankEntry?.peringkat ?? 1;
  const totalStudents = Math.max(1, peringkat?.siswa.length ?? 1);
  const weeklyPoints = myRankEntry?.poin ?? beranda?.statistik.poinSesi ?? 0;
  const accuracy = beranda?.statistik.akurasi ?? 0;
  const jumlahJawaban = beranda?.statistik.jumlahJawaban ?? 0;
  const sesiDiikuti = beranda?.statistik.sesiDiikuti ?? 0;

  const featuredKuis = kuisList.slice(0, 2);

  return (
    <MobileShell theme="light" withBottomNav>
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="px-4 pt-5 pb-6 space-y-4"
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[#39C6B7] text-white font-display font-extrabold text-sm flex items-center justify-center shadow-xs shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium text-slate-500 truncate">
                {siswa?.kelas ?? 'Kelas'} · {myTeam.name}
              </p>
              <h1 className="font-display text-xl font-extrabold text-slate-900 truncate">
                Hai, {firstName}
              </h1>
            </div>
          </div>

          <Link
            to="/notifikasi"
            onClick={() => audioManager.playSfx('click')}
            className="relative w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 shadow-2xs shrink-0"
            aria-label={`Notifikasi${unreadCount > 0 ? `, ${unreadCount} belum dibaca` : ''}`}
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span
                className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"
                aria-hidden="true"
              />
            )}
          </Link>
        </header>

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 flex items-center justify-between gap-3 text-xs text-rose-700">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="truncate">{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void refreshAll()}
              className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Muat ulang
            </button>
          </div>
        )}

        {/* Live Session Royal Blue Card */}
        <section
          aria-label="Sesi kelas sedang berlangsung"
          className="rounded-[20px] bg-[#315FE5] text-white p-5 shadow-[0_10px_28px_rgba(49,95,229,0.28)]"
        >
          {primarySesi ? (
            <>
              <div className="flex items-center gap-1.5 text-xs font-medium text-blue-100">
                <span className="w-2 h-2 rounded-full bg-[#59E2CF] inline-block" aria-hidden="true" />
                <span>Sedang berlangsung di kelasmu</span>
              </div>

              <h2 className="mt-2 font-display text-[21px] font-extrabold leading-snug">
                {primarySesi.template === 'rebut_sawah' ? 'Rebut Sawah' : 'Speed Clash'}
                <br />
                {primarySesi.nama}
              </h2>

              <p className="mt-1.5 text-xs text-blue-100/95 font-medium">
                {primarySesi.kuisJudul} · Kode {gameService.formatRoomCode(primarySesi.kodeRoom)}
              </p>

              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('click');
                  navigate(`/arena?code=${primarySesi.kodeRoom}`);
                }}
                className="mt-4 w-full min-h-[46px] rounded-full bg-white hover:bg-blue-50 pl-5 pr-1.5 flex items-center justify-between transition-transform active:scale-[0.99] cursor-pointer shadow-xs"
              >
                <span className="font-display font-bold text-sm text-slate-900">
                  Gabung sekarang
                </span>
                <span className="w-8 h-8 rounded-full bg-[#315FE5] text-white flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5 text-xs font-medium text-blue-100">
                <span className="w-2 h-2 rounded-full bg-blue-200 inline-block" aria-hidden="true" />
                <span>{loading ? 'Memeriksa sesi kelas…' : 'Belum ada sesi live saat ini'}</span>
              </div>

              <h2 className="mt-2 font-display text-[20px] font-extrabold leading-snug">
                Siap masuk ke
                <br />
                ASALink Arena?
              </h2>

              <p className="mt-1.5 text-xs text-blue-100/95 font-medium">
                Masukkan kode room 6 digit yang ditampilkan guru di smartboard.
              </p>

              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('click');
                  navigate('/arena');
                }}
                className="mt-4 w-full min-h-[46px] rounded-full bg-white hover:bg-blue-50 pl-5 pr-1.5 flex items-center justify-between transition-transform active:scale-[0.99] cursor-pointer shadow-xs"
              >
                <span className="font-display font-bold text-sm text-slate-900">
                  Masukkan kode room
                </span>
                <span className="w-8 h-8 rounded-full bg-[#315FE5] text-white flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            </>
          )}
        </section>

        {/* Join Room & Rebut Sawah Cards */}
        <section className="space-y-2.5">
          <Link
            to="/arena"
            onClick={() => audioManager.playSfx('click')}
            className="w-full min-h-[64px] rounded-2xl bg-white border border-slate-200/85 px-4 py-3 shadow-[0_3px_12px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3 hover:border-[#315FE5]/45 transition-colors active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] text-[#315FE5] flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-sm text-slate-900">
                  Punya kode room?
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  Ketik kode atau pindai QR di smartboard
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </Link>

          <Link
            to={sawahSesi ? `/arena?code=${sawahSesi.kodeRoom}` : '/arena'}
            onClick={() => audioManager.playSfx('click')}
            className="w-full min-h-[54px] rounded-2xl bg-[#10112F] text-white px-4 py-2.5 flex items-center justify-between gap-3 shadow-xs hover:bg-[#1D204F] transition-colors active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FF8218]/20 text-[#FFBC79] flex items-center justify-center shrink-0">
                <Gamepad2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold text-white truncate">
                  Mode Tim: Rebut Sawah · {myTeam.name}
                </p>
                <p className="text-[11px] text-slate-300 truncate">
                  {sawahSesi
                    ? `Room ${gameService.formatRoomCode(sawahSesi.kodeRoom)} · ${sawahSesi.kuisJudul}`
                    : 'Gabung memakai kode room Rebut Sawah dari guru'}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#59E2CF] whitespace-nowrap shrink-0">
              Buka
            </span>
          </Link>
        </section>

        {/* PWA Install Banner */}
        <PWAInstallButton variant="banner" />

        {/* 3 Stat Cards */}
        <section aria-label="Statistik belajar minggu ini">
          <div className="grid grid-cols-3 gap-2.5">
            <StatCard
              label="Poin minggu ini"
              value={weeklyPoints}
              subtext={`${sesiDiikuti} sesi diikuti`}
              progressPercent={Math.min(100, Math.max(12, weeklyPoints))}
              accentColor="orange"
            />
            <StatCard
              label="Peringkat kelas"
              value={`#${myRank}`}
              subtext={`dari ${totalStudents}`}
              progressPercent={Math.round(((totalStudents - myRank + 1) / totalStudents) * 100)}
              accentColor="teal"
            />
            <StatCard
              label="Akurasi"
              value={`${accuracy}%`}
              subtext={`${jumlahJawaban} jawaban`}
              progressPercent={accuracy}
              accentColor="blue"
            />
          </div>
        </section>

        {/* Latihan Mandiri */}
        <section aria-label="Latihan mandiri" className="pt-1">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="font-display text-[15px] font-extrabold text-slate-900">
              Latihan mandiri
            </h2>
            <Link
              to="/latihan"
              onClick={() => audioManager.playSfx('click')}
              className="min-h-[32px] px-1 flex items-center text-xs font-bold text-[#315FE5] hover:underline"
            >
              Semua
            </Link>
          </div>

          <div className="space-y-2.5">
            {featuredKuis.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200/85 p-4 text-xs text-slate-500 text-center">
                {loading ? 'Memuat kuis latihan…' : 'Belum ada kuis latihan siap untuk kelasmu.'}
              </div>
            ) : (
              featuredKuis.map((kuis, idx) => {
                const isTeal = idx % 2 === 1;
                const badge = kuis.bab || kuis.mapel.slice(0, 3).toUpperCase();
                const statusText =
                  kuis.skorTerakhir !== null ? `nilai terakhir ${kuis.skorTerakhir}` : 'siap dikerjakan';

                return (
                  <div
                    key={kuis.id}
                    className="rounded-2xl bg-white border border-slate-200/85 p-3.5 shadow-[0_3px_12px_rgba(15,23,42,0.04)] flex items-center gap-3"
                  >
                    <div
                      className={`min-w-[48px] h-9 px-2 rounded-xl flex items-center justify-center font-display text-[11px] font-extrabold shrink-0 ${
                        isTeal
                          ? 'bg-[#E6F9F4] text-[#0F766E]'
                          : 'bg-[#FFF2E6] text-[#C2510A]'
                      }`}
                    >
                      {badge}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                        {kuis.judul}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {kuis.mapel} · {kuis.jumlahSoal} soal · {statusText}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playSfx('click');
                        navigate(`/latihan/${kuis.id}`);
                      }}
                      className="min-h-[34px] px-4 rounded-xl bg-[#39C6B7] hover:bg-[#2EB2A4] text-white font-display font-bold text-xs transition-colors shrink-0 cursor-pointer"
                    >
                      Main
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </motion.main>

      <BottomNav />
    </MobileShell>
  );
};
