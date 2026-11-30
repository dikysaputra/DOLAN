import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Sprout, Wheat } from 'lucide-react-native';
import type { GridTile, TeamId } from '../types';

interface GridBoardProps {
  grid: GridTile[][];
  availableCoords: Set<string>;
  selectedCoord: string | null;
  onSelectTile: (tile: GridTile) => void;
  disabled?: boolean;
}

const TEAM_COLORS: Record<TeamId, { bg: string; circleText: string }> = {
  A: { bg: '#2F5FE8', circleText: '#2F5FE8' },
  B: { bg: '#F97316', circleText: '#F97316' },
  C: { bg: '#14B8A6', circleText: '#0F766E' },
  D: { bg: '#EC4899', circleText: '#BE185D' },
};

export const GridBoard: React.FC<GridBoardProps> = ({
  grid,
  availableCoords,
  selectedCoord,
  onSelectTile,
  disabled = false,
}) => {
  return (
    <View style={styles.board}>
      {grid.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.row}>
          {row.map((tile) => {
            const coordKey = `${tile.row}-${tile.col}`;
            const isAvailable = availableCoords.has(coordKey);
            const isSelected = selectedCoord === coordKey;
            const teamStyle = tile.owner ? TEAM_COLORS[tile.owner] : null;

            if (tile.owner && teamStyle) {
              return (
                <View key={coordKey} style={[styles.tile, { backgroundColor: teamStyle.bg }]}>
                  <View style={styles.teamCircle}>
                    <Text style={[styles.teamLetter, { color: teamStyle.circleText }]}>
                      {tile.owner}
                    </Text>
                  </View>
                  <Text style={styles.ownerPoints}>{tile.points}</Text>
                </View>
              );
            }

            if (tile.isLumbung) {
              return (
                <Pressable
                  key={coordKey}
                  disabled={disabled || !isAvailable}
                  onPress={() => onSelectTile(tile)}
                  style={[
                    styles.tile,
                    isSelected
                      ? styles.lumbungSelected
                      : isAvailable
                        ? styles.lumbungAvailable
                        : styles.lumbungLocked,
                  ]}
                >
                  <Wheat size={15} color={isAvailable || isSelected ? '#0F0F2E' : '#FDE68A'} />
                  <Text
                    style={[
                      styles.lumbungLabel,
                      { color: isAvailable || isSelected ? '#0F0F2E' : '#FDE68A' },
                    ]}
                  >
                    Lumbung
                  </Text>
                  <Text
                    style={[
                      styles.lumbungPts,
                      { color: isAvailable || isSelected ? '#0F0F2E' : '#FDE68A' },
                    ]}
                  >
                    {tile.points}
                  </Text>
                </Pressable>
              );
            }

            if (isAvailable) {
              return (
                <Pressable
                  key={coordKey}
                  disabled={disabled}
                  onPress={() => onSelectTile(tile)}
                  style={[
                    styles.tile,
                    isSelected ? styles.availableSelected : styles.availableIdle,
                  ]}
                >
                  <Sprout size={15} color={isSelected ? '#0F0F2E' : '#5EEAD4'} />
                  <Text
                    style={[
                      styles.availablePts,
                      { color: isSelected ? '#0F0F2E' : '#5EEAD4' },
                    ]}
                  >
                    {tile.points}
                  </Text>
                </Pressable>
              );
            }

            return (
              <View key={coordKey} style={[styles.tile, styles.neutralTile]}>
                <Text style={styles.neutralCoord}>{tile.coordLabel}</Text>
                <Text style={styles.neutralPts}>{tile.points}</Text>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  board: {
    backgroundColor: '#14143A',
    padding: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  tile: {
    flex: 1,
    minHeight: 58,
    borderRadius: 12,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamLetter: {
    fontSize: 12,
    fontWeight: '800',
  },
  ownerPoints: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  lumbungSelected: {
    backgroundColor: '#FBBF24',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  lumbungAvailable: {
    backgroundColor: 'rgba(251,191,36,0.9)',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FFFFFF',
  },
  lumbungLocked: {
    backgroundColor: 'rgba(251,191,36,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.45)',
  },
  lumbungLabel: {
    fontSize: 8,
    fontWeight: '700',
    marginTop: 2,
  },
  lumbungPts: {
    fontSize: 10,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  availableSelected: {
    backgroundColor: '#5EEAD4',
    borderWidth: 2,
    borderColor: '#F97316',
  },
  availableIdle: {
    backgroundColor: 'rgba(94,234,212,0.12)',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(94,234,212,0.75)',
  },
  availablePts: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  neutralTile: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  neutralCoord: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '500',
  },
  neutralPts: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
