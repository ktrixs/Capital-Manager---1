import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, radius } from '../theme';
import { BetResult } from '../types';

interface ResultBadgeProps {
  result: BetResult;
}

export const ResultBadge: React.FC<ResultBadgeProps> = ({ result }) => {
  const config = {
    [BetResult.WIN]: { bg: colors.emeraldBg, text: colors.emerald, label: 'WIN' },
    [BetResult.LOSS]: { bg: colors.roseBg, text: colors.rose, label: 'LOSS' },
    [BetResult.PENDING]: { bg: colors.yellowBg, text: colors.yellow, label: 'PENDING' },
    [BetResult.PUSH]: { bg: colors.bgCard, text: colors.textMuted, label: 'PUSH' },
    [BetResult.HALF_WIN]: { bg: colors.emeraldBg, text: colors.emerald, label: '½ WIN' },
    [BetResult.HALF_LOSS]: { bg: colors.roseBg, text: colors.rose, label: '½ LOSS' },
  };

  const c = config[result];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.text, { color: c.text }]}>{c.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: typography.xs,
    fontWeight: '700',
  },
});
