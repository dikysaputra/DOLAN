import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Bell,
  ChevronRight,
  Gamepad2,
  Play,
  QrCode,
  Radio,
  Sparkles,
  Users,
} from 'lucide-react-native';
import { StatCard } from '../components/StatCard';
import { useStudentState } from '../hooks/useStudentState';
import { gameService } from '../services/gameService';
import type { RootStackParamList } from '../types';

export const BerandaScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { student, modules, unreadCount } = useStudentState();
  const liveRooms = gameService.getLiveRooms();
  const primaryRoom = liveRooms[0];
  const featuredModules = modules.slice(0, 2);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{student.initials}</Text>
            </View>
            <View style={styles.headerTextWrap}>
              <Text style={styles.classText} numberOfLines={1}>
                {student.className} · {student.school}
              </Text>
              <Text style={styles.greeting} numberOfLines={1}>
                Hai, {student.nickname}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Notifikasi')}
            style={styles.bellBtn}
            accessibilityLabel="Notifikasi"
          >
            <Bell size={20} color="#334155" />
            {unreadCount > 0 ? <View style={styles.bellDot} /> : null}
          </Pressable>
        </View>

        {/* Live Session Blue Card */}
        <View style={styles.liveCard}>
          <View style={styles.liveTagRow}>
            <Radio size={14} color="#5EEAD4" />
            <Text style={styles.liveTagText}>Sedang berlangsung di kelasmu</Text>
          </View>

          <Text style={styles.liveTitle}>{primaryRoom.title}</Text>
          <View style={styles.liveMetaRow}>
            <Users size={14} color="#DBEAFE" />
            <Text style={styles.liveMetaText}>
              {primaryRoom.teacherName} · {primaryRoom.joinedCount} siswa sudah bergabung
            </Text>
          </View>

          <View style={styles.liveActions}>
            <Pressable
              onPress={() => navigation.navigate('MasukArena', { code: primaryRoom.code })}
              style={({ pressed }) => [styles.joinBtn, pressed && { opacity: 0.9 }]}
            >
              <Play size={16} color="#2F5FE8" fill="#2F5FE8" />
              <Text style={styles.joinBtnText}>Gabung sekarang</Text>
            </Pressable>
            <Text style={styles.roomCodeText}>
              Kode {gameService.formatRoomCode(primaryRoom.code)}
            </Text>
          </View>
        </View>

        {/* Quick Arena Entries */}
        <View style={styles.quickSection}>
          <Pressable
            onPress={() => navigation.navigate('MasukArena')}
            style={({ pressed }) => [styles.codeCard, pressed && { opacity: 0.92 }]}
          >
            <View style={styles.codeLeft}>
              <View style={styles.qrIconBox}>
                <QrCode size={20} color="#FDBA74" />
              </View>
              <View style={styles.codeTextWrap}>
                <Text style={styles.codeTitle}>Punya kode room?</Text>
                <Text style={styles.codeSubtitle} numberOfLines={1}>
                  Ketik kode atau pindai QR di smartboard
                </Text>
              </View>
            </View>
            <ChevronRight size={20} color="#94A3B8" />
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('RebutSawah', { roomCode: '731504' })}
            style={({ pressed }) => [styles.sawahCard, pressed && { opacity: 0.92 }]}
          >
            <View style={styles.sawahLeft}>
              <View style={styles.sawahIconBox}>
                <Gamepad2 size={18} color="#FDBA74" />
              </View>
              <View style={styles.codeTextWrap}>
                <Text style={styles.sawahTitle} numberOfLines={1}>
                  Mode Tim: Rebut Sawah · Tim Komering
                </Text>
                <Text style={styles.sawahSubtitle} numberOfLines={1}>
                  Room 731 504 · Matematika Bab 2 Fungsi
                </Text>
              </View>
            </View>
            <Text style={styles.sawahOpen}>Buka</Text>
          </Pressable>
        </View>

        {/* 3 Stat Cards */}
        <View style={styles.statsRow}>
          <StatCard
            label="Poin minggu ini"
            value={student.weeklyPoints}
            subtext={student.weeklyDelta}
            progressPercent={84}
            accentColor="blue"
          />
          <StatCard
            label="Peringkat kelas"
            value={`#${student.rank}`}
            subtext={`dari ${student.totalStudents}`}
            progressPercent={Math.round(
              ((student.totalStudents - student.rank + 1) / student.totalStudents) * 100
            )}
            accentColor="orange"
          />
          <StatCard
            label="Akurasi"
            value={`${student.accuracy}%`}
            subtext={`${student.streakDays} hari beruntun`}
            progressPercent={student.accuracy}
            accentColor="teal"
          />
        </View>

        {/* Latihan Mandiri */}
        <View style={styles.practiceSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Latihan mandiri</Text>
            <Pressable
              onPress={() => navigation.navigate('MainTabs', { screen: 'Latihan' })}
              style={styles.allBtn}
            >
              <Text style={styles.allText}>Semua</Text>
            </Pressable>
          </View>

          <View style={styles.moduleList}>
            {featuredModules.map((mod) => {
              const pct = Math.round((mod.completedQuestions / mod.totalQuestions) * 100);
              return (
                <View key={mod.id} style={styles.moduleCard}>
                  <View style={styles.moduleInfo}>
                    <View style={styles.moduleMetaRow}>
                      <Text style={styles.moduleMeta}>{mod.chapterLabel}</Text>
                      <Text style={styles.moduleMeta}>·</Text>
                      <Text
                        style={[
                          styles.moduleStatus,
                          { color: mod.statusLabel === 'baru' ? '#0F766E' : '#2F5FE8' },
                        ]}
                      >
                        {mod.statusLabel}
                      </Text>
                    </View>
                    <Text style={styles.moduleTitle} numberOfLines={1}>
                      {mod.title}
                    </Text>
                    <View style={styles.moduleTrack}>
                      <View
                        style={[
                          styles.moduleFill,
                          {
                            width: `${Math.max(6, pct)}%`,
                            backgroundColor: mod.accentColor === 'teal' ? '#14B8A6' : '#2F5FE8',
                          },
                        ]}
                      />
                    </View>
                  </View>

                  <Pressable
                    onPress={() => navigation.navigate('LatihanPlay', { moduleId: mod.id })}
                    style={({ pressed }) => [styles.playModBtn, pressed && { opacity: 0.85 }]}
                  >
                    <Sparkles size={14} color="#2F5FE8" />
                    <Text style={styles.playModText}>Main</Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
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
    paddingTop: 14,
    paddingBottom: 24,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#2F5FE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerTextWrap: {
    flex: 1,
  },
  classText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  greeting: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  bellBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#F43F5E',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  liveCard: {
    borderRadius: 24,
    backgroundColor: '#2F5FE8',
    padding: 20,
    shadowColor: '#2F5FE8',
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  liveTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DBEAFE',
  },
  liveTitle: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 26,
  },
  liveMetaRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveMetaText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#DBEAFE',
  },
  liveActions: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  joinBtn: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  joinBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2F5FE8',
  },
  roomCodeText: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(219,234,254,0.9)',
    fontVariant: ['tabular-nums'],
  },
  quickSection: {
    gap: 10,
  },
  codeCard: {
    minHeight: 72,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  codeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  qrIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#0F0F2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeTextWrap: {
    flex: 1,
  },
  codeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  codeSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  sawahCard: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: '#0F0F2E',
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sawahLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  sawahIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(249,115,22,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sawahTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sawahSubtitle: {
    fontSize: 11,
    color: '#CBD5E1',
    marginTop: 2,
  },
  sawahOpen: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5EEAD4',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  practiceSection: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  allBtn: {
    minHeight: 36,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  allText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2F5FE8',
  },
  moduleList: {
    gap: 10,
  },
  moduleCard: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  moduleInfo: {
    flex: 1,
  },
  moduleMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moduleMeta: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
  },
  moduleStatus: {
    fontSize: 11,
    fontWeight: '700',
  },
  moduleTitle: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  moduleTrack: {
    marginTop: 8,
    height: 6,
    width: '100%',
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  moduleFill: {
    height: '100%',
    borderRadius: 999,
  },
  playModBtn: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(47,95,232,0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  playModText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#2F5FE8',
  },
});
