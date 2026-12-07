import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BottomNav } from '../components/BottomNav';
import { MobileShell } from '../components/MobileShell';
import { useStudentState } from '../hooks/useStudentState';
import { audioManager } from '../services/audioManager';
import { gameService } from '../services/gameService';
import type { PracticeModule } from '../types';

type SubjectFilter = 'Semua' | 'Matematika' | 'Biologi' | 'Sejarah';

const SUBJECT_TABS: readonly SubjectFilter[] = ['Semua', 'Matematika', 'Biologi', 'Sejarah'];

const ICON_BADGE_CLASS: Record<PracticeModule['accentColor'], string> = {
  orange: 'bg-[#FFF7ED] text-[#EA580C]',
  blue: 'bg-[#EFF4FF] text-[#315FE5]',
  teal: 'bg-[#F0FDFA] text-[#0D9488]',
  amber: 'bg-[#FEF9C3] text-[#CA8A04]',
};

const STATUS_BADGE_CLASS: Record<string, string> = {
  Sedang: 'bg-[#FFEDD5] text-[#D97706]',
  Selesai: 'bg-[#DCFCE7] text-[#059669]',
  Baru: 'bg-[#EFF4FF] text-[#315FE5]',
};

function formatFeaturedTitle(mod: PracticeModule): string {
  const short = mod.shortTitle ?? mod.title;
  const chapterMatch = mod.title.match(/Bab\s*\d+/i);
  if (chapterMatch && !short.toLowerCase().includes('bab')) {
    return `${short} · ${chapterMatch[0]}`;
  }
  return mod.title;
}

export const LatihanPage: React.FC = () => {
  const navigate = useNavigate();
  const { modules } = useStudentState();
  const [filter, setFilter] = useState<SubjectFilter>('Semua');

  useEffect(() => {
    void audioManager.playBgm('home');
  }, []);

  const lastModule = gameService.getLastPracticedModule();
  const lastPct = Math.round(
    (lastModule.completedQuestions / Math.max(1, lastModule.totalQuestions)) * 100
  );

  const filtered =
    filter === 'Semua' ? modules : modules.filter((m) => m.subject === filter);

  return (
    <MobileShell theme="light" withBottomNav>
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="px-4 pt-5 pb-6 space-y-4"
      >
        {/* Header */}
        <header className="space-y-1">
          <h1 className="font-display text-[26px] font-extrabold text-slate-900 tracking-tight">
            Latihan
          </h1>
          <p className="text-[13px] text-slate-500 leading-snug">
            Belajar mandiri tanpa batas waktu. Nilainya tidak masuk rapor.
          </p>
        </header>

        {/* Subject Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {SUBJECT_TABS.map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  audioManager.playSfx('select');
                  setFilter(tab);
                }}
                className={`min-h-[36px] px-4 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Featured Last Practiced Royal Blue Card */}
        <section
          aria-label="Lanjutkan latihan terakhir"
          className="rounded-[18px] bg-[#315FE5] text-white p-4.5 shadow-[0_10px_26px_rgba(49,95,229,0.28)] space-y-3"
        >
          <div>
            <p className="text-xs font-medium text-blue-100">Lanjutkan latihan terakhir</p>
            <h2 className="mt-1 font-display text-lg font-bold leading-snug truncate">
              {formatFeaturedTitle(lastModule)}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="h-[7px] flex-1 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${Math.max(8, lastPct)}%` }}
              />
            </div>
            <span className="text-xs font-bold tabular-nums text-white shrink-0">
              {lastModule.completedQuestions}/{lastModule.totalQuestions}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('click');
              navigate(`/latihan/${lastModule.id}`);
            }}
            className="w-full min-h-[42px] rounded-xl bg-white hover:bg-blue-50 text-[#315FE5] font-display font-bold text-sm transition-transform active:scale-[0.99] cursor-pointer"
          >
            Lanjutkan
          </button>
        </section>

        {/* All Modules List */}
        <section aria-label="Semua latihan" className="space-y-3 pt-1">
          <h2 className="font-display text-[15px] font-bold text-slate-900">Semua latihan</h2>

          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200/80 p-5 text-center text-xs text-slate-500">
              Belum ada modul latihan untuk mata pelajaran {filter}.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((mod) => {
                const iconClass = ICON_BADGE_CLASS[mod.accentColor] ?? ICON_BADGE_CLASS.blue;
                const statusClass =
                  STATUS_BADGE_CLASS[mod.statusLabel] ?? STATUS_BADGE_CLASS.Baru;
                const code = mod.shortCode ?? mod.subject.slice(0, 3).toUpperCase();
                const displayName = mod.shortTitle ?? mod.title;
                const metaDetail =
                  mod.statusLabel === 'Selesai' && typeof mod.bestScore === 'number'
                    ? `${mod.subject} · ${mod.totalQuestions} soal · nilai terbaik ${mod.bestScore}`
                    : `${mod.subject} · ${mod.totalQuestions} soal · ${mod.levelRange ?? 'C1–C4'}`;

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      audioManager.playSfx('click');
                      navigate(`/latihan/${mod.id}`);
                    }}
                    className="w-full text-left rounded-2xl bg-white border border-slate-200/85 p-3.5 shadow-[0_3px_12px_rgba(15,23,42,0.04)] hover:border-[#315FE5]/45 hover:bg-slate-50/40 active:scale-[0.99] transition-all flex items-center gap-3 cursor-pointer"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center font-display font-extrabold text-xs shrink-0 ${iconClass}`}
                    >
                      {code}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                        {displayName}
                      </h3>
                      <p className="mt-0.5 text-[11.5px] text-slate-500 truncate">{metaDetail}</p>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${statusClass}`}
                    >
                      {mod.statusLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </motion.main>

      <BottomNav />
    </MobileShell>
  );
};
