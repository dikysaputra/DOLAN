import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext: string;
  progressPercent: number;
  accentColor: 'blue' | 'orange' | 'teal';
}

const BAR_COLORS: Record<StatCardProps['accentColor'], string> = {
  blue: '#2F5FE8',
  orange: '#F97316',
  teal: '#14B8A6',
};

const SUBTEXT_COLORS: Record<StatCardProps['accentColor'], string> = {
  blue: '#2F5FE8',
  orange: '#EA580C',
  teal: '#0F766E',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  progressPercent,
  accentColor,
}) => {
  const clamped = Math.min(100, Math.max(8, progressPercent));

  return (
    <View style={styles.card}>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>
      <Text style={[styles.subtext, { color: SUBTEXT_COLORS[accentColor] }]} numberOfLines={1}>
        {subtext}
      </Text>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: BAR_COLORS[accentColor],
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    justifyContent: 'space-between',
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: '#64748B',
  },
  value: {
    marginTop: 6,
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  subtext: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '600',
  },
  track: {
    marginTop: 10,
    height: 6,
    width: '100%',
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
