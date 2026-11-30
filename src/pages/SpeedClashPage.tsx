import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { AnswerButton } from '../components/AnswerButton';
import { MobileShell } from '../components/MobileShell';
import { QuestionCard } from '../components/QuestionCard';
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

    const timerId = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [phase, secondsLeft, currentQuestion]);

  const handleSelectOption = (key: OptionKey) => {
    if (phase !== 'question' || selectedKey !== null || !currentQuestion) return;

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
      setPhase('result');
    }, 280);
  };

  const handleNextQuestion = () => {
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
    }
  };

  const handleRestart = () => {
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
      <div className="flex-1 flex flex-col px-4 pt-4 pb-6">
        {/* Top Header */}
        <header className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate('/beranda')}
              className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-white transition-colors shrink-0"
              aria-label="Keluar dari Speed Clash"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="text-center min-w-0">
              <p className="font-display font-bold text-sm text-white tabular-nums">
                {phase === 'summary'
                  ? 'Skor Akhir Speed Clash'
                  : `Soal ${currentIndex + 1} / ${questions.length}`}
              </p>
              <p className="text-[11px] text-slate-300 truncate">
                {room.subject} · {room.chapter}
              </p>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-white/10 text-right shrink-0">
              <p className="text-xs font-bold text-[#FDBA74] tabular-nums whitespace-nowrap">
                {student.nickname} · {liveTotalPoints} poin
              </p>
            </div>
          </div>

          {/* Orange Progress Bar */}
          {phase !== 'summary' && (
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F97316] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </header>

        <AnimatePresence mode="wait">
          {/* PHASE 1: QUESTION SCREEN */}
          {phase === 'question' && (
            <motion.div
              key={`q-${currentQuestion.id}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className="mt-5 flex-1 flex flex-col"
            >
              <QuestionCard
                questionText={currentQuestion.text}
                subject={currentQuestion.subject}
                bloom={currentQuestion.bloom}
                secondsLeft={secondsLeft}
                totalSeconds={currentQuestion.durationSec}
                showTimer
                variant="dark"
              />

              <div className="mt-5 grid grid-cols-2 gap-3">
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

              <p className="mt-auto pt-5 text-center text-xs text-slate-300 leading-relaxed px-2">
                Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.
              </p>
            </motion.div>
          )}

          {/* PHASE 2: ANSWER RESULT SCREEN */}
          {phase === 'result' && lastRecord && (
            <motion.div
              key={`res-${currentQuestion.id}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="mt-5 flex-1 flex flex-col space-y-4"
            >
              {/* Feedback Banner */}
              {lastRecord.isCorrect ? (
                <div className="rounded-3xl bg-[#5EEAD4] text-[#0F0F2E] p-5 shadow-lg shadow-[#5EEAD4]/20">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-7 h-7 shrink-0" />
                    <h2 className="font-display text-2xl font-extrabold">Benar!</h2>
                  </div>
                  <p className="mt-1.5 text-sm font-bold tabular-nums">
                    +{lastRecord.pointsEarned} poin · menjawab dalam {lastRecord.responseSec} detik
                  </p>
                </div>
              ) : (
                <div className="rounded-3xl bg-[#F9A8D4] text-[#0F0F2E] p-5 shadow-lg shadow-[#F9A8D4]/20">
                  <div className="flex items-center gap-2.5">
                    <XCircle className="w-7 h-7 text-rose-800 shrink-0" />
                    <h2 className="font-display text-2xl font-extrabold">
                      {lastRecord.selectedKey === null ? 'Waktu habis!' : 'Kurang tepat!'}
                    </h2>
                  </div>
                  <p className="mt-1.5 text-sm font-bold">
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
                <div className="rounded-2xl bg-[#16163F] border border-white/10 p-4">
                  <p className="text-xs text-slate-300 font-medium">Peringkat sementara</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[#FDBA74] tabular-nums">
                    #{estimatedRank}
                  </p>
                  <p className="text-[11px] text-slate-400">dari {student.totalStudents} siswa</p>
                </div>

                <div className="rounded-2xl bg-[#16163F] border border-white/10 p-4">
                  <p className="text-xs text-slate-300 font-medium">Total poin</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[#5EEAD4] tabular-nums">
                    {liveTotalPoints}
                  </p>
                  <p className="text-[11px] text-slate-400 tabular-nums">
                    +{sessionPoints} sesi ini
                  </p>
                </div>
              </div>

              {/* Pembahasan */}
              <div className="rounded-3xl bg-[#16163F] border border-white/10 p-4.5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A5B4FC]">
                    <Lightbulb className="w-4 h-4" />
                    Pembahasan
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    Bloom {currentQuestion.bloom}
                  </span>
                </div>
                <p className="text-sm text-slate-100 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              {/* Footer Next Trigger */}
              <div className="mt-auto pt-2 space-y-2.5">
                <p className="text-center text-xs text-slate-400">
                  Soal berikutnya muncul saat guru melanjutkan di smartboard.
                </p>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="w-full min-h-[50px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-sm shadow-lg shadow-[#F97316]/25 transition-transform active:scale-[0.98]"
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
              <div className="rounded-3xl bg-[#2F5FE8] p-5 text-center shadow-xl shadow-[#2F5FE8]/30">
                <div className="w-14 h-14 rounded-2xl bg-white/15 mx-auto flex items-center justify-center text-[#FACC15]">
                  <Trophy className="w-8 h-8" />
                </div>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-white">
                  Hebat, {student.nickname}!
                </h2>
                <p className="mt-1 text-xs text-blue-100">
                  Kamu menyelesaikan {questions.length} soal Speed Clash
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-white/12 p-2.5">
                    <p className="text-[11px] text-blue-100">Skor sesi</p>
                    <p className="font-display text-lg font-extrabold tabular-nums">
                      +{sessionPoints}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/12 p-2.5">
                    <p className="text-[11px] text-blue-100">Benar</p>
                    <p className="font-display text-lg font-extrabold tabular-nums">
                      {records.filter((r) => r.isCorrect).length}/{questions.length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/12 p-2.5">
                    <p className="text-[11px] text-blue-100">Peringkat</p>
                    <p className="font-display text-lg font-extrabold tabular-nums">
                      #{estimatedRank}
                    </p>
                  </div>
                </div>
              </div>

              {/* Top 5 Class Podium */}
              <div className="rounded-3xl bg-[#16163F] border border-white/10 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#FDBA74]" />
                    Papan Peringkat Kelas
                  </h3>
                  <span className="text-[11px] text-slate-400">XI IPA 2</span>
                </div>

                <div className="space-y-1.5">
                  {updatedLeaderboard.slice(0, 5).map((entry, idx) => (
                    <div
                      key={entry.id}
                      className={`rounded-xl px-3 py-2 flex items-center justify-between text-xs ${
                        entry.isCurrentUser
                          ? 'bg-[#2F5FE8]/35 border border-[#A5B4FC]/40 text-white font-bold'
                          : 'bg-white/5 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 font-mono font-bold text-[#FDBA74] tabular-nums">
                          #{idx + 1}
                        </span>
                        <span className="truncate">
                          {entry.name} {entry.isCurrentUser ? '(Kamu)' : ''}
                        </span>
                      </div>
                      <span className="font-mono font-bold tabular-nums text-[#5EEAD4]">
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
                  className="min-h-[48px] rounded-2xl bg-white/10 hover:bg-white/15 text-white font-display font-bold text-sm flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Main lagi
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/beranda')}
                  className="min-h-[48px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-sm"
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
