import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, ChevronLeft, Lightbulb, X, XCircle } from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { ApiError, getStoredSiswa, mobileApi } from '../services/api';
import { audioManager } from '../services/audioManager';
import type {
  ApiHasilLatihanResponse,
  ApiJawabLatihanResponse,
  ApiSoalSiswa,
  ApiYakin,
  ConfidenceLevel,
} from '../types';

interface QuestionRecord {
  soal: ApiSoalSiswa;
  questionNumber: number;
  selectedOpsiId: number | null;
  selectedLabel: string;
  isianText: string;
  result: ApiJawabLatihanResponse;
  confidence: ConfidenceLevel | null;
}

const CONFIDENCE_MAP: Record<ConfidenceLevel, ApiYakin> = {
  Ragu: 'ragu',
  'Cukup yakin': 'cukup',
  Yakin: 'yakin',
};
const CONFIDENCE_OPTIONS: readonly ConfidenceLevel[] = ['Ragu', 'Cukup yakin', 'Yakin'];

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(1, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} dtk`;
  return `${mins} mnt ${secs} dtk`;
}

export const LatihanPlayPage: React.FC = () => {
  const { moduleId } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();
  const kuisId = Number(moduleId);
  const siswa = getStoredSiswa();
  const firstName = siswa?.nama.split(' ')[0] ?? 'Kamu';

  const [percobaanId, setPercobaanId] = useState<number | null>(null);
  const [kuisJudul, setKuisJudul] = useState('Latihan');
  const [questions, setQuestions] = useState<ApiSoalSiswa[]>([]);
  const [index, setIndex] = useState(0);
  const [selectedOpsiId, setSelectedOpsiId] = useState<number | null>(null);
  const [isianInput, setIsianInput] = useState('');
  const [confidence, setConfidence] = useState<ConfidenceLevel | null>(null);
  const [currentResult, setCurrentResult] = useState<ApiJawabLatihanResponse | null>(null);
  const [records, setRecords] = useState<QuestionRecord[]>([]);
  const [hasil, setHasil] = useState<ApiHasilLatihanResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hintModalOpen, setHintModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [focusedReviewIndex, setFocusedReviewIndex] = useState<number | null>(null);

  const startedAtRef = useRef<number>(Date.now());
  const questionStartRef = useRef<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);

  const startAttempt = useCallback(async () => {
    if (!Number.isInteger(kuisId) || kuisId <= 0) {
      setError('ID kuis tidak valid.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await mobileApi.mulaiLatihan(kuisId);
      setPercobaanId(data.percobaanId);
      setKuisJudul(data.kuisJudul);
      setQuestions(data.soal);
      setIndex(0);
      setSelectedOpsiId(null);
      setIsianInput('');
      setConfidence(null);
      setCurrentResult(null);
      setRecords([]);
      setHasil(null);
      startedAtRef.current = Date.now();
      questionStartRef.current = Date.now();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memulai latihan.');
    } finally {
      setLoading(false);
    }
  }, [kuisId]);

  useEffect(() => {
    void startAttempt();
  }, [startAttempt]);

  useEffect(() => {
    void audioManager.playBgm(hasil ? 'result' : 'quiz');
  }, [hasil]);

  const currentQuestion = questions[index];

  const handleCheckAnswer = async () => {
    if (!percobaanId || !currentQuestion || currentResult || submitting) return;
    const isIsian = currentQuestion.tipe === 'isian';
    if (!isIsian && selectedOpsiId === null) return;
    if (isIsian && !isianInput.trim()) return;

    const waktuMs = Math.max(0, Math.round(Date.now() - questionStartRef.current));
    setSubmitting(true);
    setError(null);

    try {
      const res = await mobileApi.jawabLatihan(percobaanId, {
        soalId: currentQuestion.id,
        opsiId: isIsian ? undefined : selectedOpsiId ?? undefined,
        isian: isIsian ? isianInput.trim() : undefined,
        waktuMs,
        yakin: confidence ? CONFIDENCE_MAP[confidence] : undefined,
      });

      audioManager.playSfx(res.benar ? 'correct' : 'wrong');
      setCurrentResult(res);

      const chosenOpsi = currentQuestion.opsi.find((o) => o.id === selectedOpsiId);
      const selectedLabel = isIsian
        ? isianInput.trim()
        : chosenOpsi
          ? `${chosenOpsi.huruf}. ${chosenOpsi.teks}`
          : '-';

      setRecords((prev) => [
        ...prev,
        {
          soal: currentQuestion,
          questionNumber: index + 1,
          selectedOpsiId,
          selectedLabel,
          isianText: isianInput.trim(),
          result: res,
          confidence,
        },
      ]);
    } catch (err) {
      audioManager.playSfx('error');
      setError(err instanceof ApiError ? err.message : 'Gagal mengirim jawaban.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    audioManager.playSfx('click');
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedOpsiId(null);
      setIsianInput('');
      setConfidence(null);
      setCurrentResult(null);
      setError(null);
      questionStartRef.current = Date.now();
      return;
    }

    if (!percobaanId) return;
    setSubmitting(true);
    try {
      const summary = await mobileApi.hasilLatihan(percobaanId);
      setElapsedSec(Math.round((Date.now() - startedAtRef.current) / 1000));
      setHasil(summary);
      audioManager.playAchievement(summary.akurasi >= 80);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat hasil latihan.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <MobileShell theme="light">
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2">
          <p className="font-display font-bold text-slate-900">Menyiapkan soal latihan…</p>
          <p className="text-xs text-slate-500">Mengambil soal dari server DOLAN</p>
        </div>
      </MobileShell>
    );
  }

  if (error && questions.length === 0) {
    return (
      <MobileShell theme="light">
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-rose-500" />
          <p className="text-sm font-semibold text-slate-800">{error}</p>
          <button
            type="button"
            onClick={() => navigate('/latihan')}
            className="px-5 py-2.5 rounded-xl bg-[#315FE5] text-white font-display font-bold text-xs cursor-pointer"
          >
            Kembali ke Latihan
          </button>
        </div>
      </MobileShell>
    );
  }

  // --- RESULT SCREEN ---
  if (hasil) {
    const scorePct = hasil.akurasi;
    const ringSize = 84;
    const strokeWidth = 8;
    const radius = (ringSize - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (scorePct / 100) * circumference;

    const greeting =
      scorePct >= 90
        ? `Luar biasa, ${firstName}!`
        : scorePct >= 60
          ? `Bagus, ${firstName}!`
          : `Semangat, ${firstName}!`;

    const wrongRecords = records.filter((r) => !r.result.benar);
    const confidentWrong = wrongRecords.filter((r) => r.confidence === 'Yakin');
    const evaluationText =
      confidentWrong.length > 0
        ? `Kamu yakin di ${confidentWrong.length} soal yang ternyata salah. Coba baca kembali pembahasannya sebelum mengulang.`
        : wrongRecords.length > 0
          ? `Ada ${wrongRecords.length} soal yang masih perlu diperbaiki (nomor ${hasil.nomorSalah.join(', ')}). Yuk ulangi atau lihat pembahasannya.`
          : `Hebat! Seluruh ${hasil.jumlahSoal} soal terjawab benar.`;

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
          <header className="flex items-center justify-between">
            <h1 className="font-display text-lg font-extrabold text-slate-900">Hasil latihan</h1>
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
                {scorePct}%
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <h2 className="font-display text-xl font-extrabold leading-tight">{greeting}</h2>
              <p className="text-xs text-blue-100 font-medium">
                {kuisJudul} · {hasil.jumlahBenar} dari {hasil.jumlahSoal} benar
              </p>
              <p className="text-xs text-blue-100/95 font-semibold tabular-nums pt-0.5">
                {formatDuration(elapsedSec)} · +{hasil.skor} poin
              </p>
            </div>
          </section>

          {/* Per Level Bloom */}
          <section className="rounded-2xl bg-white border border-slate-200/85 p-4 space-y-3 shadow-[0_3px_10px_rgba(15,23,42,0.03)]">
            <h3 className="font-display text-sm font-bold text-slate-900">Per level berpikir</h3>
            <div className="space-y-2.5">
              {Object.entries(hasil.akurasiBloom).map(([bloom, pct]) => {
                const barColor =
                  pct >= 75 ? 'bg-teal-500' : pct >= 55 ? 'bg-[#315FE5]' : 'bg-[#F97316]';
                return (
                  <div key={bloom} className="flex items-center gap-3">
                    <span className="w-11 text-xs font-semibold text-slate-600 shrink-0">
                      {bloom}
                    </span>
                    <div className="h-[7px] flex-1 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-xs font-bold text-slate-800 tabular-nums shrink-0">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-[#FFF7ED] border border-orange-200/80 p-3.5 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-950 leading-relaxed">{evaluationText}</p>
          </section>

          <section className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-slate-900">Jawabanmu</h3>
            <div className="grid grid-cols-5 gap-2">
              {records.map((rec, idx) => (
                <button
                  key={`${rec.soal.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('click');
                    setFocusedReviewIndex(idx);
                    setReviewModalOpen(true);
                  }}
                  className={`h-11 rounded-xl font-display font-extrabold text-sm tabular-nums transition-transform active:scale-95 cursor-pointer ${
                    rec.result.benar
                      ? 'bg-[#CCFBF1] text-[#0F766E] hover:bg-[#99F6E4]'
                      : 'bg-[#FFE4E6] text-[#BE123C] hover:bg-[#FECDD3]'
                  }`}
                >
                  {rec.questionNumber}
                </button>
              ))}
            </div>
          </section>

          <div className="mt-auto pt-2 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                audioManager.playSfx('click');
                void startAttempt();
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#315FE5] hover:bg-[#244BC5] text-white font-display font-bold text-sm transition-transform active:scale-[0.99] cursor-pointer"
            >
              Ulangi latihan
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
                    key={`${rec.soal.id}-rev-${i}`}
                    className="rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#315FE5]">
                        Soal {rec.questionNumber} · {rec.soal.bloom}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          rec.result.benar
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {rec.result.benar ? 'Benar' : 'Salah'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 leading-snug">
                      {rec.soal.teks}
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      Jawabanmu: {rec.selectedLabel} · Kunci:{' '}
                      {rec.result.kunciHuruf
                        ? `${rec.result.kunciHuruf}. ${rec.result.kunciTeks}`
                        : rec.result.kunciTeks}
                    </p>
                    {rec.result.pembahasan && (
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {rec.result.pembahasan}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </MobileShell>
    );
  }

  if (!currentQuestion) return null;
  const checked = Boolean(currentResult);
  const isIsian = currentQuestion.tipe === 'isian';
  const canCheck = isIsian ? Boolean(isianInput.trim()) : selectedOpsiId !== null;

  return (
    <MobileShell theme="light">
      <div className="flex-1 flex flex-col">
        <div className="flex-1 px-4 pt-4 pb-5 space-y-4">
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
                {kuisJudul}
              </h1>
              <p className="text-xs text-slate-500">
                Soal {index + 1} dari {questions.length} · level {currentQuestion.bloom}
              </p>
            </div>
          </header>

          {/* Segmented Progress Bar */}
          <div className="flex items-center gap-1.5" aria-label="Progres soal">
            {questions.map((q, i) => {
              const barClass =
                i < index ? 'bg-[#315FE5]' : i === index ? 'bg-teal-500' : 'bg-slate-200';
              return (
                <div
                  key={q.id}
                  className={`h-[5px] flex-1 rounded-full transition-colors ${barClass}`}
                />
              );
            })}
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="rounded-2xl bg-white border border-slate-200/85 p-4.5 shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
              <p className="font-display text-[17px] leading-[1.48] font-bold text-slate-900">
                {currentQuestion.teks}
              </p>
            </div>

            {isIsian ? (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-600">
                  Ketik jawaban singkatmu:
                </label>
                <input
                  type="text"
                  disabled={checked}
                  placeholder="Tulis jawaban di sini…"
                  value={isianInput}
                  onChange={(e) => setIsianInput(e.target.value)}
                  className="w-full min-h-[54px] rounded-[14px] bg-white border-2 border-slate-200 focus:border-[#315FE5] focus:outline-none px-4 text-sm font-semibold text-slate-900 disabled:bg-slate-50"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                {currentQuestion.opsi.map((opt) => {
                  const isSelected = selectedOpsiId === opt.id;
                  const isKey = checked && currentResult?.kunciHuruf === opt.huruf;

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
                      key={opt.id}
                      type="button"
                      disabled={checked}
                      onClick={() => {
                        if (checked) return;
                        audioManager.playSfx('select');
                        setSelectedOpsiId(opt.id);
                      }}
                      className={`w-full min-h-[54px] rounded-[14px] px-3.5 py-3 flex items-center gap-3 text-left transition-all active:scale-[0.99] cursor-pointer disabled:cursor-default ${cardClass}`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg font-display font-bold text-xs flex items-center justify-center shrink-0 transition-colors ${badgeClass}`}
                      >
                        {opt.huruf}
                      </span>
                      <span className="flex-1 text-sm font-semibold leading-snug">{opt.teks}</span>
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
            )}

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

            {currentResult && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-4 border space-y-1 ${
                  currentResult.benar
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-rose-50 border-rose-200'
                }`}
              >
                <p
                  className={`font-display text-xs font-bold ${
                    currentResult.benar ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {currentResult.benar
                    ? `Benar! +${currentResult.poin} poin`
                    : `Kurang tepat. Jawaban benar: ${
                        currentResult.kunciHuruf
                          ? `${currentResult.kunciHuruf}. ${currentResult.kunciTeks}`
                          : currentResult.kunciTeks
                      }`}
                </p>
                {currentResult.pembahasan && (
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {currentResult.pembahasan}
                  </p>
                )}
              </motion.div>
            )}
          </motion.div>
        </div>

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
              disabled={!canCheck || submitting}
              onClick={() => void handleCheckAnswer()}
              className={`col-span-2 min-h-[46px] rounded-xl font-display font-bold text-sm transition-colors ${
                canCheck && !submitting
                  ? 'bg-[#315FE5] hover:bg-[#244BC5] text-white cursor-pointer'
                  : 'bg-[#D5DEEE] text-slate-500 cursor-not-allowed'
              }`}
            >
              {submitting ? 'Memeriksa…' : 'Periksa jawaban'}
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleNext()}
              className="col-span-2 min-h-[46px] rounded-xl bg-[#315FE5] hover:bg-[#244BC5] text-white font-display font-bold text-sm cursor-pointer"
            >
              {index + 1 < questions.length ? 'Soal berikutnya' : 'Lihat hasil latihan'}
            </button>
          )}
        </div>
      </div>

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
                <h2 className="font-display font-bold text-sm text-slate-900">Petunjuk Soal</h2>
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
              Soal ini berada di level berpikir {currentQuestion.bloom} dengan estimasi waktu{' '}
              {currentQuestion.durasiDetik} detik. Cermati kata kunci pada soal sebelum memilih jawaban.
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
