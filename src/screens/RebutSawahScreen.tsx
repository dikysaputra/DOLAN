import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Lightbulb,
  RotateCcw,
  Send,
  Sprout,
  Users,
  XCircle,
} from 'lucide-react-native';
import { AnswerButton } from '../components/AnswerButton';
import { GridBoard } from '../components/GridBoard';
import { QuestionCard } from '../components/QuestionCard';
import { Timer } from '../components/Timer';
import { gameService } from '../services/gameService';
import type { GridTile, OptionKey, Question, RootStackParamList, TeamId, TeamInfo } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'RebutSawah'>;
type SawahPhase = 'captain-grid' | 'team-discussion' | 'harvest-result';
type RoleMode = 'captain' | 'member';

export const RebutSawahScreen: React.FC<Props> = ({ navigation }) => {
  const initialState = useMemo(() => gameService.getRebutSawahState(), []);
  const questions: Question[] = useMemo(() => {
    const room = gameService.getRoomByCode('731504');
    return gameService.getQuestionsByIds(
      room?.questionIds ?? ['func-1', 'func-2', 'func-3', 'func-4', 'func-5']
    );
  }, []);

  const [grid, setGrid] = useState<GridTile[][]>(initialState.grid);
  const [teams, setTeams] = useState<TeamInfo[]>(initialState.teams);
  const [round, setRound] = useState<number>(initialState.round);
  const [role, setRole] = useState<RoleMode>('captain');
  const [phase, setPhase] = useState<SawahPhase>('captain-grid');
  const [selectedTile, setSelectedTile] = useState<GridTile | null>(null);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(38);
  const [myVote, setMyVote] = useState<OptionKey | null>(null);
  const [teamVotes, setTeamVotes] = useState<Record<OptionKey, number>>({
    A: 1,
    B: 3,
    C: 1,
    D: 0,
  });
  const [lastCaptureSuccess, setLastCaptureSuccess] = useState<boolean | null>(null);
  const [lastPointsAwarded, setLastPointsAwarded] = useState(0);

  const myTeamId: TeamId = 'A';
  const myTeam = teams.find((t) => t.id === myTeamId) ?? teams[0];
  const currentQuestion = questions[questionIndex % Math.max(1, questions.length)];

  const availableCoords = useMemo(
    () => gameService.getAdjacentAvailableCoords(grid, myTeamId),
    [grid]
  );

  useEffect(() => {
    gameService.saveRebutSawahState({ grid, teams, round });
  }, [grid, teams, round]);

  useEffect(() => {
    if (phase !== 'team-discussion' || !currentQuestion) return;

    const correctKey = currentQuestion.correctKey;
    const keys: OptionKey[] = ['A', 'B', 'C', 'D'];
    const otherKey = keys.find((k) => k !== correctKey) ?? 'A';

    setSecondsLeft(currentQuestion.durationSec || 38);
    setMyVote(null);
    setTeamVotes({
      A: correctKey === 'A' ? 2 : 1,
      B: correctKey === 'B' ? 2 : 1,
      C: correctKey === 'C' ? 2 : 0,
      D: correctKey === 'D' ? 2 : 0,
    });

    const t1 = setTimeout(() => {
      setTeamVotes((prev) => ({ ...prev, [correctKey]: prev[correctKey] + 1 }));
    }, 1100);
    const t2 = setTimeout(() => {
      setTeamVotes((prev) => ({ ...prev, [otherKey]: prev[otherKey] + 1 }));
    }, 2200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [phase, currentQuestion]);

  const topVotedKey = useMemo<OptionKey>(() => {
    const entries = Object.entries(teamVotes) as Array<[OptionKey, number]>;
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  }, [teamVotes]);

  const handleSubmitTeamAnswer = (isTimeout = false) => {
    if (!currentQuestion) return;
    const chosen = myVote ?? (isTimeout ? topVotedKey : topVotedKey);
    const success = chosen === currentQuestion.correctKey;
    const awarded = success ? (selectedTile?.points ?? 100) : 0;

    if (success && selectedTile) {
      setGrid((prev) =>
        prev.map((row) =>
          row.map((cell) =>
            cell.row === selectedTile.row && cell.col === selectedTile.col
              ? { ...cell, owner: myTeamId }
              : cell
          )
        )
      );
      setTeams((prev) =>
        prev.map((t) => (t.id === myTeamId ? { ...t, score: t.score + awarded } : t))
      );
    }

    setLastCaptureSuccess(success);
    setLastPointsAwarded(awarded);
    setPhase('harvest-result');
  };

  useEffect(() => {
    if (phase !== 'team-discussion') return;
    if (secondsLeft <= 0) {
      handleSubmitTeamAnswer(true);
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [phase, secondsLeft]);

  const handleSelectTile = (tile: GridTile) => {
    const key = `${tile.row}-${tile.col}`;
    if (!availableCoords.has(key)) return;
    setSelectedTile(tile);
  };

  const handleVote = (key: OptionKey) => {
    if (myVote === key) return;
    setTeamVotes((prev) => {
      const next = { ...prev };
      if (myVote) next[myVote] = Math.max(0, next[myVote] - 1);
      next[key] = next[key] + 1;
      return next;
    });
    setMyVote(key);
  };

  const handleNextRound = () => {
    setRound((r) => r + 1);
    setQuestionIndex((i) => i + 1);
    setSelectedTile(null);
    setLastCaptureSuccess(null);
    setPhase('captain-grid');
  };

  const handleResetGrid = () => {
    const fresh = gameService.resetRebutSawahState();
    setGrid(fresh.grid);
    setTeams(fresh.teams);
    setRound(fresh.round);
    setSelectedTile(null);
    setPhase('captain-grid');
  };

  if (!currentQuestion) return null;

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.navigate('MainTabs', { screen: 'Beranda' })}
            style={styles.iconBtn}
          >
            <ArrowLeft size={20} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Rebut Sawah · Ronde {round}</Text>
            <Text style={styles.headerSub}>
              {myTeam.name} · {myTeam.score.toLocaleString('id-ID')} poin
            </Text>
          </View>

          <Pressable onPress={handleResetGrid} style={styles.iconBtn}>
            <RotateCcw size={18} color="#CBD5E1" />
          </Pressable>
        </View>

        {/* Role Switch */}
        <View style={styles.roleBar}>
          <Pressable
            onPress={() => setRole('captain')}
            style={[styles.roleBtn, role === 'captain' && styles.roleBtnActive]}
          >
            <Crown size={14} color={role === 'captain' ? '#0F0F2E' : '#CBD5E1'} />
            <Text style={[styles.roleText, role === 'captain' && styles.roleTextActive]}>
              Kapten Tim
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setRole('member')}
            style={[styles.roleBtn, role === 'member' && styles.roleBtnActive]}
          >
            <Users size={14} color={role === 'member' ? '#0F0F2E' : '#CBD5E1'} />
            <Text style={[styles.roleText, role === 'member' && styles.roleTextActive]}>
              Anggota Tim
            </Text>
          </Pressable>
        </View>

        {/* PHASE 1: CAPTAIN GRID */}
        {phase === 'captain-grid' ? (
          <View style={styles.phaseWrap}>
            <View style={styles.infoBanner}>
              <Sprout size={18} color="#5EEAD4" />
              <Text style={styles.infoBannerText}>
                {role === 'captain'
                  ? 'Pilih petak sawah bertanda tunas untuk direbut bersama timmu!'
                  : 'Mode Anggota: lihat peta, lalu bantu pilih jawaban di diskusi tim.'}
              </Text>
            </View>

            <GridBoard
              grid={grid}
              availableCoords={availableCoords}
              selectedCoord={selectedTile ? `${selectedTile.row}-${selectedTile.col}` : null}
              onSelectTile={handleSelectTile}
            />

            <Pressable
              disabled={availableCoords.size > 0 && !selectedTile}
              onPress={() => setPhase('team-discussion')}
              style={[
                styles.primaryBtn,
                availableCoords.size > 0 && !selectedTile && styles.primaryBtnDisabled,
              ]}
            >
              <Text style={styles.primaryBtnText}>
                {selectedTile
                  ? `Rebut Petak ${selectedTile.coordLabel} (${selectedTile.points} poin)`
                  : 'Pilih petak bertunas dulu'}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* PHASE 2: TEAM DISCUSSION */}
        {phase === 'team-discussion' ? (
          <View style={styles.phaseWrap}>
            <View style={styles.timerHeader}>
              <Text style={styles.targetPill}>
                Target: Petak {selectedTile?.coordLabel ?? '-'} ({selectedTile?.points ?? 100} pts)
              </Text>
              <Timer secondsLeft={secondsLeft} totalSeconds={currentQuestion.durationSec} compact />
            </View>

            <QuestionCard
              questionText={currentQuestion.text}
              subject={currentQuestion.subject}
              bloom={currentQuestion.bloom}
              showTimer={false}
              variant="dark"
            />

            <View style={styles.voteList}>
              {currentQuestion.options.map((opt) => (
                <AnswerButton
                  key={opt.key}
                  optionKey={opt.key}
                  text={opt.text}
                  layout="row"
                  selected={myVote === opt.key}
                  voteCount={teamVotes[opt.key]}
                  isTopSuggestion={topVotedKey === opt.key}
                  onPress={() => handleVote(opt.key)}
                />
              ))}
            </View>

            <Pressable
              onPress={() => handleSubmitTeamAnswer(false)}
              style={styles.submitTeamBtn}
            >
              <Send size={16} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>
                {role === 'captain'
                  ? `Kirim Jawaban Tim (${myVote ?? topVotedKey})`
                  : `Kunci Pilihan (${myVote ?? topVotedKey})`}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* PHASE 3: HARVEST RESULT */}
        {phase === 'harvest-result' ? (
          <View style={styles.phaseWrap}>
            <View
              style={[
                styles.resultBanner,
                { backgroundColor: lastCaptureSuccess ? '#5EEAD4' : '#F9A8D4' },
              ]}
            >
              <View style={styles.resultTitleRow}>
                {lastCaptureSuccess ? (
                  <CheckCircle2 size={24} color="#0F0F2E" />
                ) : (
                  <XCircle size={24} color="#9F1239" />
                )}
                <Text style={styles.resultTitle}>
                  {lastCaptureSuccess ? 'Petak Berhasil Direbut!' : 'Petak Gagal Direbut'}
                </Text>
              </View>
              <Text style={styles.resultSub}>
                {lastCaptureSuccess
                  ? `+${lastPointsAwarded} poin panen untuk ${myTeam.name}!`
                  : `Jawaban benar: ${currentQuestion.correctKey}`}
              </Text>
            </View>

            <View style={styles.expCard}>
              <View style={styles.expHeader}>
                <Lightbulb size={16} color="#A5B4FC" />
                <Text style={styles.expLabel}>Pembahasan</Text>
              </View>
              <Text style={styles.expText}>{currentQuestion.explanation}</Text>
            </View>

            <View style={styles.teamsCard}>
              <Text style={styles.teamsTitle}>Klasemen Panen Sementara</Text>
              {sortedTeams.map((team, idx) => (
                <View key={team.id} style={styles.teamRow}>
                  <Text style={styles.teamName}>
                    #{idx + 1} {team.name}
                  </Text>
                  <Text style={styles.teamScore}>{team.score.toLocaleString('id-ID')}</Text>
                </View>
              ))}
            </View>

            <Pressable onPress={handleNextRound} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnText}>Lanjut Ronde Berikutnya</Text>
            </Pressable>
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
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  iconBtn: {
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
    color: '#5EEAD4',
    fontWeight: '600',
  },
  roleBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  roleBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  roleBtnActive: {
    backgroundColor: '#5EEAD4',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#CBD5E1',
  },
  roleTextActive: {
    color: '#0F0F2E',
  },
  phaseWrap: {
    gap: 14,
  },
  infoBanner: {
    borderRadius: 14,
    backgroundColor: 'rgba(94,234,212,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(94,234,212,0.3)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    color: '#E2E8F0',
    lineHeight: 17,
  },
  primaryBtn: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primaryBtnDisabled: {
    opacity: 0.45,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  timerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  targetPill: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5EEAD4',
  },
  voteList: {
    gap: 10,
  },
  submitTeamBtn: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: '#2F5FE8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  resultBanner: {
    borderRadius: 20,
    padding: 18,
  },
  resultTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F0F2E',
  },
  resultSub: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '700',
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
  teamsCard: {
    borderRadius: 18,
    backgroundColor: '#16163F',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    gap: 8,
  },
  teamsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  teamRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  teamName: {
    fontSize: 13,
    color: '#E2E8F0',
    fontWeight: '600',
  },
  teamScore: {
    fontSize: 13,
    color: '#5EEAD4',
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
