import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Crown,
  Lightbulb,
  Loader2,
  RefreshCw,
  Send,
  Sprout,
  XCircle,
} from 'lucide-react';
import { AnswerButton } from '../components/AnswerButton';
import { GridBoard } from '../components/GridBoard';
import { MobileShell } from '../components/MobileShell';
import { QuestionCard } from '../components/QuestionCard';
import { Timer } from '../components/Timer';
import { ApiError, mobileApi } from '../services/api';
import { audioManager } from '../services/audioManager';
import { gameService, TEAM_META } from '../services/gameService';
import type {
  ApiPetakSesiResponse,
  ApiRebutPetakResponse,
  ApiSesiDetailResponse,
  ApiTimSkor,
  GridTile,
  OptionKey,
  TeamId,
} from '../types';

type SawahPhase = 'waiting' | 'captain-grid' | 'team-discussion' | 'harvest-result' | 'summary';

export const RebutSawahPage: React.FC = () => {
  const { roomCode = '' } = useParams<{ roomCode: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const stateData = location.state as { sesiId?: number } | null;

  const [sesiId, setSesiId] = useState<number | null>(stateData?.sesiId ?? null);
  const [detail, setDetail] = useState<ApiSesiDetailResponse | null>(null);
  const [grid, setGrid] = useState<GridTile[][]>(() => gameService.mapPetakToGrid([]));
  const [timSkor, setTimSkor] = useState<ApiTimSkor[]>([]);
  const [phase, setPhase] = useState<SawahPhase>('waiting');
  const [selectedTile, setSelectedTile] = useState<GridTile | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [selectedOpsiId, setSelectedOpsiId] = useState<number | null>(null);
  const [isianInput, setIsianInput] = useState('');
  const [lastResult, setLastResult] = useState<ApiRebutPetakResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const questionStartRef = useRef<number>(Date.now());
  const activeIdxRef = useRef<number>(-1);

  const applyServerState = useCallback(
    (sesiRes: ApiSesiDetailResponse, petakRes: ApiPetakSesiResponse) => {
      setDetail(sesiRes);
      setGrid(gameService.mapPetakToGrid(petakRes.petak));
      setTimSkor(petakRes.timSkor);

      if (sesiRes.sesi.status === 'terjadwal') {
        setPhase('waiting');
        return;
      }
      if (sesiRes.sesi.status === 'selesai') {
        setPhase('summary');
        return;
      }

      const maxIdx = Math.max(0, sesiRes.soal.length - 1);
      const targetIdx = Math.min(Math.max(0, sesiRes.sesi.soalIndeks ?? 0), maxIdx);
      const targetSoal = sesiRes.soal[targetIdx];
      if (!targetSoal) {
        setPhase('summary');
        return;
      }

      const answeredInDb = sesiRes.jawabanSaya.some((j) => j.soalId === targetSoal.id);
      if (activeIdxRef.current !== targetIdx) {
        activeIdxRef.current = targetIdx;
        setQuestionIndex(targetIdx);
        setSelectedTile(null);
        setSelectedOpsiId(null);
        setIsianInput('');
        setLastResult(null);
        setPhase(answeredInDb ? 'harvest-result' : 'captain-grid');
      } else if (phase === 'waiting') {
        setPhase(answeredInDb ? 'harvest-result' : 'captain-grid');
      }
    },
    [phase]
  );

  const loadData = useCallback(async () => {
    setError(null);
    try {
      let id = sesiId;
      if (!id) {
        const joined = await mobileApi.gabungSesi(gameService.normalizeRoomCode(roomCode));
        id = joined.sesi.id;
        setSesiId(id);
      }

      const [sesiRes, petakRes] = await Promise.all([
        mobileApi.detailSesi(id),
        mobileApi.petakSesi(id),
      ]);
      applyServerState(sesiRes, petakRes);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat papan Rebut Sawah.');
    } finally {
      setLoading(false);
    }
  }, [roomCode, sesiId, applyServerState]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Sinkronisasi berkala status, soalIndeks dari Smartboard, dan papan petak sawah
  useEffect(() => {
    if (!sesiId || phase === 'summary') return;
    const id = window.setInterval(() => {
      void Promise.all([mobileApi.detailSesi(sesiId), mobileApi.petakSesi(sesiId)])
        .then(([sesiRes, petakRes]) => {
          applyServerState(sesiRes, petakRes);
        })
        .catch(() => {});
    }, 1500);
    return () => window.clearInterval(id);
  }, [sesiId, phase, applyServerState]);

  useEffect(() => {
    void audioManager.playBgm(phase === 'harvest-result' || phase === 'summary' ? 'result' : 'arena');
  }, [phase]);

  const myTeamId: TeamId = detail?.peserta.tim ?? 'A';
  const myTeam = TEAM_META[myTeamId];
  const questions = detail?.soal ?? [];
  const currentQuestion = questions[questionIndex];

  const availableCoords = useMemo(
    () => gameService.getAdjacentAvailableCoords(grid, myTeamId),
    [grid, myTeamId]
  );

  // Discussion countdown timer
  useEffect(() => {
    if (phase !== 'team-discussion' || !currentQuestion) return;
    if (secondsLeft <= 0) return;
    if (secondsLeft <= 5 && secondsLeft >= 1) {
      audioManager.playSfx('countdown');
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [phase, secondsLeft, currentQuestion]);

  const handleSelectTile = (tile: GridTile) => {
    const key = `${tile.row}-${tile.col}`;
    if (!availableCoords.has(key)) return;
    audioManager.playSfx('select');
    setSelectedTile(tile);
  };

  const handleConfirmTile = async () => {
    if (!sesiId || !selectedTile || !currentQuestion || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const locked = await mobileApi.pilihPetak(sesiId, {
        baris: selectedTile.row + 1,
        kolom: selectedTile.col + 1,
      });
      setGrid(gameService.mapPetakToGrid(locked.petak));
      setTimSkor(locked.timSkor);
      audioManager.playSfx('click');
      setSelectedOpsiId(null);
      setIsianInput('');
      setSecondsLeft(currentQuestion.durasiDetik || 30);
      questionStartRef.current = Date.now();
      setPhase('team-discussion');
    } catch (err) {
      audioManager.playSfx('error');
      setError(err instanceof ApiError ? err.message : 'Petak tidak dapat dipilih.');
      setSelectedTile(null);
      void loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitTeamAnswer = async () => {
    if (!sesiId || !selectedTile || !currentQuestion || submitting) return;
    const isIsian = currentQuestion.tipe === 'isian';
    if (!isIsian && selectedOpsiId === null) return;
    if (isIsian && !isianInput.trim()) return;

    setSubmitting(true);
    setError(null);
    const waktuMs = Math.max(0, Math.round(Date.now() - questionStartRef.current));

    try {
      const res = await mobileApi.rebutPetak(sesiId, {
        baris: selectedTile.row + 1,
        kolom: selectedTile.col + 1,
        soalId: currentQuestion.id,
        opsiId: isIsian ? undefined : selectedOpsiId ?? undefined,
        isian: isIsian ? isianInput.trim() : undefined,
        waktuMs,
      });

      audioManager.playSfx(res.petakDirebut ? 'correct' : 'wrong');
      setGrid(gameService.mapPetakToGrid(res.petak));
      setTimSkor(res.timSkor);
      setLastResult(res);
      setPhase('harvest-result');
    } catch (err) {
      audioManager.playSfx('error');
      setError(err instanceof ApiError ? err.message : 'Gagal mengirim jawaban & merebut petak.');
    } finally {
      setSubmitting(false);
    }
  };

  const sortedTeams = useMemo(() => {
    return [...timSkor].sort((a, b) => b.poinPetak - a.poinPetak || b.poinPeserta - a.poinPeserta);
  }, [timSkor]);

  const myTeamScore = timSkor.find((t) => t.tim === myTeamId)?.poinPetak ?? 0;

  if (loading) {
    return (
      <MobileShell theme="dark">
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2">
          <p className="font-display font-bold text-white">Memuat papan Rebut Sawah…</p>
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
            className="px-5 py-2.5 rounded-xl bg-[#F97316] text-white font-display font-bold text-xs cursor-pointer"
          >
            Kembali ke Masuk Arena
          </button>
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell theme="dark">
      <div className="flex-1 flex flex-col px-4 pt-4 pb-6">
        <header className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate('/beranda')}
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0">
            <h1 className="font-display font-bold text-sm text-white truncate">
              Rebut Sawah · {detail?.sesi.nama ?? 'Sesi Tim'}
            </h1>
            <p className="text-[11px] text-slate-300 truncate">
              Room {gameService.formatRoomCode(roomCode)} · {detail?.sesi.kuisJudul}
            </p>
          </div>

          <span
            className={`min-h-[38px] px-2.5 rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0 text-white ${myTeam.bgClass}`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Tim {myTeamId}</span>
          </span>
        </header>

        {error && (
          <div className="mt-3 rounded-xl bg-rose-500/20 border border-rose-400/30 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          {phase === 'waiting' && (
            <motion.div
              key="waiting"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 flex-1 flex flex-col items-center justify-center text-center space-y-5"
            >
              <div className="w-16 h-16 rounded-3xl bg-[#F97316]/20 border border-[#F97316]/40 flex items-center justify-center text-[#FDBA74]">
                <Clock className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-extrabold text-white">
                  Siap Menanam Bersama {myTeam.name}!
                </h2>
                <p className="text-xs text-slate-300 max-w-[260px] leading-relaxed">
                  Sesi masih terjadwal. Menunggu guru menekan <span className="text-[#FFBC79]">Mulai sesi</span> di smartboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadData()}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Periksa status sesi
              </button>
            </motion.div>
          )}

          {/* PHASE A: GRID SELECTION */}
          {phase === 'captain-grid' && (
            <motion.div
              key={`captain-grid-${questionIndex}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-4 flex-1 flex flex-col space-y-4"
            >
              <div className="rounded-3xl bg-[#16163F] border border-white/10 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-8 h-8 rounded-xl ${myTeam.bgClass} text-white font-display font-bold text-sm flex items-center justify-center`}
                    >
                      {myTeamId}
                    </span>
                    <div>
                      <h2 className="font-display font-bold text-sm text-white">
                        {myTeam.name} · Soal {questionIndex + 1}/{questions.length}
                      </h2>
                      <p className="text-[11px] text-[#5EEAD4] font-semibold">
                        Skor petak tim: {myTeamScore} poin
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
                  Pilih satu petak bertanda tunas untuk direbut lalu jawab soalnya bersama tim.
                </p>
              </div>

              <GridBoard
                grid={grid}
                availableCoords={availableCoords}
                selectedCoord={selectedTile ? `${selectedTile.row}-${selectedTile.col}` : null}
                onSelectTile={handleSelectTile}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#E5484D]" /> A Komering
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#3E63DD]" /> B Ogan
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#30A46C]" /> C Musi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#F5A524]" /> D Lematang
                </span>
                <span className="inline-flex items-center gap-1 text-[#5EEAD4]">
                  <Sprout className="w-3.5 h-3.5" /> Tunas
                </span>
              </div>

              <div className="mt-auto pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadData()}
                  className="min-w-[48px] min-h-[50px] rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-slate-200 cursor-pointer"
                  aria-label="Segarkan papan sawah"
                  title="Segarkan papan"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={!selectedTile || availableCoords.size === 0 || submitting}
                  onClick={() => void handleConfirmTile()}
                  className={`flex-1 min-h-[50px] rounded-2xl font-display font-bold text-sm transition-all ${
                    selectedTile && !submitting
                      ? 'bg-[#F97316] hover:bg-[#EA580C] text-white shadow-lg shadow-[#F97316]/30 active:scale-[0.98] cursor-pointer'
                      : 'bg-white/10 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {submitting
                    ? 'Mengunci petak…'
                    : availableCoords.size === 0
                      ? 'Semua petak penuh'
                      : selectedTile
                        ? `Tanam di Petak ${selectedTile.coordLabel} · ${selectedTile.points} poin`
                        : 'Pilih petak dulu'}
                </button>
              </div>
            </motion.div>
          )}

          {/* PHASE B: QUESTION */}
          {phase === 'team-discussion' && currentQuestion && selectedTile && (
            <motion.div
              key={`team-discussion-${currentQuestion.id}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className="mt-4 flex-1 flex flex-col space-y-4"
            >
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#16163F] border border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-white truncate">
                    {myTeam.name} · petak {selectedTile.coordLabel} · {selectedTile.points} poin
                  </p>
                  <p className="text-[11px] text-slate-300">
                    Jawab benar untuk mengklaim petak di smartboard
                  </p>
                </div>
                <Timer
                  secondsLeft={secondsLeft}
                  totalSeconds={currentQuestion.durasiDetik || 30}
                  compact
                />
              </div>

              <QuestionCard
                questionText={currentQuestion.teks}
                subject={detail?.sesi.mapel ?? 'Kuis'}
                bloom={currentQuestion.bloom}
                showTimer={false}
                variant="dark"
              />

              {currentQuestion.tipe === 'isian' ? (
                <input
                  type="text"
                  disabled={submitting}
                  placeholder="Ketik jawaban tim…"
                  value={isianInput}
                  onChange={(e) => setIsianInput(e.target.value)}
                  className="w-full min-h-[54px] rounded-2xl bg-[#1D204F] border border-white/15 focus:border-[#59E2CF] focus:outline-none px-4 text-base font-bold text-white placeholder:text-slate-500"
                />
              ) : (
                <div className="space-y-2.5">
                  {currentQuestion.opsi.map((opt) => (
                    <AnswerButton
                      key={opt.id}
                      optionKey={opt.huruf as OptionKey}
                      text={opt.teks}
                      layout="row"
                      selected={selectedOpsiId === opt.id}
                      onClick={() => {
                        audioManager.playSfx('select');
                        setSelectedOpsiId(opt.id);
                      }}
                    />
                  ))}
                </div>
              )}

              <div className="mt-auto pt-1">
                <button
                  type="button"
                  disabled={
                    submitting ||
                    (currentQuestion.tipe === 'isian' ? !isianInput.trim() : selectedOpsiId === null)
                  }
                  onClick={() => void handleSubmitTeamAnswer()}
                  className="w-full min-h-[52px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-50 text-white font-display font-bold text-sm shadow-lg shadow-[#F97316]/30 flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Mengirim & mengklaim petak…' : 'Kirim jawaban & rebut petak'}
                </button>
              </div>
            </motion.div>
          )}

          {/* PHASE C: HARVEST RESULT (LOCKED TO TEACHER NEXT BUTTON) */}
          {phase === 'harvest-result' && (
            <motion.div
              key="harvest-result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="mt-4 flex-1 flex flex-col space-y-4"
            >
              {lastResult ? (
                lastResult.petakDirebut && selectedTile ? (
                  <div className="rounded-3xl bg-[#5EEAD4] text-[#0F0F2E] p-5 shadow-lg shadow-[#5EEAD4]/20">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-7 h-7 shrink-0" />
                      <h2 className="font-display text-xl font-extrabold">Panen Berhasil!</h2>
                    </div>
                    <p className="mt-1.5 text-sm font-bold">
                      Petak {selectedTile.coordLabel} resmi menjadi sawah {myTeam.name} (+
                      {lastResult.nilaiPetak} poin petak, +{lastResult.poinSoal} poin soal).
                    </p>
                  </div>
                ) : (
                  <div className="rounded-3xl bg-[#F9A8D4] text-[#0F0F2E] p-5 shadow-lg shadow-[#F9A8D4]/20">
                    <div className="flex items-center gap-2.5">
                      <XCircle className="w-7 h-7 text-rose-800 shrink-0" />
                      <h2 className="font-display text-xl font-extrabold">
                        {lastResult.benar
                          ? 'Petak Sudah Diambil Tim Lain'
                          : 'Petak Belum Berhasil Direbut'}
                      </h2>
                    </div>
                    <p className="mt-1.5 text-sm font-bold">
                      Jawaban benar:{' '}
                      {lastResult.kunciHuruf
                        ? `${lastResult.kunciHuruf}. ${lastResult.kunciTeks}`
                        : lastResult.kunciTeks}
                    </p>
                  </div>
                )
              ) : (
                <div className="rounded-3xl bg-[#16163F] border border-white/10 p-5 text-white">
                  <h2 className="font-display text-lg font-extrabold">
                    Jawaban Soal {questionIndex + 1} Sudah Tercatat
                  </h2>
                  <p className="mt-1 text-xs text-slate-300">
                    Kamu sudah menjawab soal yang sedang aktif di smartboard.
                  </p>
                </div>
              )}

              {lastResult?.pembahasan && (
                <div className="rounded-2xl bg-[#16163F] border border-white/10 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#A5B4FC] mb-1.5">
                    <Lightbulb className="w-4 h-4" />
                    <span>Pembahasan</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{lastResult.pembahasan}</p>
                </div>
              )}

              <div className="rounded-3xl bg-[#16163F] border border-white/10 p-4 space-y-3">
                <h3 className="font-display text-sm font-bold text-white">
                  Papan Hasil Panen Sementara
                </h3>
                <div className="space-y-2">
                  {sortedTeams.map((t, idx) => {
                    const meta = TEAM_META[t.tim];
                    return (
                      <div
                        key={t.tim}
                        className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between ${
                          t.tim === myTeamId
                            ? 'bg-[#2F5FE8]/30 border border-[#A5B4FC]/40'
                            : 'bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs font-bold text-slate-400 w-4">
                            #{idx + 1}
                          </span>
                          <span
                            className={`w-7 h-7 rounded-xl ${meta.bgClass} text-white font-display font-bold text-xs flex items-center justify-center shrink-0`}
                          >
                            {meta.shortLabel}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">
                              {meta.name} {t.tim === myTeamId ? '(Timmu)' : ''}
                            </p>
                            <p className="text-[11px] text-slate-400">{t.jumlahPetak} petak sawah</p>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-extrabold text-[#FDBA74] tabular-nums">
                          {t.poinPetak}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-auto pt-2">
                <div className="rounded-2xl bg-[#16163F] border border-white/12 px-4 py-3.5 flex items-center justify-center gap-2.5 text-xs text-slate-200">
                  <Loader2 className="w-4 h-4 text-[#FDBA74] animate-spin shrink-0" />
                  <span>
                    {questionIndex + 1 < questions.length
                      ? 'Menunggu guru melanjutkan ke soal berikutnya di smartboard…'
                      : 'Ini soal terakhir. Menunggu guru menyelesaikan sesi di smartboard…'}
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* SUMMARY */}
          {phase === 'summary' && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex-1 flex flex-col space-y-4"
            >
              <div className="rounded-3xl bg-[#315FE5] p-5 text-center text-white">
                <h2 className="font-display text-xl font-extrabold">
                  Sesi Rebut Sawah Selesai!
                </h2>
                <p className="mt-1 text-xs text-blue-100">
                  {myTeam.name} mengumpulkan {myTeamScore} poin petak
                </p>
              </div>

              <GridBoard
                grid={grid}
                availableCoords={new Set()}
                selectedCoord={null}
                onSelectTile={() => {}}
                disabled
              />

              <div className="rounded-3xl bg-[#16163F] border border-white/10 p-4 space-y-2">
                {sortedTeams.map((t, idx) => {
                  const meta = TEAM_META[t.tim];
                  return (
                    <div
                      key={t.tim}
                      className="rounded-2xl px-3.5 py-2.5 flex items-center justify-between bg-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          #{idx + 1}
                        </span>
                        <span
                          className={`w-7 h-7 rounded-xl ${meta.bgClass} text-white font-display font-bold text-xs flex items-center justify-center`}
                        >
                          {t.tim}
                        </span>
                        <span className="text-xs font-bold text-white">{meta.name}</span>
                      </div>
                      <span className="font-mono text-sm font-extrabold text-[#FDBA74]">
                        {t.poinPetak} poin ({t.jumlahPetak} petak)
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => navigate('/beranda')}
                className="mt-auto w-full min-h-[50px] rounded-2xl bg-[#F97316] text-white font-display font-bold text-sm cursor-pointer"
              >
                Kembali ke Beranda
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MobileShell>
  );
};
