import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AlertCircle, ArrowLeft, ArrowRight, QrCode } from 'lucide-react-native';
import { DolanLogo } from '../components/DolanLogo';
import { QRScannerModal } from '../components/QRScannerModal';
import { gameService } from '../services/gameService';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'MasukArena'>;

export const MasukArenaScreen: React.FC<Props> = ({ navigation, route }) => {
  const student = gameService.getStudentProfile();
  const initialCode = gameService.normalizeRoomCode(route.params?.code ?? '');

  const [roomCode, setRoomCode] = useState(initialCode);
  const [nickname, setNickname] = useState(student.nickname);
  const [error, setError] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  const handleCodeChange = (text: string) => {
    setRoomCode(gameService.normalizeRoomCode(text));
    if (error) setError(null);
  };

  const handleSubmit = () => {
    const cleanedNick = nickname.trim();
    if (!cleanedNick) {
      setError('Masukkan nama panggilanmu terlebih dahulu.');
      return;
    }

    const result = gameService.validateRoomCode(roomCode);
    if (!result.valid || !result.room) {
      setError(result.error ?? 'Kode room tidak valid.');
      return;
    }

    gameService.updateNickname(cleanedNick);
    if (result.room.mode === 'rebut-sawah') {
      navigation.navigate('RebutSawah', { roomCode: result.room.code });
    } else {
      navigation.navigate('SpeedClash', { roomCode: result.room.code });
    }
  };

  const handleQRDetected = (detectedCode: string) => {
    setRoomCode(gameService.normalizeRoomCode(detectedCode));
    setScannerOpen(false);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {/* Top bar */}
          <View style={styles.topBar}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
              accessibilityLabel="Kembali ke Beranda"
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </Pressable>
            <Text style={styles.topLabel}>Masuk Arena Kelas</Text>
            <View style={styles.topSpacer} />
          </View>

          {/* Brand & Instruction */}
          <View style={styles.brandBlock}>
            <DolanLogo size="md" />
            <Text style={styles.title}>ASALink Arena</Text>
            <Text style={styles.subtitle}>Masukkan kode yang tampil di smartboard kelas.</Text>
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>
            <View>
              <Text style={styles.label}>Kode room (6 digit)</Text>
              <TextInput
                value={gameService.formatRoomCode(roomCode)}
                onChangeText={handleCodeChange}
                keyboardType="number-pad"
                placeholder="482 913"
                placeholderTextColor="#475569"
                maxLength={7}
                style={styles.codeInput}
              />
            </View>

            <View>
              <Text style={styles.label}>Nama panggilan</Text>
              <TextInput
                value={nickname}
                onChangeText={(text) => {
                  setNickname(text);
                  if (error) setError(null);
                }}
                placeholder="Contoh: Rara"
                placeholderTextColor="#64748B"
                maxLength={24}
                style={styles.nickInput}
              />
            </View>

            <Pressable
              onPress={() => setScannerOpen(true)}
              style={({ pressed }) => [styles.qrBtn, pressed && { opacity: 0.85 }]}
            >
              <QrCode size={18} color="#5EEAD4" />
              <Text style={styles.qrBtnText}>Pindai QR di smartboard</Text>
            </Pressable>
          </View>

          {/* Demo room quick buttons */}
          <View style={styles.demoSection}>
            <Text style={styles.demoHint}>
              Room aktif kelas XI IPA 2 (ketuk untuk mengisi):
            </Text>
            <View style={styles.demoRow}>
              <Pressable
                onPress={() => {
                  setRoomCode('482913');
                  setError(null);
                }}
                style={styles.demoChip}
              >
                <Text style={styles.demoCode}>482 913</Text>
                <Text style={styles.demoName} numberOfLines={1}>
                  Speed Clash · Mat Bab 3
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setRoomCode('731504');
                  setError(null);
                }}
                style={styles.demoChip}
              >
                <Text style={styles.demoCode}>731 504</Text>
                <Text style={styles.demoName} numberOfLines={1}>
                  Rebut Sawah · Mat Bab 2
                </Text>
              </Pressable>
            </View>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <AlertCircle size={18} color="#FDA4AF" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [styles.submitBtn, pressed && { opacity: 0.9 }]}
          >
            <Text style={styles.submitText}>Masuk arena</Text>
            <ArrowRight size={18} color="#FFFFFF" />
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <QRScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleQRDetected}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0F0F2E',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 18,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#CBD5E1',
  },
  topSpacer: {
    width: 44,
  },
  brandBlock: {
    alignItems: 'center',
    marginTop: 4,
  },
  title: {
    marginTop: 14,
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: '#CBD5E1',
    textAlign: 'center',
    maxWidth: 280,
  },
  formCard: {
    borderRadius: 24,
    backgroundColor: '#16163F',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 18,
    gap: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#CBD5E1',
    marginBottom: 8,
  },
  codeInput: {
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: '#0F0F2E',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '800',
    color: '#FDBA74',
    letterSpacing: 4,
    fontVariant: ['tabular-nums'],
  },
  nickInput: {
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: '#0F0F2E',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  qrBtn: {
    minHeight: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  qrBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5EEAD4',
  },
  demoSection: {
    gap: 8,
  },
  demoHint: {
    fontSize: 11,
    fontWeight: '500',
    color: '#94A3B8',
    paddingHorizontal: 2,
  },
  demoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  demoChip: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  demoCode: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FDBA74',
    fontVariant: ['tabular-nums'],
  },
  demoName: {
    marginTop: 2,
    fontSize: 11,
    color: '#CBD5E1',
  },
  errorBox: {
    borderRadius: 14,
    backgroundColor: 'rgba(244,63,94,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(251,113,133,0.35)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: '#FECDD3',
    lineHeight: 17,
  },
  submitBtn: {
    marginTop: 'auto',
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#F97316',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#F97316',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  submitText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
