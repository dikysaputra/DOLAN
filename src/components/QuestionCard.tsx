import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Timer } from './Timer';
import type { BloomLevel } from '../types';

interface QuestionCardProps {
  questionText: string;
  subject?: string;
  bloom?: BloomLevel;
  secondsLeft?: number;
  totalSeconds?: number;
  showTimer?: boolean;
  variant?: 'dark' | 'light';
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  questionText,
  subject,
  bloom,
  secondsLeft,
  totalSeconds,
  showTimer = true,
  variant = 'dark',
}) => {
  const isDark = variant === 'dark';

  return (
    <View style={[styles.card, isDark ? styles.cardDark : styles.cardLight]}>
      {(subject || bloom) && (
        <View style={styles.metaRow}>
          {subject ? (
            <Text style={[styles.metaText, isDark ? styles.metaDark : styles.metaLight]}>
              {subject}
            </Text>
          ) : null}
          {subject && bloom ? (
            <Text style={[styles.metaText, isDark ? styles.metaDark : styles.metaLight]}>·</Text>
          ) : null}
          {bloom ? (
            <Text style={[styles.metaText, isDark ? styles.metaDark : styles.metaLight]}>
              Level {bloom}
            </Text>
          ) : null}
        </View>
      )}

      <Text style={[styles.questionText, isDark ? styles.textDark : styles.textLight]}>
        {questionText}
      </Text>

      {showTimer && typeof secondsLeft === 'number' && typeof totalSeconds === 'number' ? (
        <View style={styles.timerWrap}>
          <Timer secondsLeft={secondsLeft} totalSeconds={totalSeconds} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
  },
  cardDark: {
    backgroundColor: '#191945',
    borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000000',
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  cardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(226,232,240,0.8)',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  metaDark: {
    color: '#CBD5E1',
  },
  metaLight: {
    color: '#64748B',
  },
  questionText: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: '700',
  },
  textDark: {
    color: '#FFFFFF',
  },
  textLight: {
    color: '#0F172A',
  },
  timerWrap: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
});
