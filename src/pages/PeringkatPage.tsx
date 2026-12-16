import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { MobileShell } from '../components/MobileShell';
import { ApiError, getInitials, getStoredSiswa, mobileApi } from '../services/api';
import { audioManager } from '../services/audioManager';
import { TEAM_META } from '../services/gameService';
import type { ApiPeringkatResponse } from '../types';

type LeaderboardTab = 'Siswa' | 'Tim';
type TimePeriod = 'week' | 'month';

interface RankedItem {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  points: number;
  isCurrentUser: boolean;
  subtitle?: string;
}

export const PeringkatPage: React.FC = () => {
  const siswa = getStoredSiswa();
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('Siswa');
  const [period, setPeriod] = useState<TimePeriod>('week');
  const [data, setData] = useState<ApiPeringkatResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    void mobileApi
      .peringkat(period === 'week' ? 'minggu' : 'bulan')
      .then((res) => {
        setData(res);
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Gagal memuat peringkat.');
      })
      .finally(() => setLoading(false));
  }, [period]);

  const items: RankedItem[] = useMemo(() => {
    if (!data) return [];
    if (activeTab === 'Siswa') {
      return data.siswa.map((entry) => ({
        id: String(entry.id),
        name: entry.nama,
        shortName: entry.saya
          ? `${entry.nama.split(' ')[0]} (kamu)`
          : entry.nama.split(' ')[0],
        initials: getInitials(entry.nama),
        points: entry.poin,
        isCurrentUser: entry.saya,
        subtitle: `Tim ${entry.tim}`,
      }));
    }

    return data.tim.map((t) => {
      const meta = TEAM_META[t.tim];
      const isMyTeam = siswa?.tim === t.tim;
      return {
        id: t.tim,
        name: meta.name,
        shortName: isMyTeam
          ? `${meta.name.replace('Tim ', '')} (kamu)`
          : meta.name.replace('Tim ', ''),
        initials: t.tim,
        points: t.poin,
        isCurrentUser: isMyTeam,
        subtitle: `${t.jumlahSiswa} anggota`,
      };
    });
  }, [data, activeTab, siswa?.tim]);

  const top3 = items.slice(0, 3);
  const restList = items.slice(3);

  const myIndex = items.findIndex((i) => i.isCurrentUser);
  const myRank = myIndex >= 0 ? myIndex + 1 : 1;
  const myEntry = myIndex >= 0 ? items[myIndex] : items[0];
  const aboveEntry = myIndex > 0 ? items[myIndex - 1] : null;
  const pointsGap =
    aboveEntry && myEntry ? Math.max(1, aboveEntry.points - myEntry.points + 1) : 0;

  useEffect(() => {
    void audioManager.playBgm('leaderboard');
    if (!loading && myIndex >= 0 && myIndex < 3) {
      audioManager.playSfx('rank-up');
    }
  }, [myIndex, loading]);

  return (
    <MobileShell theme="light" withBottomNav>
      <div className="flex-1 flex flex-col">
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="flex-1 px-4 pt-5 pb-4 space-y-4"
        >
          <header className="flex items-center justify-between">
            <h1 className="font-display text-[26px] font-extrabold text-slate-900 tracking-tight">
              Peringkat
            </h1>
            <span className="text-xs font-semibold text-slate-500">{siswa?.kelas ?? 'Kelas'}</span>
          </header>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-white border border-slate-200/80">
            {(['Siswa', 'Tim'] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('select');
                    setActiveTab(tab);
                  }}
                  className={`min-h-[38px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EFF2F8] text-slate-900'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioManager.playSfx('select');
                setPeriod('week');
              }}
              className={`min-h-[34px] px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                period === 'week'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Minggu ini
            </button>
            <button
              type="button"
              onClick={() => {
                audioManager.playSfx('select');
                setPeriod('month');
              }}
              className={`min-h-[34px] px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                period === 'month'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Bulan ini
            </button>
          </div>

          {error && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 flex items-center gap-2 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl bg-white border border-slate-200/80 p-6 text-center text-xs text-slate-500">
              Memuat klasemen kelas…
            </div>
          ) : (
            <>
              <section
                aria-label="Tiga besar"
                className="pt-2 grid grid-cols-3 gap-2.5 items-end text-center"
              >
                {top3[1] && (
                  <div className="flex flex-col items-center">
                    <div className="w-[52px] h-[52px] rounded-full bg-[#5EEAD4] text-slate-900 font-display font-extrabold text-base flex items-center justify-center">
                      {top3[1].initials}
                    </div>
                    <p className="mt-2 text-[13px] font-bold text-slate-900 truncate max-w-full">
                      {top3[1].shortName}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                      {top3[1].points} poin
                    </p>
                    <div className="mt-2.5 w-full h-15 rounded-t-xl bg-[#D5DEEE] flex items-center justify-center font-display text-lg font-extrabold text-slate-900">
                      2
                    </div>
                  </div>
                )}

                {top3[0] && (
                  <div className="flex flex-col items-center">
                    <div className="w-[62px] h-[62px] rounded-full bg-[#FDBA74] text-slate-900 font-display font-extrabold text-lg flex items-center justify-center">
                      {top3[0].initials}
                    </div>
                    <p className="mt-2 text-[13px] font-bold text-slate-900 truncate max-w-full">
                      {top3[0].shortName}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                      {top3[0].points} poin
                    </p>
                    <div className="mt-2.5 w-full h-21 rounded-t-xl bg-[#315FE5] flex items-center justify-center font-display text-xl font-extrabold text-white shadow-md shadow-[#315FE5]/25">
                      1
                    </div>
                  </div>
                )}

                {top3[2] && (
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-[#A5B4FC] text-slate-900 font-display font-extrabold text-sm flex items-center justify-center">
                      {top3[2].initials}
                    </div>
                    <p className="mt-2 text-[13px] font-bold text-slate-900 truncate max-w-full">
                      {top3[2].shortName}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                      {top3[2].points} poin
                    </p>
                    <div className="mt-2.5 w-full h-11 rounded-t-xl bg-[#D5DEEE] flex items-center justify-center font-display text-lg font-extrabold text-slate-900">
                      3
                    </div>
                  </div>
                )}
              </section>

              <section aria-label="Daftar peringkat" className="space-y-2">
                {restList.map((entry, idx) => {
                  const rank = idx + 4;
                  return (
                    <div
                      key={entry.id}
                      className={`rounded-[14px] px-3.5 py-3 border flex items-center gap-2.5 shadow-[0_2px_8px_rgba(15,23,42,0.03)] ${
                        entry.isCurrentUser
                          ? 'bg-[#EFF4FF] border-[#315FE5]'
                          : 'bg-white border-slate-200/80'
                      }`}
                    >
                      <span className="w-6 text-xs font-bold text-slate-500 tabular-nums shrink-0">
                        {rank}
                      </span>

                      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-display font-bold text-xs flex items-center justify-center shrink-0">
                        {entry.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-bold text-slate-900 truncate">
                          {entry.name}
                          {entry.isCurrentUser ? ' (kamu)' : ''}
                        </p>
                        {entry.subtitle && (
                          <p className="text-[11px] text-slate-500 truncate">{entry.subtitle}</p>
                        )}
                      </div>

                      <span className="w-12 text-right font-display text-sm font-extrabold text-slate-900 tabular-nums shrink-0">
                        {entry.points}
                      </span>
                    </div>
                  );
                })}
              </section>
            </>
          )}
        </motion.main>

        {myEntry && (
          <div className="sticky bottom-16 z-30 px-4 pb-3 pt-1.5 bg-gradient-to-t from-[#F4F6FB] via-[#F4F6FB]/95 to-transparent">
            <div className="rounded-[14px] bg-slate-900 text-white px-4 py-3.5 shadow-lg flex items-center justify-between gap-2.5">
              <span className="font-display text-sm font-extrabold tabular-nums shrink-0">
                #{myRank}
              </span>
              <p className="text-xs font-medium text-slate-200 truncate flex-1">
                {myRank === 1
                  ? `${activeTab === 'Tim' ? myEntry.name : 'Kamu'} di puncak klasemen #1!`
                  : `${activeTab === 'Tim' ? myEntry.name : 'Kamu'} · ${pointsGap} poin lagi untuk naik ke #${myRank - 1}`}
              </p>
              <span className="font-display text-sm font-extrabold tabular-nums shrink-0">
                {myEntry.points}
              </span>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </MobileShell>
  );
};
