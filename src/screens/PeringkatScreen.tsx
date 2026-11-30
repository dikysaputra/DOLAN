import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Crown, Flame, Trophy } from 'lucide-react-native';
import { useStudentState } from '../hooks/useStudentState';
import { gameService } from '../services/gameService';

export const PeringkatScreen: React.FC = () => {
  useStudentState();
  const leaderboard = gameService.getLeaderboard();
  const top3 = leaderboard.slice(0, 3);
  const myIndex = leaderboard.findIndex((s) => s.isCurrentUser);
  const myEntry = leaderboard[myIndex];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <View style={styles.classBadge}>
              <Trophy size={15} color="#2F5FE8" />
              <Text style={styles.classBadgeText}>Kelas XI IPA 2 · 32 Siswa</Text>
            </View>
            <Text style={styles.title}>Peringkat Kelas</Text>
          </View>

          {myEntry ? (
            <View style={styles.myBadge}>
              <Text style={styles.myBadgeLabel}>Posisimu</Text>
              <Text style={styles.myBadgeVal}>
                #{myIndex + 1} · {myEntry.points}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Top 3 Podium */}
        <View style={styles.podiumCard}>
          <View style={styles.podiumRow}>
            {/* #2 */}
            {top3[1] ? (
              <View style={styles.podiumCol}>
                <View
                  style={[
                    styles.podiumAvatar,
                    top3[1].isCurrentUser ? styles.avatarCurrent : styles.avatarIdle,
                  ]}
                >
                  <Text style={styles.podiumInitials}>{top3[1].initials}</Text>
                </View>
                <Text style={styles.podiumName} numberOfLines={1}>
                  {top3[1].name.split(' ')[0]}
                </Text>
                <Text style={[styles.podiumPts, { color: '#A5B4FC' }]}>{top3[1].points}</Text>
                <View style={[styles.step, styles.step2]}>
                  <Text style={styles.stepText}>#2</Text>
                </View>
              </View>
            ) : null}

            {/* #1 */}
            {top3[0] ? (
              <View style={styles.podiumCol}>
                <Crown size={20} color="#FACC15" style={{ marginBottom: 4 }} />
                <View
                  style={[
                    styles.podiumAvatarLg,
                    top3[0].isCurrentUser ? styles.avatarCurrentGold : styles.avatarOrange,
                  ]}
                >
                  <Text style={styles.podiumInitials}>{top3[0].initials}</Text>
                </View>
                <Text style={styles.podiumName} numberOfLines={1}>
                  {top3[0].name.split(' ')[0]}
                </Text>
                <Text style={[styles.podiumPts, { color: '#FDBA74' }]}>{top3[0].points}</Text>
                <View style={[styles.step, styles.step1]}>
                  <Text style={styles.stepText1}>#1</Text>
                </View>
              </View>
            ) : null}

            {/* #3 */}
            {top3[2] ? (
              <View style={styles.podiumCol}>
                <View
                  style={[
                    styles.podiumAvatar,
                    top3[2].isCurrentUser ? styles.avatarCurrent : styles.avatarIdle,
                  ]}
                >
                  <Text style={styles.podiumInitials}>{top3[2].initials}</Text>
                </View>
                <Text style={styles.podiumName} numberOfLines={1}>
                  {top3[2].name.split(' ')[0]}
                </Text>
                <Text style={[styles.podiumPts, { color: '#5EEAD4' }]}>{top3[2].points}</Text>
                <View style={[styles.step, styles.step3]}>
                  <Text style={styles.stepText}>#3</Text>
                </View>
              </View>
            ) : null}
          </View>
        </View>

        {/* Full List */}
        <View style={styles.list}>
          {leaderboard.map((entry, idx) => {
            const isMe = Boolean(entry.isCurrentUser);
            return (
              <View key={entry.id} style={[styles.rowCard, isMe ? styles.rowMe : styles.rowOther]}>
                <View style={styles.rowLeft}>
                  <Text style={[styles.rankNum, { color: isMe ? '#5EEAD4' : '#94A3B8' }]}>
                    #{idx + 1}
                  </Text>
                  <View
                    style={[
                      styles.rowAvatar,
                      { backgroundColor: isMe ? 'rgba(255,255,255,0.2)' : '#F1F5F9' },
                    ]}
                  >
                    <Text style={[styles.rowInitials, { color: isMe ? '#FFFFFF' : '#334155' }]}>
                      {entry.initials}
                    </Text>
                  </View>
                  <View style={styles.rowInfo}>
                    <Text style={[styles.rowName, { color: isMe ? '#FFFFFF' : '#0F172A' }]} numberOfLines={1}>
                      {entry.name} {isMe ? '(Kamu)' : ''}
                    </Text>
                    <View style={styles.rowMeta}>
                      <Text style={[styles.metaTxt, { color: isMe ? '#DBEAFE' : '#64748B' }]}>
                        Akurasi {entry.accuracy}%
                      </Text>
                      <Text style={[styles.metaTxt, { color: isMe ? '#DBEAFE' : '#64748B' }]}>·</Text>
                      <Flame size={12} color={isMe ? '#5EEAD4' : '#F97316'} />
                      <Text style={[styles.metaTxt, { color: isMe ? '#DBEAFE' : '#64748B' }]}>
                        {entry.streakDays} hr
                      </Text>
                    </View>
                  </View>
                </View>
                <Text style={[styles.rowPts, { color: isMe ? '#5EEAD4' : '#0F172A' }]}>
                  {entry.points}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 24,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  classBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  classBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2F5FE8',
  },
  title: {
    marginTop: 4,
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
  },
  myBadge: {
    borderRadius: 16,
    backgroundColor: '#2F5FE8',
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'flex-end',
  },
  myBadgeLabel: {
    fontSize: 10,
    color: '#DBEAFE',
    fontWeight: '500',
  },
  myBadgeVal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  podiumCard: {
    borderRadius: 24,
    backgroundColor: '#0F0F2E',
    padding: 16,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingTop: 8,
  },
  podiumCol: {
    flex: 1,
    alignItems: 'center',
  },
  podiumAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  podiumAvatarLg: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCurrent: {
    backgroundColor: '#2F5FE8',
    borderWidth: 2,
    borderColor: '#5EEAD4',
  },
  avatarCurrentGold: {
    backgroundColor: '#2F5FE8',
    borderWidth: 2,
    borderColor: '#FACC15',
  },
  avatarIdle: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  avatarOrange: {
    backgroundColor: '#F97316',
  },
  podiumInitials: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  podiumName: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  podiumPts: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  step: {
    marginTop: 8,
    width: '100%',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  step1: {
    height: 76,
    backgroundColor: '#2F5FE8',
  },
  step2: {
    height: 56,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  step3: {
    height: 44,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  stepText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#E2E8F0',
  },
  stepText1: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  list: {
    gap: 8,
  },
  rowCard: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowMe: {
    backgroundColor: '#2F5FE8',
  },
  rowOther: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rankNum: {
    width: 26,
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  rowAvatar: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowInitials: {
    fontSize: 12,
    fontWeight: '800',
  },
  rowInfo: {
    flex: 1,
  },
  rowName: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  metaTxt: {
    fontSize: 11,
  },
  rowPts: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
