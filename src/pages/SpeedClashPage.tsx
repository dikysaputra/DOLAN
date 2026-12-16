import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Check,
  Clock,
  Loader2,
  RefreshCw,
  Trophy,
  X,
} from 'lucide-react';
import { AnswerButton } from '../components/AnswerButton';
import { MobileShell } from '../components/MobileShell';
import { ApiError, getStoredSiswa, mobileApi } from '../services/api';
import { audioManager } from '../services/audioManager';
import { gameService } from '../services/gameService';
import type { ApiJawabSesiResponse, ApiSesiDetailResponse, OptionKey } from '../types';

type Phase = 'waiting' | 'question' | 'result' | 'summary';

interface AnswerRecord {
  soalId: number;
  selectedHuruf: OptionKey | null;
  isCorrect: boolean;
  pointsEarned: number;
  responseSec: number;
  kunciText: string;
  pembahasan: string | null;
}

export const SpeedClashPage: React.FC = () => {
  const { roomCode = '' } = useParams<{ roomCode: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const siswa = getStoredSiswa();
  const stateData = location.state as { sesiId?: number; nickname?: string } | null;
  const nickname = stateData?.nickname || siswa?.nama.split(' ')[0] || 'Siswa';

  const [sesiId, setSesiId] = useState<number | null>(stateData?.sesiId ?? null);
  const [detail, setDetail] = useState<ApiSesiDetailResponse | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('waiting');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [selectedOpsiId, setSelectedOpsiId] = useState<number | null>(null);
  const [isianInput, setIsianInput] = useState('');
  const [sessionPoints, setSessionPoints] = useState(0);
  const [records, setRecords] = useState<Record<number, AnswerRecord>>({});
  const [timedOutIds, setTimedOutIds] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const questionStartRef = useRef<number>(Date.now());
  const activeIdxRef = useRef<number>(-1);

  const applyServerState = useCallback(
    (data: ApiSesiDetailResponse) => {
      setDetail(data);
      setSessionPoints(data.peserta.poin);

      if (data.sesi.status === 'terjadwal') {
        setPhase('waiting');
        return;
      }
      if (data.sesi.status === 'selesai') {
        setPhase('summary');
        return;
      }

      const maxIdx = Math.max(0, data.soal.length - 1);
      const targetIdx = Math.min(Math.max(0, data.sesi.soalIndeks ?? 0), maxIdx);
      const targetSoal = data.soal[targetIdx];
      if (!targetSoal) {
        setPhase('summary');
        return;
      }

      const answeredInDb = data.jawabanSaya.find((j) => j.soalId === targetSoal.id);
      if (answeredInDb) {
        setRecords((prev) => {
          if (prev[targetSoal.id]) return prev;
          return {
            ...prev,
            [targetSoal.id]: {
              soalId: targetSoal.id,
              selectedHuruf: null,
              isCorrect: answeredInDb.benar,
              pointsEarned: 0,
              responseSec: Math.max(1, Math.round((answeredInDb.waktuMs ?? 0) / 1000)),
              kunciText: answeredInDb.benar ? 'Jawabanmu benar' : 'Jawaban sudah tercatat',
              pembahasan: null,
            },
          };
        });
      }

      if (activeIdxRef.current !== targetIdx) {
        activeIdxRef.current = targetIdx;
        setCurrentIndex(targetIdx);
        setSelectedOpsiId(null);
        setIsianInput('');
        setSecondsLeft(targetSoal.durasiDetik || 30);
        questionStartRef.current = Date.now();
      }

      const alreadyDone = Boolean(answeredInDb) || Boolean(timedOutIds[targetSoal.id]);
      setPhase(alreadyDone ? 'result' : 'question');
    },
    [timedOutIds]
  );

  const loadSession = useCallback(async () => {
    setError(null);
    try {
      let id = sesiId;
      if (!id) {
        const joined = await mobileApi.gabungSesi(gameService.normalizeRoomCode(roomCode));
        id = joined.sesi.id;
        setSesiId(id);
      }
      const data = await mobileApi.detailSesi(id);
      applyServerState(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat sesi Speed Clash.');
    } finally {
      setLoading(false);
    }
  }, [roomCode, sesiId, applyServerState]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  // Sinkronisasi berkala dengan tombol Berikutnya / Sebelumnya / Selesai di Smartboard guru
  useEffect(() => {
    if (!sesiId || phase === 'summary') return;
    const timer = window.setInterval(() => {
      void mobileApi
        .detailSesi(sesiId)
        .then((data) => {
          applyServerState(data);
        })
        .catch(() => {});
    }, 1500);
    return () => window.clearInterval(timer);
  }, [sesiId, phase, applyServerState]);

  useEffect(() => {
    void audioManager.playBgm(phase === 'summary' ? 'result' : 'arena');
  }, [phase]);

  const questions = detail?.soal ?? [];
  const currentQuestion = questions[currentIndex];
  const lastRecord = currentQuestion ? records[currentQuestion.id] ?? null : null;

  // Countdown tick saat phase === 'question'
  useEffect(() => {
    if (phase !== 'question' || !currentQuestion) return;

    if (secondsLeft <= 0) {
      audioManager.playSfx('wrong');
      const rec: AnswerRecord = {
        soalId: currentQuestion.id,
        selectedHuruf: null,
        isCorrect: false,
        pointsEarned: 0,
        responseSec: currentQuestion.durasiDetik || 30,
        kunciText: 'Waktu habis sebelum menjawab',
        pembahasan: null,
      };
      setTimedOutIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
      setRecords((prev) => ({ ...prev, [currentQuestion.id]: rec }));
      setPhase('result');
      return;
    }

    if (secondsLeft <= 5 && secondsLeft >= 1 && selectedOpsiId === null) {
      audioManager.playSfx('countdown');
    }

    const timerId = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [phase, secondsLeft, currentQuestion, selectedOpsiId]);

  const submitAnswer = async (opts: { opsiId?: number; huruf?: OptionKey; isian?: string }) => {
    if (!sesiId || !currentQuestion || submitting || phase !== 'question') return;
    setSubmitting(true);
    setError(null);
    const waktuMs = Math.max(0, Math.round(Date.now() - questionStartRef.current));

    try {
      const res: ApiJawabSesiResponse = await mobileApi.jawabSesi(sesiId, {
        soalId: currentQuestion.id,
        opsiId: opts.opsiId,
        isian: opts.isian,
        waktuMs,
      });

      audioManager.playSfx(res.benar ? 'correct' : 'wrong');
      setSessionPoints(res.totalPoinSesi);

      const rec: AnswerRecord = {
        soalId: currentQuestion.id,
        selectedHuruf: opts.huruf ?? null,
        isCorrect: res.benar,
        pointsEarned: res.poin,
        responseSec: Math.max(1, Math.round(waktuMs / 1000)),
        kunciText: res.kunciHuruf ? `${res.kunciHuruf}. ${res.kunciTeks}` : res.kunciTeks,
        pembahasan: res.pembahasan,
      };
      setRecords((prev) => ({ ...prev, [currentQuestion.id]: rec }));
      setPhase('result');
    } catch (err) {
      audioManager.playSfx('error');
      setError(err instanceof ApiError ? err.message : 'Gagal mengirim jawaban.');
    } finally {
      setSubmitting(false);
    }
  };

  const sortedParticipants = useMemo(() => {
    return [...(detail?.daftarPeserta ?? [])].sort((a, b) => b.poin - a.poin);
  }, [detail?.daftarPeserta]);

  const myRank = useMemo(() => {
    const idx = sortedParticipants.findIndex((p) => p.siswaId === siswa?.id);
    return idx >= 0 ? idx + 1 : 1;
  }, [sortedParticipants, siswa?.id]);

  if (loading) {
    return (
      <MobileShell theme="dark">
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2">
          <p className="font-display font-bold text-white">Menghubungkan ke Arena…</p>
          <p className="text-xs text-slate-300">Room {gameService.formatRoomCode(roomCode)}</p>
        </div>
      </MobileShell>
    );
  }

  if (error && !detail) {
    return (
      <MobileShell theme="dark">
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-rose-400" />
          <p className="text-sm font-semibold text-white">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/arena')}
            className="px-5 py-2.5 rounded-xl bg-[#FF8218] text-[#10112F] font-display font-bold text-xs cursor-pointer"
          >
            Kembali ke Masuk Arena
          </button>
        </div>
      </MobileShell>
    );
  }

  const progressPct = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

  return (
    <MobileShell theme="dark">
      <div className="flex-1 flex flex-col px-4 pt-5 pb-6">
        <header className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('click');
                  navigate('/beranda');
                }}
                className="w-8 h-8 -ml-1 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
                aria-label="Keluar dari Speed Clash"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <p className="text-xs font-medium text-slate-300 tabular-nums truncate">
                {phase === 'waiting'
                  ? detail?.sesi.nama ?? 'Menunggu Sesi'
                  : phase === 'summary'
                    ? 'Skor Akhir Speed Clash'
                    : `Soal ${currentIndex + 1} / ${questions.length}`}
              </p>
            </div>

            <p className="text-xs text-slate-300 tabular-nums whitespace-nowrap shrink-0">
              {nickname} · <span className="font-bold text-white">{sessionPoints} poin</span>
            </p>
          </div>

          {(phase === 'question' || phase === 'result') && (
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FF8218] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </header>

        {error && (
          <div className="mt-3 rounded-xl bg-rose-500/20 border border-rose-400/30 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* WAITING LOBBY */}
          {phase === 'waiting' && (
            <motion.div
              key="waiting"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 flex-1 flex flex-col items-center justify-center text-center space-y-5"
            >
              <div className="w-16 h-16 rounded-3xl bg-[#315FE5]/30 border border-[#A5B4FC]/40 flex items-center justify-center text-[#59E2CF]">
                <Clock className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-extrabold text-white">
                  Berhasil Bergabung!
                </h2>
                <p className="text-xs text-slate-300 max-w-[260px] leading-relaxed">
                  Sesi <span className="font-bold text-white">{detail?.sesi.nama}</span> masih terjadwal.
                  Menunggu guru menekan tombol <span className="text-[#FFBC79]">Mulai sesi</span> di smartboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadSession()}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Periksa status sesi
              </button>
            </motion.div>
          )}

          {/* PHASE 1: QUESTION SCREEN */}
          {phase === 'question' && currentQuestion && (
            <motion.div
              key={`q-${currentQuestion.id}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className="mt-4 flex-1 flex flex-col"
            >
              <div className="rounded-2xl bg-[#1D204F] border border-white/8 px-5 py-6 shadow-[0_12px_28px_rgba(0,0,0,0.28)]">
                <p className="font-display text-[18px] leading-[1.38] font-bold text-white tracking-tight">
                  {currentQuestion.teks}
                </p>
                <p
                  className={`mt-2.5 text-xs tabular-nums ${
                    secondsLeft <= 5 ? 'text-[#FF8218] font-semibold' : 'text-slate-300'
                  }`}
                >
                  Level {currentQuestion.bloom} · sisa {secondsLeft} detik
                </p>
              </div>

              {currentQuestion.tipe === 'isian' ? (
                <div className="mt-5 space-y-3 flex-1 flex flex-col">
                  <input
                    type="text"
                    disabled={submitting}
                    placeholder="Ketik jawaban singkat…"
                    value={isianInput}
                    onChange={(e) => setIsianInput(e.target.value)}
                    className="w-full min-h-[56px] rounded-2xl bg-[#1D204F] border border-white/15 focus:border-[#59E2CF] focus:outline-none px-4 text-base font-bold text-white placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    disabled={!isianInput.trim() || submitting}
                    onClick={() => void submitAnswer({ isian: isianInput.trim() })}
                    className="w-full min-h-[52px] rounded-2xl bg-[#59E2CF] disabled:opacity-50 text-[#10112F] font-display font-extrabold text-sm cursor-pointer"
                  >
                    {submitting ? 'Mengirim…' : 'Kirim jawaban'}
                  </button>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-3 flex-1">
                  {currentQuestion.opsi.map((opt) => (
                    <AnswerButton
                      key={opt.id}
                      optionKey={opt.huruf}
                      text={opt.teks}
                      disabled={submitting || selectedOpsiId !== null}
                      selected={selectedOpsiId === opt.id}
                      onClick={() => {
                        setSelectedOpsiId(opt.id);
                        void submitAnswer({ opsiId: opt.id, huruf: opt.huruf });
                      }}
                    />
                  ))}
                </div>
              )}

              <p className="mt-4 pt-2 text-center text-xs text-slate-300 leading-relaxed px-3">
                Ketuk satu jawaban. Jawaban tercepat yang benar mendapat bonus poin.
              </p>
            </motion.div>
          )}

          {/* PHASE 2: ANSWER RESULT SCREEN (LOCKED TO TEACHER NEXT BUTTON) */}
          {phase === 'result' && lastRecord && currentQuestion && (
            <motion.div
              key={`res-${currentQuestion.id}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="mt-4 flex-1 flex flex-col space-y-3.5"
            >
              {lastRecord.isCorrect ? (
                <div className="rounded-2xl bg-[#59E2CF] text-[#10112F] px-5 py-7 shadow-lg shadow-[#59E2CF]/15">
                  <div className="flex flex-col items-center text-center">
                    <Check className="w-7 h-7 stroke-[2.8]" />
                    <h2 className="mt-2 font-display text-[22px] font-extrabold tracking-tight">
                      Benar!
                    </h2>
                  </div>
                  <p className="mt-2.5 text-xs font-bold tabular-nums text-[#10112F]/90 text-center">
                    {lastRecord.pointsEarned > 0
                      ? `+${lastRecord.pointsEarned} poin · dijawab dalam ${lastRecord.responseSec} detik`
                      : `Dijawab dalam ${lastRecord.responseSec} detik`}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#F2A2D1] text-[#10112F] px-5 py-7 shadow-lg shadow-[#F2A2D1]/15">
                  <div className="flex flex-col items-center text-center">
                    <X className="w-7 h-7 stroke-[2.8] text-rose-900" />
                    <h2 className="mt-2 font-display text-[22px] font-extrabold tracking-tight">
                      {timedOutIds[currentQuestion.id] ? 'Waktu habis!' : 'Salah!'}
                    </h2>
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-[#10112F]/90 text-center">
                    0 poin · {lastRecord.kunciText}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#1D204F] border border-white/8 p-4">
                  <p className="text-[11px] text-slate-300 font-medium">Peringkat sesi</p>
                  <p className="mt-1 font-display text-[24px] font-extrabold text-white tabular-nums">
                    #{myRank}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#1D204F] border border-white/8 p-4">
                  <p className="text-[11px] text-slate-300 font-medium">Total poin sesi</p>
                  <p className="mt-1 font-display text-[24px] font-extrabold text-[#FFBC79] tabular-nums">
                    {sessionPoints}
                  </p>
                </div>
              </div>

              {lastRecord.pembahasan && (
                <div className="rounded-2xl bg-[#1D204F] border border-white/8 p-4">
                  <p className="text-[11px] text-slate-300 font-medium mb-1.5">Pembahasan</p>
                  <p className="text-[13px] text-white font-medium leading-relaxed">
                    {lastRecord.pembahasan}
                  </p>
                </div>
              )}

              {/* Menunggu Guru di Smartboard */}
              <div className="mt-auto pt-3 space-y-2.5">
                <div className="rounded-2xl bg-[#1D204F] border border-white/12 px-4 py-3.5 flex items-center justify-center gap-2.5 text-xs text-slate-200">
                  <Loader2 className="w-4 h-4 text-[#FFBC79] animate-spin shrink-0" />
                  <span>
                    {currentIndex + 1 < questions.length
                      ? 'Menunggu guru melanjutkan ke soal berikutnya di smartboard…'
                      : 'Ini soal terakhir. Menunggu guru menyelesaikan sesi di smartboard…'}
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* PHASE 3: FINAL SCORE & RANKING */}
          {phase === 'summary' && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-5 flex-1 flex flex-col space-y-4"
            >
              <div className="rounded-2xl bg-[#315FE5] p-5 text-center shadow-xl shadow-[#315FE5]/30">
                <div className="w-14 h-14 rounded-2xl bg-white/15 mx-auto flex items-center justify-center text-[#FFBC79]">
                  <Trophy className="w-8 h-8" />
                </div>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-white">
                  Hebat, {nickname}!
                </h2>
                <p className="mt-1 text-xs text-blue-100">
                  {detail?.sesi.nama} · {questions.length} soal
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white/12 p-2.5">
                    <p className="text-[11px] text-blue-100">Skor sesi</p>
                    <p className="font-display text-lg font-extrabold tabular-nums">
                      {sessionPoints}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/12 p-2.5">
                    <p className="text-[11px] text-blue-100">Benar</p>
                    <p className="font-display text-lg font-extrabold tabular-nums">
                      {detail?.jawabanSaya.filter((j) => j.benar).length ??
                        Object.values(records).filter((r) => r.isCorrect).length}
                      /{questions.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/12 p-2.5">
                    <p className="text-[11px] text-blue-100">Peringkat</p>
                    <p className="font-display text-lg font-extrabold tabular-nums">#{myRank}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#1D204F] border border-white/10 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#FFBC79]" />
                    Peringkat Peserta Sesi
                  </h3>
                  <span className="text-[11px] text-slate-300">{siswa?.kelas}</span>
                </div>

                <div className="space-y-1.5">
                  {sortedParticipants.slice(0, 6).map((entry, idx) => {
                    const isMe = entry.siswaId === siswa?.id;
                    return (
                      <div
                        key={entry.siswaId}
                        className={`rounded-xl px-3 py-2 flex items-center justify-between text-xs ${
                          isMe
                            ? 'bg-[#315FE5]/40 border border-[#A9B5F8]/45 text-white font-bold'
                            : 'bg-white/5 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-5 font-mono font-bold text-[#FFBC79] tabular-nums">
                            #{idx + 1}
                          </span>
                          <span className="truncate">
                            {entry.nama} {isMe ? '(Kamu)' : ''}
                          </span>
                        </div>
                        <span className="font-mono font-bold tabular-nums text-[#59E2CF]">
                          {entry.poin}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-auto pt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/peringkat')}
                  className="min-h-[48px] rounded-xl bg-white/10 hover:bg-white/15 text-white font-display font-bold text-sm cursor-pointer"
                >
                  Lihat Klasemen
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('click');
                    navigate('/beranda');
                  }}
                  className="min-h-[48px] rounded-xl bg-[#FF8218] hover:bg-[#EA700B] text-[#10112F] font-display font-extrabold text-sm cursor-pointer"
                >
                  Ke Beranda
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MobileShell>
  );
};
