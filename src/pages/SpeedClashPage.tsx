import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Award,
  Check,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import { AnswerButton } from '../components/AnswerButton';
import { MobileShell } from '../components/MobileShell';
import { audioManager } from '../services/audioManager';
import { gameService } from '../services/gameService';
import type { OptionKey, Question } from '../types';

type Phase = 'question' | 'result' | 'summary';

interface AnswerRecord {
  questionId: string;
  selectedKey: OptionKey | null;
  isCorrect: boolean;
  pointsEarned: number;
  responseSec: number;
}

export const SpeedClashPage: React.FC = () => {
  const { roomCode = '482913' } = useParams<{ roomCode: string }>();
  const navigate = useNavigate();

  const student = useMemo(() => gameService.getStudentProfile(), []);
  const room = useMemo(
    () => gameService.getRoomByCode(roomCode) ?? gameService.getLiveRooms()[0],
    [roomCode]
  );
  const questions: Question[] = useMemo(
    () => gameService.getQuestionsByIds(room.questionIds),
    [room]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('question');
  const [secondsLeft, setSecondsLeft] = useState<number>(questions[0]?.durationSec ?? 15);
  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(null);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [lastRecord, setLastRecord] = useState<AnswerRecord | null>(null);
  const [savedSummary, setSavedSummary] = useState(false);

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    void audioManager.playBgm(phase === 'summary' ? 'result' : 'arena');
  }, [phase]);

  // Reset timer when moving to a new question
  useEffect(() => {
    if (phase === 'question' && currentQuestion) {
      setSecondsLeft(currentQuestion.durationSec);
      setSelectedKey(null);
    }
  }, [currentIndex, phase, currentQuestion]);

  // Countdown tick
  useEffect(() => {
    if (phase !== 'question' || !currentQuestion) return;

    if (secondsLeft <= 0) {
      // Lock answer on timeout
      audioManager.playSfx('wrong');
      const rec: AnswerRecord = {
        questionId: currentQuestion.id,
        selectedKey: null,
        isCorrect: false,
        pointsEarned: 0,
        responseSec: currentQuestion.durationSec,
      };
      setLastRecord(rec);
      setRecords((prev) => [...prev, rec]);
      setPhase('result');
      return;
    }

    if (secondsLeft <= 5 && secondsLeft >= 1 && selectedKey === null) {
      audioManager.playSfx('countdown');
    }

    const timerId = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [phase, secondsLeft, currentQuestion, selectedKey]);

  const handleSelectOption = (key: OptionKey) => {
    if (phase !== 'question' || selectedKey !== null || !currentQuestion) return;

    audioManager.playSfx('select');
    setSelectedKey(key);
    const totalDur = currentQuestion.durationSec;
    const elapsed = Math.max(1, totalDur - secondsLeft);
    const isCorrect = key === currentQuestion.correctKey;

    // Base 100 + speed bonus up to 50
    const speedBonus = isCorrect ? Math.round((secondsLeft / totalDur) * 50) : 0;
    const earned = isCorrect ? 100 + speedBonus : 0;

    const rec: AnswerRecord = {
      questionId: currentQuestion.id,
      selectedKey: key,
      isCorrect,
      pointsEarned: earned,
      responseSec: elapsed,
    };

    setSessionPoints((prev) => prev + earned);
    setLastRecord(rec);
    setRecords((prev) => [...prev, rec]);

    window.setTimeout(() => {
      audioManager.playSfx(isCorrect ? 'correct' : 'wrong');
      setPhase('result');
    }, 280);
  };

  const handleNextQuestion = () => {
    audioManager.playSfx('click');
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setPhase('question');
    } else {
      if (!savedSummary) {
        const correctCount = records.filter((r) => r.isCorrect).length;
        gameService.recordSessionResult(sessionPoints, correctCount, questions.length);
        setSavedSummary(true);
      }
      setPhase('summary');
      audioManager.playAchievement(estimatedRank <= 3);
    }
  };

  const handleRestart = () => {
    audioManager.playSfx('click');
    setCurrentIndex(0);
    setSessionPoints(0);
    setRecords([]);
    setLastRecord(null);
    setSavedSummary(false);
    setPhase('question');
  };

  const liveTotalPoints = student.weeklyPoints + sessionPoints;
  const progressPct = ((currentIndex + 1) / questions.length) * 100;
  const updatedLeaderboard = useMemo(() => gameService.getLeaderboard(), [phase, sessionPoints]);
  const estimatedRank = useMemo(() => {
    const idx = updatedLeaderboard.findIndex((entry) => entry.points <= liveTotalPoints);
    return idx >= 0 ? idx + 1 : student.rank;
  }, [updatedLeaderboard, liveTotalPoints, student.rank]);

  if (!currentQuestion) {
    return null;
  }

  return (
    <MobileShell theme="dark">
      <div className="flex-1 flex flex-col px-4 pt-5 pb-6">
        {/* Top Header */}
        <header className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('click');
                  navigate('/beranda');
                }}
                className="w-8 h-8 -ml-1 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors shrink-0"
                aria-label="Keluar dari Speed Clash"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <p className="text-xs font-medium text-slate-300 tabular-nums truncate">
                {phase === 'summary'
                  ? 'Skor Akhir Speed Clash'
                  : `Soal ${currentIndex + 1} / ${questions.length}`}
              </p>
            </div>

            {phase === 'question' && (
              <p className="text-xs text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                {student.nickname} · <span className="font-bold text-white">{liveTotalPoints} poin</span>
              </p>
            )}
          </div>

          {/* Orange Progress Bar */}
          {phase === 'question' && (
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FF8218] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </header>

        <AnimatePresence mode="wait">
          {/* PHASE 1: QUESTION SCREEN (Reference 4) */}
          {phase === 'question' && (
            <motion.div
              key={`q-${currentQuestion.id}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className="mt-4 flex-1 flex flex-col"
            >
              {/* Dark Navy Question Card */}
              <div className="rounded-2xl bg-[#1D204F] border border-white/8 px-5 py-6 shadow-[0_12px_28px_rgba(0,0,0,0.28)]">
                <p className="font-display text-[18px] leading-[1.38] font-bold text-white tracking-tight">
                  {currentQuestion.text}
                </p>
                <p
                  className={`mt-2.5 text-xs tabular-nums ${
                    secondsLeft <= 5 ? 'text-[#FF8218] font-semibold' : 'text-slate-300'
                  }`}
                >
                  Lihat juga di smartboard · sisa {secondsLeft} detik
                </p>
              </div>

              {/* 2x2 Pastel Answer Tiles */}
              <div className="mt-4 grid grid-cols-2 gap-3 flex-1">
                {currentQuestion.options.map((opt) => {
                  const isPicked = selectedKey === opt.key;
                  const reveal =
                    selectedKey === null
                      ? 'idle'
                      : isPicked
                        ? opt.key === currentQuestion.correctKey
                          ? 'correct'
                          : 'wrong'
                        : 'dimmed';

                  return (
                    <AnswerButton
                      key={opt.key}
                      optionKey={opt.key}
                      text={opt.text}
                      disabled={selectedKey !== null}
                      selected={isPicked}
                      revealState={reveal}
                      onClick={() => handleSelectOption(opt.key)}
                    />
                  );
                })}
              </div>

              <p className="mt-4 pt-2 text-center text-xs text-slate-300 leading-relaxed px-3">
                Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.
              </p>
            </motion.div>
          )}

          {/* PHASE 2: ANSWER RESULT SCREEN (Reference 5) */}
          {phase === 'result' && lastRecord && (
            <motion.div
              key={`res-${currentQuestion.id}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="mt-4 flex-1 flex flex-col space-y-3.5"
            >
              {/* Main Result Banner */}
              {lastRecord.isCorrect ? (
                <div className="rounded-2xl bg-[#59E2CF] text-[#10112F] px-5 py-7 shadow-lg shadow-[#59E2CF]/15">
                  <div className="flex flex-col items-center text-center">
                    <Check className="w-7 h-7 stroke-[2.8]" />
                    <h2 className="mt-2 font-display text-[22px] font-extrabold tracking-tight">
                      Benar!
                    </h2>
                  </div>
                  <p className="mt-2.5 text-xs font-bold tabular-nums text-[#10112F]/90">
                    +{lastRecord.pointsEarned} poin · menjawab dalam {lastRecord.responseSec} detik
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#F2A2D1] text-[#10112F] px-5 py-7 shadow-lg shadow-[#F2A2D1]/15">
                  <div className="flex flex-col items-center text-center">
                    <X className="w-7 h-7 stroke-[2.8] text-rose-900" />
                    <h2 className="mt-2 font-display text-[22px] font-extrabold tracking-tight">
                      {lastRecord.selectedKey === null ? 'Waktu habis!' : 'Salah!'}
                    </h2>
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-[#10112F]/90">
                    0 poin · Jawaban benar:{' '}
                    {currentQuestion.correctKey}.{' '}
                    {
                      currentQuestion.options.find((o) => o.key === currentQuestion.correctKey)
                        ?.text
                    }
                  </p>
                </div>
              )}

              {/* Rank & Total Points */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#1D204F] border border-white/8 p-4">
                  <p className="text-[11px] text-slate-300 font-medium">Peringkat</p>
                  <p className="mt-1 font-display text-[24px] font-extrabold text-white tabular-nums">
                    #{estimatedRank}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#1D204F] border border-white/8 p-4">
                  <p className="text-[11px] text-slate-300 font-medium">Total poin</p>
                  <p className="mt-1 font-display text-[24px] font-extrabold text-[#FFBC79] tabular-nums">
                    {liveTotalPoints}
                  </p>
                </div>
              </div>

              {/* Pembahasan */}
              <div className="rounded-2xl bg-[#1D204F] border border-white/8 p-4">
                <p className="text-[11px] text-slate-300 font-medium mb-1.5">Pembahasan</p>
                <p className="text-[13px] text-white font-medium leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              {/* Footer Next Trigger */}
              <div className="mt-auto pt-4 space-y-3">
                <p className="text-center text-xs text-slate-300 leading-relaxed px-4">
                  Soal berikutnya muncul saat guru melanjutkan di smartboard.
                </p>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="w-full min-h-[48px] rounded-xl border border-white/20 bg-white/4 hover:bg-white/10 text-white font-display font-bold text-xs tracking-wide transition-colors active:scale-[0.99]"
                >
                  {currentIndex + 1 < questions.length
                    ? 'Kembali ke soal (simulasi)'
                    : 'Lihat skor akhir'}
                </button>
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
                  Hebat, {student.nickname}!
                </h2>
                <p className="mt-1 text-xs text-blue-100">
                  Kamu menyelesaikan {questions.length} soal Speed Clash
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white/12 p-2.5">
                    <p className="text-[11px] text-blue-100">Skor sesi</p>
                    <p className="font-display text-lg font-extrabold tabular-nums">
                      +{sessionPoints}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/12 p-2.5">
                    <p className="text-[11px] text-blue-100">Benar</p>
                    <p className="font-display text-lg font-extrabold tabular-nums">
                      {records.filter((r) => r.isCorrect).length}/{questions.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/12 p-2.5">
                    <p className="text-[11px] text-blue-100">Peringkat</p>
                    <p className="font-display text-lg font-extrabold tabular-nums">
                      #{estimatedRank}
                    </p>
                  </div>
                </div>
              </div>

              {/* Top 5 Class Podium */}
              <div className="rounded-2xl bg-[#1D204F] border border-white/10 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#FFBC79]" />
                    Papan Peringkat Kelas
                  </h3>
                  <span className="text-[11px] text-slate-300">{student.className}</span>
                </div>

                <div className="space-y-1.5">
                  {updatedLeaderboard.slice(0, 5).map((entry, idx) => (
                    <div
                      key={entry.id}
                      className={`rounded-xl px-3 py-2 flex items-center justify-between text-xs ${
                        entry.isCurrentUser
                          ? 'bg-[#315FE5]/40 border border-[#A9B5F8]/45 text-white font-bold'
                          : 'bg-white/5 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 font-mono font-bold text-[#FFBC79] tabular-nums">
                          #{idx + 1}
                        </span>
                        <span className="truncate">
                          {entry.name} {entry.isCurrentUser ? '(Kamu)' : ''}
                        </span>
                      </div>
                      <span className="font-mono font-bold tabular-nums text-[#59E2CF]">
                        {entry.points}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[48px] rounded-xl bg-white/10 hover:bg-white/15 text-white font-display font-bold text-sm flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Main lagi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('click');
                    navigate('/beranda');
                  }}
                  className="min-h-[48px] rounded-xl bg-[#FF8218] hover:bg-[#EA700B] text-white font-display font-bold text-sm"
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
