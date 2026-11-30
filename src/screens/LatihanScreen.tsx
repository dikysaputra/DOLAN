import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BookOpen, Sparkles } from 'lucide-react-native';
import { useStudentState } from '../hooks/useStudentState';
import type { RootStackParamList } from '../types';

type SubjectFilter = 'Semua' | 'Matematika' | 'Biologi';

export const LatihanScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { modules } = useStudentState();
  const [filter, setFilter] = useState<SubjectFilter>('Semua');

  const filtered = filter === 'Semua' ? modules : modules.filter((m) => m.subject === filter);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View>
          <View style={styles.badge}>
            <BookOpen size={15} color="#2F5FE8" />
            <Text style={styles.badgeText}>Belajar Mandiri</Text>
          </View>
          <Text style={styles.title}>Latihan per Bab</Text>
          <Text style={styles.subtitle}>
            Kerjakan soal kapan saja tanpa batas waktu ketat. Progres tersimpan otomatis.
          </Text>
        </View>

        {/* Segmented Filter */}
        <View style={styles.segmentWrap}>
          {(['Semua', 'Matematika', 'Biologi'] as const).map((tab) => {
            const active = filter === tab;
            return (
              <Pressable
                key={tab}
                onPress={() => setFilter(tab)}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{tab}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Module List */}
        <View style={styles.list}>
          {filtered.map((mod) => {
            const pct = Math.round((mod.completedQuestions / mod.totalQuestions) * 100);
            const barColor =
              mod.accentColor === 'teal'
                ? '#14B8A6'
                : mod.accentColor === 'orange'
                  ? '#F97316'
                  : '#2F5FE8';

            return (
              <View key={mod.id} style={styles.card}>
                <View style={styles.cardLeft}>
                  <View style={styles.metaRow}>
                    <Text style={styles.metaText}>{mod.chapterLabel}</Text>
                    <Text style={styles.metaText}>·</Text>
                    <Text style={styles.statusText}>{mod.statusLabel}</Text>
                  </View>
                  <Text style={styles.cardTitle}>{mod.title}</Text>
                  <View style={styles.progressRow}>
                    <View style={styles.track}>
                      <View
                        style={[
                          styles.fill,
                          { width: `${Math.max(6, pct)}%`, backgroundColor: barColor },
                        ]}
                      />
                    </View>
                    <Text style={styles.pctText}>{pct}%</Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => navigation.navigate('LatihanPlay', { moduleId: mod.id })}
                  style={styles.playBtn}
                >
                  <Sparkles size={14} color="#FFFFFF" />
                  <Text style={styles.playText}>Main</Text>
                </Pressable>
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
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgeText: {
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
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
  },
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  segmentTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  list: {
    gap: 12,
  },
  card: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardLeft: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 11,
    color: '#64748B',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2F5FE8',
  },
  cardTitle: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  progressRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  pctText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    fontVariant: ['tabular-nums'],
  },
  playBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#2F5FE8',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  playText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
