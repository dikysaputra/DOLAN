import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { QrCode, X } from 'lucide-react-native';

interface QRScannerModalProps {
  open: boolean;
  onClose: () => void;
  onDetected: (code: string) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({ open, onClose, onDetected }) => {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <QrCode size={20} color="#5EEAD4" />
              <Text style={styles.title}>Pindai QR Smartboard</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <X size={20} color="#CBD5E1" />
            </Pressable>
          </View>

          <View style={styles.scannerBox}>
            <View style={styles.frameCorner} />
            <QrCode size={56} color="#5EEAD4" />
            <Text style={styles.hint}>
              Mode simulasi kamera aktif. Pilih QR room yang tampil di smartboard kelas:
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => onDetected('482913')}
              style={styles.demoBtn}
            >
              <Text style={styles.demoCode}>482 913</Text>
              <Text style={styles.demoLabel}>Speed Clash · Matematika Bab 3</Text>
            </Pressable>
            <Pressable
              onPress={() => onDetected('731504')}
              style={styles.demoBtn}
            >
              <Text style={styles.demoCode}>731 504</Text>
              <Text style={styles.demoLabel}>Rebut Sawah · Matematika Bab 2</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    backgroundColor: '#16163F',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 20,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerBox: {
    borderRadius: 20,
    backgroundColor: '#0F0F2E',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(94,234,212,0.5)',
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  frameCorner: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  hint: {
    fontSize: 12,
    color: '#CBD5E1',
    textAlign: 'center',
    lineHeight: 18,
  },
  actions: {
    gap: 10,
  },
  demoBtn: {
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  demoCode: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FDBA74',
    fontVariant: ['tabular-nums'],
  },
  demoLabel: {
    marginTop: 2,
    fontSize: 12,
    color: '#E2E8F0',
  },
});
