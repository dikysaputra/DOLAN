import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen, Sparkles } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { MobileShell } from '../components/MobileShell';
import { useStudentState } from '../hooks/useStudentState';

type SubjectFilter = 'Semua' | 'Matematika' | 'Biologi';

export const LatihanPage: React.FC = () => {
  const navigate = useNavigate();
  const { modules } = useStudentState();
  const [filter, setFilter] = useState<SubjectFilter>('Semua');

  const filtered =
    filter === 'Semua' ? modules : modules.filter((m) => m.subject === filter);

  return (
    <MobileShell theme="light" withBottomNav>
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="px-4 pt-5 pb-6 space-y-5"
      >
        <header>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2F5FE8]">
            <BookOpen className="w-4 h-4" />
            <span>Belajar Mandiri</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            Latihan per Bab
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Kerjakan soal kapan saja tanpa batas waktu ketat. Progres tersimpan otomatis.
          </p>
        </header>

        {/* Segmented Subject Filter */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-200/70">
          {(['Semua', 'Matematika', 'Biologi'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[40px] rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                filter === tab
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Module List */}
        <div className="space-y-3">
          {filtered.map((mod) => {
            const pct = Math.round((mod.completedQuestions / mod.totalQuestions) * 100);
            const barColor =
              mod.accentColor === 'teal'
                ? 'bg-teal-500'
                : mod.accentColor === 'orange'
                  ? 'bg-[#F97316]'
                  : 'bg-[#2F5FE8]';

            return (
              <article
                key={mod.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                    <span>{mod.chapterLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#2F5FE8]">{mod.statusLabel}</span>
                  </div>
                  <h2 className="mt-1 font-display text-sm font-bold text-slate-900">
                    {mod.title}
                  </h2>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${barColor}`}
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] font-bold text-slate-500 tabular-nums">
                      {pct}%
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/latihan/${mod.id}`)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#2F5FE8] hover:bg-[#254EC7] text-white font-display font-bold text-xs transition-colors shrink-0 inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Main
                </button>
              </article>
            );
          })}
        </div>
      </motion.main>

      <BottomNav />
    </MobileShell>
  );
};
