import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, ChevronLeft, Lightbulb, X, XCircle } from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { audioManager } from '../services/audioManager';
import { gameService } from '../services/gameService';
import type { BloomLevel, ConfidenceLevel, OptionKey, Question } from '../types';

interface QuestionRecord {
  question: Question;
  questionNumber: number;
  selectedKey: OptionKey;
  isCorrect: boolean;
  confidence: ConfidenceLevel | null;
}

const CONFIDENCE_OPTIONS: readonly ConfidenceLevel[] = ['Ragu', 'Cukup yakin', 'Yakin'];

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(5, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} dtk`;
  return `${mins} mnt ${secs} dtk`;
}

function getHintText(q: Question): string {
  if (q.hint) return q.hint;
  const firstSentence = q.explanation.split(/[.→]/)[0]?.trim();
  if (firstSentence && firstSentence.length > 10) {
    return `Petunjuk (${q.subject} · Level ${q.bloom}): ${firstSentence}.`;
  }
  return `Baca kembali kata kunci pada soal ${q.subject} (${q.chapter}) level ${q.bloom}, lalu eliminasi pilihan yang tidak sesuai.`;
}

function getBloomBand(bloom: BloomLevel): 'C1–C2' | 'C3' | 'C4' {
  if (bloom === 'C1' || bloom === 'C2') return 'C1–C2';
  if (bloom === 'C3') return 'C3';
  return 'C4';
}

export const LatihanPlayPage: React.FC = () => {
  const { moduleId = 'mat-bab3' } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();

  const module = useMemo(
    () => gameService.getPracticeModuleById(moduleId) ?? gameService.getPracticeModules()[0],
    [moduleId]
  );
  const allQuestions = useMemo(
    () => gameService.getQuestionsByIds(module.questionIds),
    [module]
  );
  const student = useMemo(() => gameService.getStudentProfile(), []);

  const [activeQuestions, setActiveQuestions] = useState<Question[]>(allQuestions);
  const [index, setIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(null);
  const [confidence, setConfidence] = useState<ConfidenceLevel | null>(null);
  const [checked, setChecked] = useState(false);
  const [records, setRecords] = useState<QuestionRecord[]>([]);
  const [finished, setFinished] = useState(false);

  const [hintModalOpen, setHintModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [focusedReviewIndex, setFocusedReviewIndex] = useState<number | null>(null);

  const startedAtRef = useRef<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    void audioManager.playBgm(finished ? 'result' : 'quiz');
  }, [finished]);

  const currentQuestion = activeQuestions[index];
  if (!currentQuestion) return null;

  const moduleTitle = module.shortTitle ?? module.title;

  const handleSelectOption = (key: OptionKey) => {
    if (checked) return;
    audioManager.playSfx('select');
    setSelectedKey(key);
  };

  const handleCheckAnswer = () => {
    if (!selectedKey || checked) return;
    const isCorrect = selectedKey === currentQuestion.correctKey;
    audioManager.playSfx(isCorrect ? 'correct' : 'wrong');

    const rec: QuestionRecord = {
      question: currentQuestion,
      questionNumber: index + 1,
      selectedKey,
      isCorrect,
      confidence,
    };
    setRecords((prev) => [...prev, rec]);
    setChecked(true);
    gameService.savePracticeProgress(module.id, Math.min(module.totalQuestions, index + 1));
  };

  const handleNext = () => {
    audioManager.playSfx('click');
    if (index + 1 < activeQuestions.length) {
      setIndex((i) => i + 1);
      setSelectedKey(null);
      setConfidence(null);
      setChecked(false);
    } else {
      const duration = Math.round((Date.now() - startedAtRef.current) / 1000);
      setElapsedSec(duration);

      const finalCorrect = records.filter((r) => r.isCorrect).length;
      const scorePct = Math.round((finalCorrect / Math.max(1, activeQuestions.length)) * 100);
      const earned = finalCorrect * 20;
      gameService.savePracticeScore(module.id, scorePct);
      gameService.recordSessionResult(earned, finalCorrect, activeQuestions.length);
      setFinished(true);
      audioManager.playAchievement(scorePct >= 80);
    }
  };

  const handleRetryWrong = () => {
    audioManager.playSfx('click');
    const wrongQuestions = records.filter((r) => !r.isCorrect).map((r) => r.question);
    const nextList = wrongQuestions.length > 0 ? wrongQuestions : allQuestions;
    startedAtRef.current = Date.now();
    setActiveQuestions(nextList);
    setIndex(0);
    setSelectedKey(null);
    setConfidence(null);
    setChecked(false);
    setRecords([]);
    setFinished(false);
  };

  // --- RESULT SCREEN (Reference 3: Hasil latihan) ---
  if (finished) {
    const total = records.length || activeQuestions.length;
    const correctCount = records.filter((r) => r.isCorrect).length;
    const wrongRecords = records.filter((r) => !r.isCorrect);
    const scorePct = Math.round((correctCount / Math.max(1, total)) * 100);
    const pointsEarned = correctCount * 20;

    const ringSize = 84;
    const strokeWidth = 8;
    const radius = (ringSize - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (scorePct / 100) * circumference;

    const greeting =
      scorePct >= 90
        ? `Luar biasa, ${student.nickname}!`
        : scorePct >= 60
          ? `Bagus, ${student.nickname}!`
          : `Semangat, ${student.nickname}!`;

    const bands: Array<'C1–C2' | 'C3' | 'C4'> = ['C1–C2', 'C3', 'C4'];
    const bloomStats = bands.flatMap((band) => {
      const items = records.filter((r) => getBloomBand(r.question.bloom) === band);
      if (items.length === 0) return [];
      const ok = items.filter((r) => r.isCorrect).length;
      const pct = Math.round((ok / items.length) * 100);
      const barColor =
        pct >= 75 ? 'bg-teal-500' : pct >= 55 ? 'bg-[#315FE5]' : 'bg-[#F97316]';
      return [{ band, pct, barColor }];
    });

    const confidentWrong = wrongRecords.filter((r) => r.confidence === 'Yakin');
    const formatNumList = (list: QuestionRecord[]) => {
      const nums = list.map((r) => r.questionNumber);
      if (nums.length === 1) return `nomor ${nums[0]}`;
      if (nums.length === 2) return `nomor ${nums[0]} dan ${nums[1]}`;
      return `nomor ${nums.slice(0, -1).join(', ')}, dan ${nums[nums.length - 1]}`;
    };

    const evaluationText =
      confidentWrong.length > 0
        ? `Kamu yakin di ${confidentWrong.length} soal yang ternyata salah. Coba bahas ulang soal ${formatNumList(confidentWrong)} sebelum lanjut.`
        : wrongRecords.length > 0
          ? `Ada ${wrongRecords.length} soal yang masih perlu diperbaiki (${formatNumList(wrongRecords)}). Yuk ulangi atau lihat pembahasannya.`
          : `Hebat! Seluruh ${total} soal terjawab benar. Pemahamanmu pada materi ${moduleTitle} sudah sangat baik.`;

    const visibleReviewList =
      focusedReviewIndex !== null
        ? records.filter((_, idx) => idx === focusedReviewIndex)
        : records;

    return (
      <MobileShell theme="light">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="flex-1 flex flex-col px-4 pt-4 pb-7 space-y-4"
        >
          {/* Header */}
          <header className="flex items-center justify-between">
            <h1 className="font-display text-lg font-extrabold text-slate-900">
              Hasil latihan
            </h1>
            <button
              type="button"
              onClick={() => {
                audioManager.playSfx('click');
                navigate('/latihan');
              }}
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
              aria-label="Tutup hasil latihan"
            >
              <X className="w-4 h-4" />
            </button>
          </header>

          {/* Hero Score Card */}
          <section className="rounded-[20px] bg-[#315FE5] text-white p-4.5 shadow-[0_10px_26px_rgba(49,95,229,0.28)] flex items-center gap-4">
            <div className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center">
              <svg width={ringSize} height={ringSize} className="-rotate-90">
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  stroke="rgba(255,255,255,0.24)"
                  strokeWidth={strokeWidth}
                  fill="none"
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  stroke="#BFDBFE"
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <span className="absolute font-display text-2xl font-extrabold tabular-nums">
                {scorePct}
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <h2 className="font-display text-xl font-extrabold leading-tight">
                {greeting}
              </h2>
              <p className="text-xs text-blue-100 font-medium">
                {moduleTitle} · {correctCount} dari {total} benar
              </p>
              <p className="text-xs text-blue-100/95 font-semibold tabular-nums pt-0.5">
                {formatDuration(elapsedSec)} · +{pointsEarned} poin
              </p>
            </div>
          </section>

          {/* Per Level Berpikir */}
          <section className="rounded-2xl bg-white border border-slate-200/85 p-4 space-y-3 shadow-[0_3px_10px_rgba(15,23,42,0.03)]">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Per level berpikir
            </h3>
            <div className="space-y-2.5">
              {bloomStats.map((item) => (
                <div key={item.band} className="flex items-center gap-3">
                  <span className="w-11 text-xs font-semibold text-slate-600 shrink-0">
                    {item.band}
                  </span>
                  <div className="h-[7px] flex-1 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.barColor}`}
                      style={{ width: `${Math.max(6, item.pct)}%` }}
                    />
                  </div>
                  <span className="w-9 text-right text-xs font-bold text-slate-800 tabular-nums shrink-0">
                    {item.pct}%
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Evaluation Recommendation Card */}
          <section className="rounded-2xl bg-[#FFF7ED] border border-orange-200/80 p-3.5 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-950 leading-relaxed">{evaluationText}</p>
          </section>

          {/* Jawabanmu Grid */}
          <section className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-slate-900">Jawabanmu</h3>
            <div className="grid grid-cols-5 gap-2">
              {records.map((rec, idx) => (
                <button
                  key={`${rec.question.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('click');
                    setFocusedReviewIndex(idx);
                    setReviewModalOpen(true);
                  }}
                  className={`h-11 rounded-xl font-display font-extrabold text-sm tabular-nums transition-transform active:scale-95 cursor-pointer ${
                    rec.isCorrect
                      ? 'bg-[#CCFBF1] text-[#0F766E] hover:bg-[#99F6E4]'
                      : 'bg-[#FFE4E6] text-[#BE123C] hover:bg-[#FECDD3]'
                  }`}
                >
                  {rec.questionNumber}
                </button>
              ))}
            </div>
          </section>

          {/* Bottom Action Buttons */}
          <div className="mt-auto pt-2 space-y-2.5">
            <button
              type="button"
              onClick={handleRetryWrong}
              className="w-full min-h-[46px] rounded-xl bg-[#315FE5] hover:bg-[#244BC5] text-white font-display font-bold text-sm transition-transform active:scale-[0.99] cursor-pointer"
            >
              {wrongRecords.length > 0
                ? `Ulangi ${wrongRecords.length} soal yang salah`
                : 'Ulangi latihan'}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('click');
                  setFocusedReviewIndex(null);
                  setReviewModalOpen(true);
                }}
                className="min-h-[44px] rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-display font-bold text-xs cursor-pointer"
              >
                Lihat pembahasan
              </button>
              <button
                type="button"
                onClick={() => {
                  audioManager.playSfx('click');
                  navigate('/peringkat');
                }}
                className="min-h-[44px] rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-display font-bold text-xs cursor-pointer"
              >
                Peringkat
              </button>
            </div>
          </div>
        </motion.div>

        {/* Pembahasan Modal */}
        {reviewModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-[430px] max-h-[82dvh] rounded-t-3xl sm:rounded-3xl bg-[#F4F6FB] p-4 flex flex-col gap-3 shadow-2xl">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-slate-900">
                  {focusedReviewIndex !== null
                    ? `Pembahasan Soal ${focusedReviewIndex + 1}`
                    : 'Pembahasan Lengkap'}
                </h2>
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto space-y-2.5 pr-0.5">
                {visibleReviewList.map((rec, i) => (
                  <div
                    key={`${rec.question.id}-rev-${i}`}
                    className="rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#315FE5]">
                        Soal {rec.questionNumber} · {rec.question.bloom}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          rec.isCorrect
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {rec.isCorrect ? 'Benar' : 'Salah'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 leading-snug">
                      {rec.question.text}
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      Jawabanmu: {rec.selectedKey} · Kunci: {rec.question.correctKey}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {rec.question.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </MobileShell>
    );
  }

  // --- QUESTION SOLVING SCREEN (Reference 2) ---
  const isCorrect = selectedKey === currentQuestion.correctKey;

  return (
    <MobileShell theme="light">
      <div className="flex-1 flex flex-col">
        <div className="flex-1 px-4 pt-4 pb-5 space-y-4">
          {/* Header */}
          <header className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                audioManager.playSfx('click');
                navigate('/latihan');
              }}
              className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-800 hover:bg-slate-50 shrink-0 cursor-pointer"
              aria-label="Kembali ke Latihan"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-sm font-bold text-slate-900 truncate">
                {moduleTitle}
              </h1>
              <p className="text-xs text-slate-500">
                Soal {index + 1} dari {activeQuestions.length} · level {currentQuestion.bloom}
              </p>
            </div>
          </header>

          {/* Segmented Progress Bar */}
          <div className="flex items-center gap-1.5" aria-label="Progres soal">
            {activeQuestions.map((q, i) => {
              const barClass =
                i < index
                  ? 'bg-[#315FE5]'
                  : i === index
                    ? 'bg-teal-500'
                    : 'bg-slate-200';
              return (
                <div
                  key={q.id}
                  className={`h-[5px] flex-1 rounded-full transition-colors ${barClass}`}
                />
              );
            })}
          </div>

          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* White Question Card */}
            <div className="rounded-2xl bg-white border border-slate-200/85 p-4.5 shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
              <p className="font-display text-[17px] leading-[1.48] font-bold text-slate-900">
                {currentQuestion.text}
              </p>
            </div>

            {/* Stacked A/B/C/D Answer Cards */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedKey === opt.key;
                const isKey = opt.key === currentQuestion.correctKey;

                let cardClass =
                  'bg-white border border-slate-200 hover:border-slate-300 text-slate-900';
                let badgeClass = 'bg-slate-100 text-slate-600';

                if (!checked && isSelected) {
                  cardClass = 'bg-[#EFF4FF] border-2 border-[#315FE5] text-slate-900';
                  badgeClass = 'bg-[#315FE5] text-white';
                } else if (checked) {
                  if (isKey) {
                    cardClass = 'bg-emerald-50 border-2 border-emerald-500 text-slate-900';
                    badgeClass = 'bg-emerald-500 text-white';
                  } else if (isSelected) {
                    cardClass = 'bg-rose-50 border-2 border-rose-500 text-slate-900';
                    badgeClass = 'bg-rose-500 text-white';
                  }
                }

                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={checked}
                    onClick={() => handleSelectOption(opt.key)}
                    className={`w-full min-h-[54px] rounded-[14px] px-3.5 py-3 flex items-center gap-3 text-left transition-all active:scale-[0.99] cursor-pointer disabled:cursor-default ${cardClass}`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg font-display font-bold text-xs flex items-center justify-center shrink-0 transition-colors ${badgeClass}`}
                    >
                      {opt.key}
                    </span>
                    <span className="flex-1 text-sm font-semibold leading-snug">
                      {opt.text}
                    </span>
                    {checked && isKey && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    {checked && isSelected && !isKey && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Confidence Selector */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-medium text-slate-500">
                Seberapa yakin dengan jawabanmu?
              </p>
              <div className="grid grid-cols-3 gap-2">
                {CONFIDENCE_OPTIONS.map((level) => {
                  const active = confidence === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      disabled={checked}
                      onClick={() => {
                        audioManager.playSfx('select');
                        setConfidence(level);
                      }}
                      className={`min-h-[38px] rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:cursor-default ${
                        active
                          ? 'bg-[#EFF4FF] border border-[#315FE5] text-[#315FE5] font-bold'
                          : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inline Checked Explanation */}
            {checked && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-4 border space-y-1 ${
                  isCorrect
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-rose-50 border-rose-200'
                }`}
              >
                <p
                  className={`font-display text-xs font-bold ${
                    isCorrect ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {isCorrect
                    ? 'Benar! Jawabanmu tepat.'
                    : `Kurang tepat. Jawaban benar: ${currentQuestion.correctKey}`}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Sticky Bottom Bar */}
        <div className="sticky bottom-0 px-4 py-3 bg-[#F4F6FB]/95 backdrop-blur-sm border-t border-slate-200/80 grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('click');
              setHintModalOpen(true);
            }}
            className="min-h-[46px] rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-display font-bold text-xs cursor-pointer"
          >
            Petunjuk
          </button>

          {!checked ? (
            <button
              type="button"
              disabled={!selectedKey}
              onClick={handleCheckAnswer}
              className={`col-span-2 min-h-[46px] rounded-xl font-display font-bold text-sm transition-colors ${
                selectedKey
                  ? 'bg-[#315FE5] hover:bg-[#244BC5] text-white cursor-pointer'
                  : 'bg-[#D5DEEE] text-slate-500 cursor-not-allowed'
              }`}
            >
              Periksa jawaban
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="col-span-2 min-h-[46px] rounded-xl bg-[#315FE5] hover:bg-[#244BC5] text-white font-display font-bold text-sm cursor-pointer"
            >
              {index + 1 < activeQuestions.length
                ? 'Soal berikutnya'
                : 'Lihat hasil latihan'}
            </button>
          )}
        </div>
      </div>

      {/* Hint Modal */}
      {hintModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xs rounded-2xl bg-white p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <h2 className="font-display font-bold text-sm text-slate-900">
                  Petunjuk Soal
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setHintModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {getHintText(currentQuestion)}
            </p>
            <button
              type="button"
              onClick={() => setHintModalOpen(false)}
              className="w-full min-h-[42px] rounded-xl bg-[#315FE5] text-white font-display font-bold text-xs cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </MobileShell>
  );
};
