import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import { BottomNav } from '../components/BottomNav';
import { MobileShell } from '../components/MobileShell';
import { ApiError, mobileApi } from '../services/api';
import { audioManager } from '../services/audioManager';
import type { ApiBerandaResponse, ApiLatihanKuis } from '../types';

const ACCENT_CYCLE = [
  'bg-[#FFF7ED] text-[#EA580C]',
  'bg-[#EFF4FF] text-[#315FE5]',
  'bg-[#F0FDFA] text-[#0D9488]',
  'bg-[#FEF9C3] text-[#CA8A04]',
];

export const LatihanPage: React.FC = () => {
  const navigate = useNavigate();
  const [kuisList, setKuisList] = useState<ApiLatihanKuis[]>([]);
  const [beranda, setBeranda] = useState<ApiBerandaResponse | null>(null);
  const [filter, setFilter] = useState<string>('Semua');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void audioManager.playBgm('home');
    setLoading(true);
    void Promise.all([mobileApi.daftarLatihan(), mobileApi.beranda()])
      .then(([latihan, berandaRes]) => {
        setKuisList(latihan);
        setBeranda(berandaRes);
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : 'Gagal memuat daftar latihan.');
      })
      .finally(() => setLoading(false));
  }, []);

  const subjectTabs = useMemo(() => {
    const mapels = Array.from(new Set(kuisList.map((k) => k.mapel)));
    return ['Semua', ...mapels];
  }, [kuisList]);

  const filtered =
    filter === 'Semua' ? kuisList : kuisList.filter((k) => k.mapel === filter);

  const lastAttempt = beranda?.latihanTerakhir?.[0] ?? null;
  const featuredKuis =
    (lastAttempt && kuisList.find((k) => k.id === lastAttempt.kuisId)) || kuisList[0] || null;

  return (
    <MobileShell theme="light" withBottomNav>
      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="px-4 pt-5 pb-6 space-y-4"
      >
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
          {subjectTabs.map((tab) => {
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

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 flex items-center gap-2 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Featured Royal Blue Card */}
        {featuredKuis && (
          <section
            aria-label="Lanjutkan latihan"
            className="rounded-[18px] bg-[#315FE5] text-white p-4.5 shadow-[0_10px_26px_rgba(49,95,229,0.28)] space-y-3"
          >
            <div>
              <p className="text-xs font-medium text-blue-100">
                {lastAttempt ? 'Latihan terakhir' : 'Rekomendasi latihan'}
              </p>
              <h2 className="mt-1 font-display text-lg font-bold leading-snug truncate">
                {featuredKuis.judul}
              </h2>
              <p className="text-xs text-blue-100/90 mt-0.5">
                {featuredKuis.mapel} · {featuredKuis.jumlahSoal} soal
                {featuredKuis.skorTerakhir !== null
                  ? ` · skor terakhir ${featuredKuis.skorTerakhir}`
                  : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                audioManager.playSfx('click');
                navigate(`/latihan/${featuredKuis.id}`);
              }}
              className="w-full min-h-[42px] rounded-xl bg-white hover:bg-blue-50 text-[#315FE5] font-display font-bold text-sm transition-transform active:scale-[0.99] cursor-pointer"
            >
              {lastAttempt ? 'Latihan lagi' : 'Mulai latihan'}
            </button>
          </section>
        )}

        {/* All Modules List */}
        <section aria-label="Semua latihan" className="space-y-3 pt-1">
          <h2 className="font-display text-[15px] font-bold text-slate-900">Semua latihan</h2>

          {loading ? (
            <div className="rounded-2xl bg-white border border-slate-200/80 p-5 text-center text-xs text-slate-500">
              Memuat daftar kuis dari server…
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200/80 p-5 text-center text-xs text-slate-500">
              Belum ada kuis latihan tersedia untuk kelasmu.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((kuis, idx) => {
                const iconClass = ACCENT_CYCLE[idx % ACCENT_CYCLE.length];
                const code = kuis.bab || kuis.mapel.slice(0, 3).toUpperCase();
                const done = kuis.skorTerakhir !== null;
                const statusClass = done
                  ? 'bg-[#DCFCE7] text-[#059669]'
                  : 'bg-[#EFF4FF] text-[#315FE5]';
                const statusLabel = done ? 'Selesai' : 'Baru';

                return (
                  <button
                    key={kuis.id}
                    type="button"
                    onClick={() => {
                      audioManager.playSfx('click');
                      navigate(`/latihan/${kuis.id}`);
                    }}
                    className="w-full text-left rounded-2xl bg-white border border-slate-200/85 p-3.5 shadow-[0_3px_12px_rgba(15,23,42,0.04)] hover:border-[#315FE5]/45 hover:bg-slate-50/40 active:scale-[0.99] transition-all flex items-center gap-3 cursor-pointer"
                  >
                    <div
                      className={`min-w-11 h-11 px-2 rounded-xl flex items-center justify-center font-display font-extrabold text-xs shrink-0 ${iconClass}`}
                    >
                      {code}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                        {kuis.judul}
                      </h3>
                      <p className="mt-0.5 text-[11.5px] text-slate-500 truncate">
                        {kuis.mapel} · {kuis.jumlahSoal} soal
                        {done ? ` · skor ${kuis.skorTerakhir}` : ''}
                      </p>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${statusClass}`}
                    >
                      {statusLabel}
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
