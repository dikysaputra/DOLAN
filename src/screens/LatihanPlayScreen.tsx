import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, CheckCircle2, Lightbulb, RotateCcw, Trophy, XCircle } from 'lucide-react-native';
import { AnswerButton } from '../components/AnswerButton';
import { QuestionCard } from '../components/QuestionCard';
import { gameService } from '../services/gameService';
import type { OptionKey, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'LatihanPlay'>;

export const LatihanPlayScreen: React.FC<Props> = ({ navigation, route }) => {
  const moduleId = route.params?.moduleId ?? 'mat-bab3';
  const module = useMemo(
    () => gameService.getPracticeModuleById(moduleId) ?? gameService.getPracticeModules()[0],
    [moduleId]
  );
  const questions = useMemo(() => gameService.getQuestionsByIds(module.questionIds), [module]);

  const initialIdx =
    module.completedQuestions > 0 && module.completedQuestions < questions.length
      ? module.completedQuestions
      : 0;

  const [index, setIndex] = useState(initialIdx);
  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQuestion = questions[index];
  if (!currentQuestion) return null;

  const handleChoose = (key: OptionKey) => {
    if (selectedKey !== null) return;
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

  const progressPct = ((index + 1) / questions.length) * 100;
  const isCorrect = selectedKey === currentQuestion.correctKey;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
              <ArrowLeft size={20} color="#FFFFFF" />
            </Pressable>
            <View style={styles.headerCenter}>
              <Text style={styles.headerTitle}>
                {finished ? 'Latihan Selesai!' : `Soal ${index + 1} / ${questions.length}`}
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {module.title}
              </Text>
            </View>
            <View style={styles.spacer} />
          </View>

          {!finished ? (
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${progressPct}%` }]} />
            </View>
          ) : null}
        </View>

        {!finished ? (
          <View style={styles.body}>
            <QuestionCard
              questionText={currentQuestion.text}
              subject={currentQuestion.subject}
              bloom={currentQuestion.bloom}
              showTimer={false}
              variant="dark"
            />

            <View style={styles.optionsGrid}>
              <View style={styles.optionsRow}>
                {currentQuestion.options.slice(0, 2).map((opt) => {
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
                      onPress={() => handleChoose(opt.key)}
                    />
                  );
                })}
              </View>
              <View style={styles.optionsRow}>
                {currentQuestion.options.slice(2, 4).map((opt) => {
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
                      onPress={() => handleChoose(opt.key)}
                    />
                  );
                })}
              </View>
            </View>

            {selectedKey !== null ? (
              <View style={styles.feedbackWrap}>
                <View
                  style={[
                    styles.feedbackBanner,
                    { backgroundColor: isCorrect ? '#5EEAD4' : '#F9A8D4' },
                  ]}
                >
                  {isCorrect ? (
                    <CheckCircle2 size={20} color="#0F0F2E" />
                  ) : (
                    <XCircle size={20} color="#9F1239" />
                  )}
                  <Text style={styles.feedbackTitle}>
                    {isCorrect
                      ? 'Benar! Jawabanmu tepat.'
                      : `Kurang tepat. Kunci: ${currentQuestion.correctKey}`}
                  </Text>
                </View>

                <View style={styles.expCard}>
                  <View style={styles.expHeader}>
                    <Lightbulb size={16} color="#A5B4FC" />
                    <Text style={styles.expLabel}>Pembahasan</Text>
                  </View>
                  <Text style={styles.expText}>{currentQuestion.explanation}</Text>
                </View>

                <Pressable onPress={handleNext} style={styles.nextBtn}>
                  <Text style={styles.nextText}>
                    {index + 1 < questions.length ? 'Soal berikutnya' : 'Selesaikan latihan'}
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={styles.summaryWrap}>
            <View style={styles.summaryCard}>
              <Trophy size={42} color="#FACC15" />
              <Text style={styles.summaryTitle}>Mantap, latihan tuntas!</Text>
              <Text style={styles.summarySub}>
                Kamu menjawab benar {correctCount} dari {questions.length} soal dan mendapat +
                {correctCount * 25 + 20} poin.
              </Text>
            </View>

            <View style={styles.summaryActions}>
              <Pressable onPress={handleRestart} style={styles.retryBtn}>
                <RotateCcw size={16} color="#FFFFFF" />
                <Text style={styles.retryText}>Ulangi</Text>
              </Pressable>
              <Pressable onPress={() => navigation.goBack()} style={styles.doneBtn}>
                <Text style={styles.doneText}>Kembali ke Latihan</Text>
              </Pressable>
            </View>
          </View>
        )}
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
  },
  headerSub: {
    fontSize: 11,
    color: '#CBD5E1',
  },
  spacer: {
    width: 44,
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#5EEAD4',
  },
  body: {
    gap: 16,
  },
  optionsGrid: {
    gap: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  feedbackWrap: {
    gap: 12,
  },
  feedbackBanner: {
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  feedbackTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F0F2E',
  },
  expCard: {
    borderRadius: 18,
    backgroundColor: '#16163F',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    gap: 6,
  },
  expHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  expLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#A5B4FC',
  },
  expText: {
    fontSize: 13,
    color: '#F1F5F9',
    lineHeight: 20,
  },
  nextBtn: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  summaryWrap: {
    flex: 1,
    justifyContent: 'center',
    gap: 18,
  },
  summaryCard: {
    borderRadius: 24,
    backgroundColor: '#2F5FE8',
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  summaryTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  summarySub: {
    fontSize: 13,
    color: '#DBEAFE',
    textAlign: 'center',
    lineHeight: 20,
  },
  summaryActions: {
    flexDirection: 'row',
    gap: 12,
  },
  retryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  doneBtn: {
    flex: 1.4,
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
