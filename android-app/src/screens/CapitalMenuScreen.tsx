import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PieChart, Repeat, ChevronRight } from 'lucide-react-native';
import { CapitalStackParamList } from '../navigation/AppNavigator';
import { colors, spacing, typography, radius } from '../theme';

type Nav = NativeStackNavigationProp<CapitalStackParamList, 'CapitalMenu'>;

const TOOLS = [
  {
    screen: 'CapitalAllocation' as const,
    icon: <PieChart size={24} color={colors.emerald} />,
    title: 'Capital Allocation',
    subtitle: 'Manage your total net worth across betting, crypto, real estate, and cash.',
    badge: 'Portfolio',
    badgeColor: colors.emerald,
  },
  {
    screen: 'CycleBetting' as const,
    icon: <Repeat size={24} color={colors.yellow} />,
    title: 'Cycle Betting Engine',
    subtitle: 'Ladder-based progressive betting system targeting 50% capital growth per cycle.',
    badge: 'Strategy',
    badgeColor: colors.yellow,
  },
];

export default function CapitalMenuScreen() {
  const nav = useNavigation<Nav>();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Capital Management</Text>
      <Text style={styles.subtitle}>Strategic allocation and progressive betting systems</Text>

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
        <Text style={styles.infoTitle}>Syndicate Capital Framework</Text>
        <Text style={styles.infoText}>
          Professional syndicates treat betting as one asset class within a diversified portfolio. Maintain a strict allocation policy and never risk more than your designated betting bankroll — keeping emergency funds and long-term savings fully separate.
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
  infoTitle: { color: colors.emerald, fontSize: typography.sm, fontWeight: '700', marginBottom: spacing.sm },
  infoText: { color: colors.textMuted, fontSize: typography.xs, lineHeight: 18 },
});
