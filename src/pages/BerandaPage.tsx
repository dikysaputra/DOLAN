import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Bell,
  ChevronRight,
  Gamepad2,
  Play,
  QrCode,
  Radio,
  Sparkles,
  Users,
} from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { MobileShell } from '../components/MobileShell';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { StatCard } from '../components/StatCard';
import { useStudentState } from '../hooks/useStudentState';
import { gameService } from '../services/gameService';

export const BerandaPage: React.FC = () => {
  const navigate = useNavigate();
  const { student, modules, unreadCount } = useStudentState();
  const liveRooms = gameService.getLiveRooms();
  const primaryRoom = liveRooms[0];
  const featuredModules = modules.slice(0, 2);

  return (
    <MobileShell theme="light" withBottomNav>
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="px-4 pt-5 pb-6 space-y-5"
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#2F5FE8] text-white font-display font-bold text-sm flex items-center justify-center shadow-sm shrink-0">
              {student.initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 truncate">
                {student.className} · {student.school}
              </p>
              <h1 className="font-display text-xl font-bold text-slate-900 truncate">
                Hai, {student.nickname}
              </h1>
            </div>
          </div>

          <Link
            to="/notifikasi"
            className="relative min-w-[44px] min-h-[44px] rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 shadow-sm shrink-0"
            aria-label={`Notifikasi${unreadCount > 0 ? `, ${unreadCount} belum dibaca` : ''}`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span
                className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white"
                aria-hidden="true"
              />
            )}
          </Link>
        </header>

        {/* Live Session Blue Card */}
        <section
          aria-label="Sesi kelas sedang berlangsung"
          className="rounded-3xl bg-[#2F5FE8] text-white p-5 shadow-[0_12px_28px_rgba(47,95,232,0.28)] relative overflow-hidden"
        >
          <div className="relative z-10">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-100">
              <Radio className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>Sedang berlangsung di kelasmu</span>
            </div>

            <h2 className="mt-2 font-display text-[20px] font-bold leading-snug">
              {primaryRoom.title}
            </h2>
            <p className="mt-1 text-xs text-blue-100 font-medium flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>
                {primaryRoom.teacherName} · {primaryRoom.joinedCount} siswa sudah bergabung
              </span>
            </p>

            <div className="mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate(`/arena?code=${primaryRoom.code}`)}
                className="min-h-[44px] px-5 rounded-xl bg-white text-[#2F5FE8] hover:bg-blue-50 font-display font-bold text-sm shadow-sm transition-transform active:scale-[0.98] inline-flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                Gabung sekarang
              </button>
              <span className="font-mono text-xs font-bold text-blue-100/90 tabular-nums">
                Kode {gameService.formatRoomCode(primaryRoom.code)}
              </span>
            </div>
          </div>
        </section>

        {/* Punya Kode Room Card */}
        <section className="space-y-2.5">
          <Link
            to="/arena"
            className="w-full min-h-[72px] rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3 hover:border-[#2F5FE8]/40 transition-colors active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#0F0F2E] text-[#FDBA74] flex items-center justify-center shrink-0">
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
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </Link>

          {/* Quick entry to Rebut Sawah team mode */}
          <Link
            to="/rebut-sawah/731504"
            className="w-full min-h-[56px] rounded-2xl bg-[#0F0F2E] text-white px-4 py-3 flex items-center justify-between gap-3 shadow-sm hover:bg-[#171742] transition-colors active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#F97316]/20 text-[#FDBA74] flex items-center justify-center shrink-0">
                <Gamepad2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold text-white truncate">
                  Mode Tim: Rebut Sawah · Tim Komering
                </p>
                <p className="text-[11px] text-slate-300 truncate">
                  Room 731 504 · Matematika Bab 2 Fungsi
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#5EEAD4] whitespace-nowrap shrink-0">
              Buka
            </span>
          </Link>
        </section>

        {/* PWA Install Banner (shows when installable or on iOS) */}
        <PWAInstallButton variant="banner" />

        {/* 3 Stat Cards */}
        <section aria-label="Statistik belajar minggu ini">
          <div className="grid grid-cols-3 gap-2.5">
            <StatCard
              label="Poin minggu ini"
              value={student.weeklyPoints}
              subtext={student.weeklyDelta}
              progressPercent={84}
              accentColor="blue"
            />
            <StatCard
              label="Peringkat kelas"
              value={`#${student.rank}`}
              subtext={`dari ${student.totalStudents}`}
              progressPercent={Math.round(
                ((student.totalStudents - student.rank + 1) / student.totalStudents) * 100
              )}
              accentColor="orange"
            />
            <StatCard
              label="Akurasi"
              value={`${student.accuracy}%`}
              subtext={`${student.streakDays} hari beruntun`}
              progressPercent={student.accuracy}
              accentColor="teal"
            />
          </div>
        </section>

        {/* Latihan Mandiri */}
        <section aria-label="Latihan mandiri">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-bold text-slate-900">Latihan mandiri</h2>
            <Link
              to="/latihan"
              className="min-h-[44px] px-2 flex items-center text-xs font-semibold text-[#2F5FE8] hover:underline"
            >
              Semua
            </Link>
          </div>

          <div className="space-y-3">
            {featuredModules.map((mod) => {
              const pct = Math.round((mod.completedQuestions / mod.totalQuestions) * 100);
              return (
                <div
                  key={mod.id}
                  className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <span>{mod.chapterLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          mod.statusLabel === 'baru'
                            ? 'text-teal-700 font-semibold'
                            : 'text-[#2F5FE8] font-semibold'
                        }
                      >
                        {mod.statusLabel}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-sm font-bold text-slate-900 truncate">
                      {mod.title}
                    </h3>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          mod.accentColor === 'teal' ? 'bg-teal-500' : 'bg-[#2F5FE8]'
                        }`}
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/latihan/${mod.id}`)}
                    className="min-h-[44px] px-4 rounded-xl bg-[#2F5FE8]/10 hover:bg-[#2F5FE8] text-[#2F5FE8] hover:text-white font-display font-bold text-xs transition-colors shrink-0 inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Main
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </motion.main>

      <BottomNav />
    </MobileShell>
  );
};
