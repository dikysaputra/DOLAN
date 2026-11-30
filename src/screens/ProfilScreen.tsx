import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Award, Flame, LogOut, RotateCcw, Target, Trophy } from 'lucide-react-native';
import { useStudentState } from '../hooks/useStudentState';
import { gameService } from '../services/gameService';
import type { RootStackParamList } from '../types';

export const ProfilScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { student, refreshAll } = useStudentState();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  const handleResetDemo = () => {
    gameService.resetAllDemoData();
    refreshAll();
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 2500);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            <View style={styles.avatarBox}>
              <Text style={styles.avatarText}>{student.initials}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.name} numberOfLines={1}>
                {student.name}
              </Text>
              <Text style={styles.schoolText} numberOfLines={1}>
                {student.className} · {student.school}
              </Text>
              <Text style={styles.nisText}>NIS {student.nis}</Text>
            </View>
          </View>

          <View style={styles.pointsGrid}>
            <View style={styles.pointBox}>
              <Text style={styles.pointLabel}>Total poin kumulatif</Text>
              <Text style={styles.pointValue}>{student.totalPoints.toLocaleString('id-ID')}</Text>
            </View>
            <View style={styles.pointBox}>
              <Text style={styles.pointLabel}>Poin minggu ini</Text>
              <Text style={[styles.pointValue, styles.weeklyValue]}>{student.weeklyPoints}</Text>
            </View>
          </View>
        </View>

        {/* Stats Summary */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Trophy size={20} color="#F97316" />
            <Text style={styles.statValue}>#{student.rank}</Text>
            <Text style={styles.statLabel}>Peringkat</Text>
          </View>
          <View style={styles.statBox}>
            <Target size={20} color="#2F5FE8" />
            <Text style={styles.statValue}>{student.accuracy}%</Text>
            <Text style={styles.statLabel}>Akurasi</Text>
          </View>
          <View style={styles.statBox}>
            <Flame size={20} color="#0D9488" />
            <Text style={styles.statValue}>{student.streakDays} hari</Text>
            <Text style={styles.statLabel}>Beruntun</Text>
          </View>
        </View>

        {/* App Info & Actions */}
        <View style={styles.actionsCard}>
          <View style={styles.infoRow}>
            <View style={styles.awardBox}>
              <Award size={20} color="#2F5FE8" />
            </View>
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoTitle}>DOLAN · ASALink Arena</Text>
              <Text style={styles.infoSubtitle}>
                Pendidikan Teknologi Informasi · Universitas Nurul Huda
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Pressable
            onPress={handleResetDemo}
            style={({ pressed }) => [styles.resetBtn, pressed && { backgroundColor: '#F8FAFC' }]}
          >
            <View style={styles.resetLeft}>
              <RotateCcw size={16} color="#64748B" />
              <Text style={styles.resetText}>Reset progres demo lokal</Text>
            </View>
            {resetNotice ? <Text style={styles.resetNotice}>Direset</Text> : null}
          </Pressable>
        </View>

        <Pressable
          onPress={() => setConfirmLogout(true)}
          style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.9 }]}
        >
          <LogOut size={16} color="#BE123C" />
          <Text style={styles.logoutText}>Keluar</Text>
        </Pressable>
      </ScrollView>

      {/* Confirm Logout Modal */}
      <Modal
        visible={confirmLogout}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmLogout(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View>
              <Text style={styles.modalTitle}>Keluar dari sesi siswa?</Text>
              <Text style={styles.modalBody}>
                Kamu akan kembali ke layar pembuka DOLAN. Progres latihanmu tetap tersimpan.
              </Text>
            </View>

            <View style={styles.modalActions}>
              <Pressable onPress={() => setConfirmLogout(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Batal</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setConfirmLogout(false);
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'Splash' }],
                  });
                }}
                style={styles.confirmBtn}
              >
                <Text style={styles.confirmText}>Ya, keluar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  profileCard: {
    borderRadius: 24,
    backgroundColor: '#2F5FE8',
    padding: 20,
    shadowColor: '#2F5FE8',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  schoolText: {
    marginTop: 2,
    fontSize: 12,
    color: '#DBEAFE',
  },
  nisText: {
    marginTop: 4,
    fontSize: 11,
    color: 'rgba(219,234,254,0.9)',
    fontVariant: ['tabular-nums'],
  },
  pointsGrid: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 10,
  },
  pointBox: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: 12,
  },
  pointLabel: {
    fontSize: 11,
    color: '#DBEAFE',
  },
  pointValue: {
    marginTop: 2,
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  weeklyValue: {
    color: '#5EEAD4',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    alignItems: 'center',
  },
  statValue: {
    marginTop: 6,
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  actionsCard: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  infoRow: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  awardBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextWrap: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  infoSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  resetBtn: {
    minHeight: 52,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resetText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  resetNotice: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D9488',
  },
  logoutBtn: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#BE123C',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    padding: 20,
    gap: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalBody: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  confirmBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: '#E11D48',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
