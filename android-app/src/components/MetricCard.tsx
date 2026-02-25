import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrendingUp, TrendingDown } from 'lucide-react-native';
import { colors, spacing, typography, radius } from '../theme';

interface MetricCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  icon: React.ReactNode;
  accentColor?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  isPositive,
  icon,
  accentColor = colors.blue,
}) => (
  <View style={styles.card}>
    <View style={styles.header}>
      <View style={[styles.iconBox, { backgroundColor: accentColor + '20' }]}>{icon}</View>
      {change != null && (
        <View style={styles.changeRow}>
          {isPositive ? (
            <TrendingUp size={12} color={colors.emerald} />
          ) : (
            <TrendingDown size={12} color={colors.rose} />
          )}
          <Text style={[styles.change, { color: isPositive ? colors.emerald : colors.rose }]}>
            {' '}{change}
          </Text>
        </View>
      )}
    </View>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  iconBox: {
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  change: {
    fontSize: typography.xs,
    fontWeight: '600',
  },
  title: {
    color: colors.textMuted,
    fontSize: typography.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  value: {
    color: colors.text,
    fontSize: typography.xxl,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});

export default MetricCard;
