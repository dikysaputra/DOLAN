import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Sparkles, XCircle } from 'lucide-react-native';
import type { OptionKey } from '../types';

interface AnswerButtonProps {
  optionKey: OptionKey;
  text: string;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
  revealState?: 'idle' | 'correct' | 'wrong' | 'dimmed';
  voteCount?: number;
  isTopSuggestion?: boolean;
  layout?: 'grid' | 'row';
}

const OPTION_BG: Record<OptionKey, string> = {
  A: '#A5B4FC',
  B: '#FDBA74',
  C: '#5EEAD4',
  D: '#F9A8D4',
};

export const AnswerButton: React.FC<AnswerButtonProps> = ({
  optionKey,
  text,
  onPress,
  disabled = false,
  selected = false,
  revealState = 'idle',
  voteCount,
  isTopSuggestion = false,
  layout = 'grid',
}) => {
  const bgColor = OPTION_BG[optionKey];

  const borderStyle =
    revealState === 'correct'
      ? { borderWidth: 3, borderColor: '#FFFFFF' }
      : revealState === 'wrong'
        ? { borderWidth: 3, borderColor: '#F43F5E' }
        : selected
          ? { borderWidth: 3, borderColor: '#FFFFFF' }
          : isTopSuggestion
            ? { borderWidth: 2.5, borderColor: '#F97316' }
            : { borderWidth: 0 };

  const opacity = revealState === 'dimmed' ? 0.45 : 1;

  if (layout === 'row') {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={({ pressed }) => [
          styles.rowBtn,
          { backgroundColor: bgColor, opacity: pressed && !disabled ? 0.9 : opacity },
          borderStyle,
        ]}
      >
        <View style={styles.rowLeft}>
          <View style={styles.rowBadge}>
            <Text style={styles.badgeText}>{optionKey}</Text>
          </View>
          <Text style={styles.rowText}>{text}</Text>
        </View>

        {typeof voteCount === 'number' ? (
          <View style={styles.voteRow}>
            {isTopSuggestion ? (
              <View style={styles.suggestionPill}>
                <Sparkles size={12} color="#FDBA74" />
                <Text style={styles.suggestionText}>Saran</Text>
              </View>
            ) : null}
            <View style={styles.votePill}>
              <Text style={styles.voteText}>{voteCount} suara</Text>
            </View>
          </View>
        ) : null}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.gridBtn,
        { backgroundColor: bgColor, opacity: pressed && !disabled ? 0.9 : opacity },
        borderStyle,
      ]}
    >
      <View style={styles.gridTop}>
        <View style={styles.gridBadge}>
          <Text style={styles.badgeText}>{optionKey}</Text>
        </View>
        {revealState === 'correct' ? <CheckCircle2 size={20} color="#0F0F2E" /> : null}
        {revealState === 'wrong' ? <XCircle size={20} color="#BE123C" /> : null}
      </View>

      <Text style={styles.gridText}>{text}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  rowBtn: {
    width: '100%',
    minHeight: 58,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rowBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(15,15,46,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#0F0F2E',
  },
  voteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  suggestionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0F0F2E',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  suggestionText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FDBA74',
  },
  votePill: {
    backgroundColor: 'rgba(255,255,255,0.65)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  voteText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F0F2E',
    fontVariant: ['tabular-nums'],
  },
  gridBtn: {
    flex: 1,
    minHeight: 108,
    borderRadius: 18,
    padding: 14,
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  gridTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gridBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(15,15,46,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F0F2E',
  },
  gridText: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '700',
    color: '#0F0F2E',
    lineHeight: 20,
  },
});
