import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Crown, Flame, Trophy } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { MobileShell } from '../components/MobileShell';
import { gameService } from '../services/gameService';

export const PeringkatPage: React.FC = () => {
  const leaderboard = useMemo(() => gameService.getLeaderboard(), []);
  const top3 = leaderboard.slice(0, 3);
  const myIndex = leaderboard.findIndex((s) => s.isCurrentUser);
  const myEntry = leaderboard[myIndex];

  return (
    <MobileShell theme="light" withBottomNav>
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="px-4 pt-5 pb-6 space-y-5"
      >
        <header className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2F5FE8]">
              <Trophy className="w-4 h-4" />
              <span>Kelas XI IPA 2 · 32 Siswa</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              Peringkat Kelas
            </h1>
          </div>
          {myEntry && (
            <div className="rounded-2xl bg-[#2F5FE8] text-white px-3.5 py-2 text-right">
              <p className="text-[10px] text-blue-100 font-medium">Posisimu</p>
              <p className="font-display text-base font-extrabold tabular-nums">
                #{myIndex + 1} · {myEntry.points}
              </p>
            </div>
          )}
        </header>

        {/* Top 3 Podium */}
        <section
          aria-label="Tiga besar kelas"
          className="rounded-3xl bg-[#0F0F2E] text-white p-4 shadow-lg shadow-slate-900/10"
        >
          <div className="grid grid-cols-3 gap-2 items-end text-center pt-2">
            {/* #2 */}
            {top3[1] && (
              <div className="flex flex-col items-center">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center font-display font-bold text-xs ${
                    top3[1].isCurrentUser
                      ? 'bg-[#2F5FE8] ring-2 ring-[#5EEAD4]'
                      : 'bg-white/15'
                  }`}
                >
                  {top3[1].initials}
                </div>
                <p className="mt-1.5 text-xs font-bold truncate max-w-full">
                  {top3[1].name.split(' ')[0]}
                </p>
                <p className="font-mono text-[11px] font-bold text-[#A5B4FC] tabular-nums">
                  {top3[1].points}
                </p>
                <div className="mt-2 w-full h-14 rounded-t-xl bg-white/10 flex items-center justify-center font-display font-extrabold text-sm text-slate-200">
                  #2
                </div>
              </div>
            )}

            {/* #1 */}
            {top3[0] && (
              <div className="flex flex-col items-center">
                <Crown className="w-5 h-5 text-[#FACC15] mb-1" />
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-display font-bold text-sm ${
                    top3[0].isCurrentUser
                      ? 'bg-[#2F5FE8] ring-2 ring-[#FACC15]'
                      : 'bg-[#F97316]'
                  }`}
                >
                  {top3[0].initials}
                </div>
                <p className="mt-1.5 text-xs font-bold truncate max-w-full">
                  {top3[0].name.split(' ')[0]}
                </p>
                <p className="font-mono text-[11px] font-bold text-[#FDBA74] tabular-nums">
                  {top3[0].points}
                </p>
                <div className="mt-2 w-full h-20 rounded-t-xl bg-[#2F5FE8] flex items-center justify-center font-display font-extrabold text-base text-white">
                  #1
                </div>
              </div>
            )}

            {/* #3 */}
            {top3[2] && (
              <div className="flex flex-col items-center">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center font-display font-bold text-xs ${
                    top3[2].isCurrentUser
                      ? 'bg-[#2F5FE8] ring-2 ring-[#5EEAD4]'
                      : 'bg-white/15'
                  }`}
                >
                  {top3[2].initials}
                </div>
                <p className="mt-1.5 text-xs font-bold truncate max-w-full">
                  {top3[2].name.split(' ')[0]}
                </p>
                <p className="font-mono text-[11px] font-bold text-[#5EEAD4] tabular-nums">
                  {top3[2].points}
                </p>
                <div className="mt-2 w-full h-11 rounded-t-xl bg-white/10 flex items-center justify-center font-display font-extrabold text-sm text-slate-200">
                  #3
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Full List */}
        <section aria-label="Daftar peringkat siswa" className="space-y-2">
          {leaderboard.map((entry, idx) => {
            const isMe = Boolean(entry.isCurrentUser);
            return (
              <div
                key={entry.id}
                className={`rounded-2xl px-3.5 py-3 flex items-center justify-between gap-3 transition-colors ${
                  isMe
                    ? 'bg-[#2F5FE8] text-white shadow-md shadow-[#2F5FE8]/20'
                    : 'bg-white border border-slate-200/80 text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-6 font-mono text-xs font-bold tabular-nums shrink-0 ${
                      isMe ? 'text-[#5EEAD4]' : 'text-slate-400'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div
                    className={`w-9 h-9 rounded-xl font-display font-bold text-xs flex items-center justify-center shrink-0 ${
                      isMe ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {entry.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">
                      {entry.name} {isMe ? '(Kamu)' : ''}
                    </p>
                    <p
                      className={`text-[11px] flex items-center gap-1.5 ${
                        isMe ? 'text-blue-100' : 'text-slate-500'
                      }`}
                    >
                      <span>Akurasi {entry.accuracy}%</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Flame className="w-3 h-3" />
                        {entry.streakDays} hr
                      </span>
                    </p>
                  </div>
                </div>

                <span
                  className={`font-mono text-sm font-extrabold tabular-nums shrink-0 ${
                    isMe ? 'text-white' : 'text-[#2F5FE8]'
                  }`}
                >
                  {entry.points}
                </span>
              </div>
            );
          })}
        </section>
      </motion.main>

      <BottomNav />
    </MobileShell>
  );
};
