import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react-native';
import { AnswerButton } from '../components/AnswerButton';
import { QuestionCard } from '../components/QuestionCard';
import { gameService } from '../services/gameService';
import type { OptionKey, Question, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SpeedClash'>;
type Phase = 'question' | 'result' | 'summary';

interface AnswerRecord {
  questionId: string;
  selectedKey: OptionKey | null;
  isCorrect: boolean;
  pointsEarned: number;
  responseSec: number;
}

export const SpeedClashScreen: React.FC<Props> = ({ navigation, route }) => {
  const roomCode = route.params?.roomCode ?? '482913';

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
    if (phase === 'question' && currentQuestion) {
      setSecondsLeft(currentQuestion.durationSec);
      setSelectedKey(null);
    }
  }, [currentIndex, phase, currentQuestion]);

  useEffect(() => {
    if (phase !== 'question' || !currentQuestion) return;

    if (secondsLeft <= 0) {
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

    const timerId = setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timerId);
  }, [phase, secondsLeft, currentQuestion]);

  const handleSelectOption = (key: OptionKey) => {
    if (phase !== 'question' || selectedKey !== null || !currentQuestion) return;

    setSelectedKey(key);
    const totalDur = currentQuestion.durationSec;
    const elapsed = Math.max(1, totalDur - secondsLeft);
    const isCorrect = key === currentQuestion.correctKey;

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

    setTimeout(() => {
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
  const progressPct = ((currentIndex + 1) / Math.max(1, questions.length)) * 100;
  const updatedLeaderboard = useMemo(() => gameService.getLeaderboard(), [phase, sessionPoints]);
  const estimatedRank = useMemo(() => {
    const idx = updatedLeaderboard.findIndex((entry) => entry.points <= liveTotalPoints);
    return idx >= 0 ? idx + 1 : student.rank;
  }, [updatedLeaderboard, liveTotalPoints, student.rank]);

  if (!currentQuestion) return null;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => navigation.navigate('MainTabs', { screen: 'Beranda' })}
              style={styles.backBtn}
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </Pressable>

            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>
                {phase === 'summary'
                  ? 'Skor Akhir Speed Clash'
                  : `Soal ${currentIndex + 1} / ${questions.length}`}
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {room.subject} · {room.chapter}
              </Text>
            </View>

            <View style={styles.scorePill}>
              <Text style={styles.scorePillText}>
                {student.nickname} · {liveTotalPoints} poin
              </Text>
            </View>
          </View>

          {phase !== 'summary' ? (
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>
          ) : null}
        </View>

        {/* PHASE 1: QUESTION */}
        {phase === 'question' ? (
          <View style={styles.phaseWrap}>
            <QuestionCard
              questionText={currentQuestion.text}
              subject={currentQuestion.subject}
              bloom={currentQuestion.bloom}
              secondsLeft={secondsLeft}
              totalSeconds={currentQuestion.durationSec}
              showTimer
              variant="dark"
            />

            <View style={styles.optionsGrid}>
              <View style={styles.optionsRow}>
                {currentQuestion.options.slice(0, 2).map((opt) => {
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
                      onPress={() => handleSelectOption(opt.key)}
                    />
                  );
                })}
              </View>
              <View style={styles.optionsRow}>
                {currentQuestion.options.slice(2, 4).map((opt) => {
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
                      onPress={() => handleSelectOption(opt.key)}
                    />
                  );
                })}
              </View>
            </View>

            <Text style={styles.tipText}>
              Ketuk satu jawaban. Jawaban tercepat yang benar dapat poin lebih besar.
            </Text>
          </View>
        ) : null}

        {/* PHASE 2: RESULT */}
        {phase === 'result' && lastRecord ? (
          <View style={styles.phaseWrap}>
            {lastRecord.isCorrect ? (
              <View style={[styles.banner, styles.bannerCorrect]}>
                <View style={styles.bannerTitleRow}>
                  <CheckCircle2 size={26} color="#0F0F2E" />
                  <Text style={styles.bannerTitle}>Benar!</Text>
                </View>
                <Text style={styles.bannerSub}>
                  +{lastRecord.pointsEarned} poin · menjawab dalam {lastRecord.responseSec} detik
                </Text>
              </View>
            ) : (
              <View style={[styles.banner, styles.bannerWrong]}>
                <View style={styles.bannerTitleRow}>
                  <XCircle size={26} color="#9F1239" />
                  <Text style={styles.bannerTitle}>
                    {lastRecord.selectedKey === null ? 'Waktu habis!' : 'Kurang tepat!'}
                  </Text>
                </View>
                <Text style={styles.bannerSub}>
                  0 poin · Jawaban benar: {currentQuestion.correctKey}.{' '}
                  {
                    currentQuestion.options.find((o) => o.key === currentQuestion.correctKey)
                      ?.text
                  }
                </Text>
              </View>
            )}

            <View style={styles.statPair}>
              <View style={styles.darkStatCard}>
                <Text style={styles.darkStatLabel}>Peringkat sementara</Text>
                <Text style={[styles.darkStatVal, { color: '#FDBA74' }]}>#{estimatedRank}</Text>
                <Text style={styles.darkStatSub}>dari {student.totalStudents} siswa</Text>
              </View>
              <View style={styles.darkStatCard}>
                <Text style={styles.darkStatLabel}>Total poin</Text>
                <Text style={[styles.darkStatVal, { color: '#5EEAD4' }]}>{liveTotalPoints}</Text>
                <Text style={styles.darkStatSub}>+{sessionPoints} sesi ini</Text>
              </View>
            </View>

            <View style={styles.explanationCard}>
              <View style={styles.expHeader}>
                <View style={styles.expBadge}>
                  <Lightbulb size={16} color="#A5B4FC" />
                  <Text style={styles.expLabel}>Pembahasan</Text>
                </View>
                <Text style={styles.bloomText}>Bloom {currentQuestion.bloom}</Text>
              </View>
              <Text style={styles.expText}>{currentQuestion.explanation}</Text>
            </View>

            <View style={styles.footerWrap}>
              <Text style={styles.smartboardWait}>
                Soal berikutnya muncul saat guru melanjutkan di smartboard.
              </Text>
              <Pressable onPress={handleNextQuestion} style={styles.nextBtn}>
                <Text style={styles.nextBtnText}>
                  {currentIndex + 1 < questions.length
                    ? 'Kembali ke soal (simulasi)'
                    : 'Lihat skor akhir'}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* PHASE 3: SUMMARY */}
        {phase === 'summary' ? (
          <View style={styles.phaseWrap}>
            <View style={styles.summaryHero}>
              <View style={styles.trophyBox}>
                <Trophy size={30} color="#FACC15" />
              </View>
              <Text style={styles.summaryTitle}>Hebat, {student.nickname}!</Text>
              <Text style={styles.summarySub}>
                Kamu menyelesaikan {questions.length} soal Speed Clash
              </Text>

              <View style={styles.summaryStats}>
                <View style={styles.summaryStatBox}>
                  <Text style={styles.summaryStatLabel}>Skor sesi</Text>
                  <Text style={styles.summaryStatVal}>+{sessionPoints}</Text>
                </View>
                <View style={styles.summaryStatBox}>
                  <Text style={styles.summaryStatLabel}>Benar</Text>
                  <Text style={styles.summaryStatVal}>
                    {records.filter((r) => r.isCorrect).length}/{questions.length}
                  </Text>
                </View>
                <View style={styles.summaryStatBox}>
                  <Text style={styles.summaryStatLabel}>Peringkat</Text>
                  <Text style={styles.summaryStatVal}>#{estimatedRank}</Text>
                </View>
              </View>
            </View>

            <View style={styles.boardCard}>
              <View style={styles.boardHeader}>
                <View style={styles.boardTitleRow}>
                  <Award size={16} color="#FDBA74" />
                  <Text style={styles.boardTitle}>Papan Peringkat Kelas</Text>
                </View>
                <Text style={styles.boardClass}>XI IPA 2</Text>
              </View>

              <View style={styles.boardList}>
                {updatedLeaderboard.slice(0, 5).map((entry, idx) => (
                  <View
                    key={entry.id}
                    style={[
                      styles.boardRow,
                      entry.isCurrentUser ? styles.boardRowMe : styles.boardRowOther,
                    ]}
                  >
                    <View style={styles.boardRowLeft}>
                      <Text style={styles.boardRank}>#{idx + 1}</Text>
                      <Text style={styles.boardName} numberOfLines={1}>
                        {entry.name} {entry.isCurrentUser ? '(Kamu)' : ''}
                      </Text>
                    </View>
                    <Text style={styles.boardPts}>{entry.points}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.summaryActions}>
              <Pressable onPress={handleRestart} style={styles.restartBtn}>
                <RotateCcw size={16} color="#FFFFFF" />
                <Text style={styles.restartText}>Main lagi</Text>
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate('MainTabs', { screen: 'Beranda' })}
                style={styles.homeBtn}
              >
                <Text style={styles.homeText}>Ke Beranda</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0F0F2E',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 18,
  },
  header: {
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  headerSub: {
    fontSize: 11,
    color: '#CBD5E1',
  },
  scorePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  scorePillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FDBA74',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#F97316',
  },
  phaseWrap: {
    flex: 1,
    gap: 16,
  },
  optionsGrid: {
    gap: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  tipText: {
    marginTop: 'auto',
    paddingTop: 8,
    textAlign: 'center',
    fontSize: 12,
    color: '#CBD5E1',
    lineHeight: 18,
  },
  banner: {
    borderRadius: 22,
    padding: 18,
  },
  bannerCorrect: {
    backgroundColor: '#5EEAD4',
  },
  bannerWrong: {
    backgroundColor: '#F9A8D4',
  },
  bannerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bannerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F0F2E',
  },
  bannerSub: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '700',
    color: '#0F0F2E',
  },
  statPair: {
    flexDirection: 'row',
    gap: 12,
  },
  darkStatCard: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: '#16163F',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 14,
  },
  darkStatLabel: {
    fontSize: 12,
    color: '#CBD5E1',
    fontWeight: '500',
  },
  darkStatVal: {
    marginTop: 4,
    fontSize: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  darkStatSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  explanationCard: {
    borderRadius: 22,
    backgroundColor: '#16163F',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 18,
    gap: 8,
  },
  expHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  expLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A5B4FC',
  },
  bloomText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  expText: {
    fontSize: 14,
    color: '#F1F5F9',
    lineHeight: 21,
  },
  footerWrap: {
    marginTop: 'auto',
    gap: 10,
  },
  smartboardWait: {
    textAlign: 'center',
    fontSize: 12,
    color: '#94A3B8',
  },
  nextBtn: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  summaryHero: {
    borderRadius: 24,
    backgroundColor: '#2F5FE8',
    padding: 20,
    alignItems: 'center',
  },
  trophyBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTitle: {
    marginTop: 12,
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  summarySub: {
    marginTop: 4,
    fontSize: 12,
    color: '#DBEAFE',
  },
  summaryStats: {
    marginTop: 16,
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  summaryStatBox: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 10,
    alignItems: 'center',
  },
  summaryStatLabel: {
    fontSize: 11,
    color: '#DBEAFE',
  },
  summaryStatVal: {
    marginTop: 2,
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  boardCard: {
    borderRadius: 22,
    backgroundColor: '#16163F',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    gap: 10,
  },
  boardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  boardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  boardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  boardClass: {
    fontSize: 11,
    color: '#94A3B8',
  },
  boardList: {
    gap: 6,
  },
  boardRow: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  boardRowMe: {
    backgroundColor: 'rgba(47,95,232,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(165,180,252,0.4)',
  },
  boardRowOther: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  boardRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  boardRank: {
    width: 24,
    fontSize: 12,
    fontWeight: '800',
    color: '#FDBA74',
    fontVariant: ['tabular-nums'],
  },
  boardName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  boardPts: {
    fontSize: 12,
    fontWeight: '800',
    color: '#5EEAD4',
    fontVariant: ['tabular-nums'],
  },
  summaryActions: {
    marginTop: 'auto',
    flexDirection: 'row',
    gap: 12,
  },
  restartBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  restartText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  homeBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
