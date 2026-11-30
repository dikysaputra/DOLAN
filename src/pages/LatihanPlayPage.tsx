import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Lightbulb, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { AnswerButton } from '../components/AnswerButton';
import { MobileShell } from '../components/MobileShell';
import { QuestionCard } from '../components/QuestionCard';
import { gameService } from '../services/gameService';
import type { OptionKey } from '../types';

export const LatihanPlayPage: React.FC = () => {
  const { moduleId = 'mat-bab3' } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();

  const module = useMemo(
    () => gameService.getPracticeModuleById(moduleId) ?? gameService.getPracticeModules()[0],
    [moduleId]
  );
  const questions = useMemo(
    () => gameService.getQuestionsByIds(module.questionIds),
    [module]
  );

  const initialIdx =
    module.completedQuestions > 0 && module.completedQuestions < questions.length
      ? module.completedQuestions
      : 0;

  const [index, setIndex] = useState(initialIdx);
  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQuestion = questions[index];

  const handleChoose = (key: OptionKey) => {
    if (selectedKey !== null || !currentQuestion) return;
    setSelectedKey(key);
    if (key === currentQuestion.correctKey) {
      setCorrectCount((c) => c + 1);
    }
    gameService.savePracticeProgress(module.id, index + 1);
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedKey(null);
    } else {
      const earned = correctCount * 25 + 20;
      gameService.recordSessionResult(earned, correctCount, questions.length);
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelectedKey(null);
    setCorrectCount(0);
    setFinished(false);
  };

  if (!currentQuestion) return null;

  const progressPct = ((index + 1) / questions.length) * 100;
  const isCorrect = selectedKey === currentQuestion.correctKey;

  return (
    <MobileShell theme="dark">
      <div className="flex-1 flex flex-col px-4 pt-4 pb-6">
        <header className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate('/latihan')}
              className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-white"
              aria-label="Kembali ke Latihan"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="text-center min-w-0">
              <p className="font-display font-bold text-sm text-white truncate">
                {finished ? 'Latihan Selesai!' : `Soal ${index + 1} / ${questions.length}`}
              </p>
              <p className="text-[11px] text-slate-300 truncate">{module.title}</p>
            </div>
            <div className="w-11" />
          </div>

          {!finished && (
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5EEAD4] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </header>

        {!finished ? (
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 flex-1 flex flex-col space-y-4"
          >
            <QuestionCard
              questionText={currentQuestion.text}
              subject={currentQuestion.subject}
              bloom={currentQuestion.bloom}
              showTimer={false}
              variant="dark"
            />

            <div className="grid grid-cols-2 gap-3">
              {currentQuestion.options.map((opt) => {
                const isPicked = selectedKey === opt.key;
                let reveal: 'idle' | 'correct' | 'wrong' | 'dimmed' = 'idle';
                if (selectedKey !== null) {
                  if (opt.key === currentQuestion.correctKey) reveal = 'correct';
                  else if (isPicked) reveal = 'wrong';
                  else reveal = 'dimmed';
                }

                return (
                  <AnswerButton
                    key={opt.key}
                    optionKey={opt.key}
                    text={opt.text}
                    disabled={selectedKey !== null}
                    selected={isPicked}
                    revealState={reveal}
                    onClick={() => handleChoose(opt.key)}
                  />
                );
              })}
            </div>

            {selectedKey !== null && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3 pt-1"
              >
                <div
                  className={`rounded-2xl p-4 flex items-center gap-2.5 text-[#0F0F2E] ${
                    isCorrect ? 'bg-[#5EEAD4]' : 'bg-[#F9A8D4]'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-800 shrink-0" />
                  )}
                  <span className="font-display font-bold text-sm">
                    {isCorrect
                      ? 'Benar! Jawabanmu tepat.'
                      : `Kurang tepat. Kunci: ${currentQuestion.correctKey}`}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#16163F] border border-white/10 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#A5B4FC] mb-1.5">
                    <Lightbulb className="w-4 h-4" />
                    <span>Pembahasan</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full min-h-[50px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-sm"
                >
                  {index + 1 < questions.length ? 'Soal berikutnya' : 'Selesaikan latihan'}
                </button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-8 flex-1 flex flex-col justify-between"
          >
            <div className="rounded-3xl bg-[#2F5FE8] p-6 text-center shadow-xl">
              <div className="w-16 h-16 rounded-2xl bg-white/15 mx-auto flex items-center justify-center text-[#FACC15]">
                <Trophy className="w-8 h-8" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-white">
                Latihan Tuntas!
              </h2>
              <p className="mt-1 text-xs text-blue-100">{module.title}</p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/15 p-3">
                  <p className="text-[11px] text-blue-100">Jawaban benar</p>
                  <p className="font-display text-xl font-extrabold tabular-nums">
                    {correctCount}/{questions.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/15 p-3">
                  <p className="text-[11px] text-blue-100">Bonus poin</p>
                  <p className="font-display text-xl font-extrabold text-[#5EEAD4] tabular-nums">
                    +{correctCount * 25 + 20}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4">
              <button
                type="button"
                onClick={handleRestart}
                className="min-h-[48px] rounded-2xl bg-white/10 hover:bg-white/15 text-white font-display font-bold text-sm flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                Ulangi
              </button>
              <button
                type="button"
                onClick={() => navigate('/latihan')}
                className="min-h-[48px] rounded-2xl bg-[#F97316] hover:bg-[#EA580C] text-white font-display font-bold text-sm"
              >
                Daftar latihan
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </MobileShell>
  );
};
