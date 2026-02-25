import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calculator, TrendingUp, BarChart3, ChevronRight } from 'lucide-react-native';
import { ToolsStackParamList } from '../navigation/AppNavigator';
import { colors, spacing, typography, radius } from '../theme';

type Nav = NativeStackNavigationProp<ToolsStackParamList, 'ToolsMenu'>;

const TOOLS = [
  {
    screen: 'KellyCalculator' as const,
    icon: <Calculator size={24} color={colors.blue} />,
    title: 'Kelly Calculator',
    subtitle: 'Optimal position sizing based on your edge and bankroll.',
    badge: 'Core',
    badgeColor: colors.blue,
  },
  {
    screen: 'EVCalculator' as const,
    icon: <TrendingUp size={24} color={colors.emerald} />,
    title: 'EV Calculator',
    subtitle: 'Calculate expected value and closing line value for any bet.',
    badge: 'Essential',
    badgeColor: colors.emerald,
  },
  {
    screen: 'MonteCarlo' as const,
    icon: <BarChart3 size={24} color={colors.purple} />,
    title: 'Monte Carlo Simulator',
    subtitle: 'Run 300 simulations to understand your risk of ruin and growth trajectory.',
    badge: 'Advanced',
    badgeColor: colors.purple,
  },
];

export default function CalculatorsMenuScreen() {
  const nav = useNavigation<Nav>();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Quantitative Tools</Text>
      <Text style={styles.subtitle}>Mathematical frameworks for professional betting analysis</Text>

      {TOOLS.map(tool => (
        <TouchableOpacity key={tool.screen} style={styles.card} onPress={() => nav.navigate(tool.screen)}>
          <View style={[styles.iconBox, { backgroundColor: tool.badgeColor + '15' }]}>{tool.icon}</View>
          <View style={styles.cardBody}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{tool.title}</Text>
              <View style={[styles.badge, { backgroundColor: tool.badgeColor + '20' }]}>
                <Text style={[styles.badgeText, { color: tool.badgeColor }]}>{tool.badge}</Text>
              </View>
            </View>
            <Text style={styles.cardSubtitle}>{tool.subtitle}</Text>
          </View>
          <ChevronRight size={18} color={colors.textFaint} />
        </TouchableOpacity>
      ))}

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Why Use Quant Tools?</Text>
        <Text style={styles.infoText}>
          Professional bettors use mathematical frameworks to ensure every decision is grounded in probability and statistics — not gut feeling. Kelly Criterion maximizes long-run growth while preventing overbetting.
        </Text>
      </View>

      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  title: { color: colors.text, fontSize: typography.xxl, fontWeight: '700', marginBottom: spacing.xs },
  subtitle: { color: colors.textMuted, fontSize: typography.sm, marginBottom: spacing.xl, lineHeight: 18 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  iconBox: { width: 52, height: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  cardTitle: { color: colors.text, fontSize: typography.md, fontWeight: '700' },
  badge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  badgeText: { fontSize: typography.xs, fontWeight: '700' },
  cardSubtitle: { color: colors.textMuted, fontSize: typography.xs, lineHeight: 16 },
  infoBox: { backgroundColor: colors.bgCard, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, marginTop: spacing.md },
  infoTitle: { color: colors.blue, fontSize: typography.sm, fontWeight: '700', marginBottom: spacing.sm },
  infoText: { color: colors.textMuted, fontSize: typography.xs, lineHeight: 18 },
});
