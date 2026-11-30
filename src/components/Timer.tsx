import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Clock } from 'lucide-react-native';

interface TimerProps {
  secondsLeft: number;
  totalSeconds: number;
  compact?: boolean;
  labelPrefix?: string;
}

export const Timer: React.FC<TimerProps> = ({
  secondsLeft,
  totalSeconds,
  compact = false,
  labelPrefix = 'sisa',
}) => {
  const ratio = totalSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalSeconds)) : 0;
  const isUrgent = secondsLeft <= 5;

  if (compact) {
    return (
      <View
        style={[
          styles.compactBadge,
          isUrgent ? styles.compactUrgent : styles.compactNormal,
        ]}
      >
        <Clock size={14} color={isUrgent ? '#FCA5A5' : '#FDBA74'} />
        <Text style={[styles.compactText, { color: isUrgent ? '#FCA5A5' : '#FDBA74' }]}>
          {secondsLeft} dtk
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.leftLabel}>
          <Clock size={14} color={isUrgent ? '#FB7185' : '#5EEAD4'} />
          <Text style={styles.smartboardText}>Lihat juga di smartboard</Text>
        </View>
        <Text style={[styles.timeText, { color: isUrgent ? '#FDA4AF' : '#FDBA74' }]}>
          {labelPrefix} {secondsLeft} detik
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${ratio * 100}%`,
              backgroundColor: isUrgent ? '#FB7185' : '#F97316',
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  compactBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  compactUrgent: {
    backgroundColor: 'rgba(244,63,94,0.2)',
    borderColor: 'rgba(251,113,133,0.3)',
  },
  compactNormal: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  compactText: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  container: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  leftLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smartboardText: {
    fontSize: 12,
    color: '#CBD5E1',
  },
  timeText: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 8,
    width: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
