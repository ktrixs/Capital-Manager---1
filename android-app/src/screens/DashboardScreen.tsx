import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { DollarSign, Activity, Percent, Clock, TrendingUp, TrendingDown } from 'lucide-react-native';
import { getBets, getStartingBankroll } from '../services/journalService';
import { calculateStats } from '../utils/analytics';
import { Bet, BetResult } from '../types';
import MetricCard from '../components/MetricCard';
import Card from '../components/Card';
import { colors, spacing, typography, radius } from '../theme';

const getPL = (bet: Bet) => {
  if (bet.result === BetResult.WIN) return bet.stake * bet.odds - bet.stake;
  if (bet.result === BetResult.LOSS) return -bet.stake;
  if (bet.result === BetResult.HALF_WIN) return (bet.stake * bet.odds - bet.stake) / 2;
  if (bet.result === BetResult.HALF_LOSS) return -bet.stake / 2;
  return null;
};

export default function DashboardScreen() {
  const [bets, setBets] = useState<Bet[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const loadedBets = await getBets();
    const startBank = await getStartingBankroll();
    setBets(loadedBets);
    if (loadedBets.length > 0) {
      setStats(calculateStats(loadedBets, startBank));
    } else {
      setStats(null);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.blue} />
      </View>
    );
  }

  if (!stats || bets.length === 0) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.emptyContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.blue} />}
      >
        <Activity size={64} color={colors.textFaint} />
        <Text style={styles.emptyTitle}>Dashboard Empty</Text>
        <Text style={styles.emptyText}>
          No betting data found. Go to the{' '}
          <Text style={{ color: colors.blue }}>Journal</Text> tab to log your first bet.
        </Text>
      </ScrollView>
    );
  }

  const activeExposure = bets.filter(b => b.result === BetResult.PENDING).reduce((s, b) => s + b.stake, 0);
  const pendingCount = bets.filter(b => b.result === BetResult.PENDING).length;
  const recentBets = [...bets]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  const sportsPerf = Array.from(new Set(bets.map(b => b.sport)))
    .map(sport => {
      const sb = bets.filter(b => b.sport === sport && b.result !== BetResult.PENDING);
      const totalStake = sb.reduce((s, b) => s + b.stake, 0);
      const profit = sb.reduce((s, b) => {
        const pl = getPL(b);
        return s + (pl ?? 0);
      }, 0);
      const roi = totalStake > 0 ? (profit / totalStake) * 100 : 0;
      return { sport, profit, roi, count: sb.length };
    })
    .filter(s => s.count > 0)
    .sort((a, b) => b.profit - a.profit);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.blue} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <TrendingUp size={22} color={colors.blue} />
        <Text style={styles.headerTitle}>
          AlphaBet<Text style={{ color: colors.blue }}>.ai</Text>
        </Text>
      </View>
      <Text style={styles.pageTitle}>Syndicate Overview</Text>

      {/* Metrics Grid */}
      <View style={styles.metricsRow}>
        <MetricCard
          title="Bankroll"
          value={`$${stats.currentBankroll.toFixed(2)}`}
          change={`${stats.profit >= 0 ? '+' : ''}$${stats.profit.toFixed(2)}`}
          isPositive={stats.profit >= 0}
          icon={<DollarSign size={18} color={colors.blue} />}
        />
        <View style={{ width: spacing.sm }} />
        <MetricCard
          title="Yield (ROI)"
          value={`${stats.roi.toFixed(1)}%`}
          change="All Time"
          isPositive={stats.roi >= 0}
          icon={<Percent size={18} color={colors.emerald} />}
          accentColor={colors.emerald}
        />
      </View>
      <View style={[styles.metricsRow, { marginTop: spacing.sm }]}>
        <MetricCard
          title="Exposure"
          value={`$${activeExposure.toFixed(0)}`}
          change={stats.currentBankroll > 0 ? `${((activeExposure / stats.currentBankroll) * 100).toFixed(1)}% of Bank` : undefined}
          isPositive={true}
          icon={<Activity size={18} color={colors.yellow} />}
          accentColor={colors.yellow}
        />
        <View style={{ width: spacing.sm }} />
        <MetricCard
          title="Pending"
          value={pendingCount.toString()}
          icon={<Clock size={18} color={colors.purple} />}
          accentColor={colors.purple}
        />
      </View>

      {/* Win Rate & Drawdown */}
      <View style={[styles.metricsRow, { marginTop: spacing.sm }]}>
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Win Rate</Text>
          <Text style={[styles.statValue, { color: colors.yellow }]}>{stats.winRate.toFixed(1)}%</Text>
        </Card>
        <View style={{ width: spacing.sm }} />
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Max Drawdown</Text>
          <Text style={[styles.statValue, { color: colors.rose }]}>-{stats.maxDrawdown.toFixed(1)}%</Text>
        </Card>
        <View style={{ width: spacing.sm }} />
        <Card style={styles.statCard}>
          <Text style={styles.statLabel}>Total Bets</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>{stats.totalBets}</Text>
        </Card>
      </View>

      {/* Recent Activity */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {recentBets.map(bet => {
          const pl = getPL(bet);
          const isPending = bet.result === BetResult.PENDING;
          const isPos = pl !== null && pl >= 0;
          return (
            <View key={bet.id} style={styles.betRow}>
              <View style={styles.betLeft}>
                <Text style={styles.betMatch} numberOfLines={1}>{bet.match}</Text>
                <Text style={styles.betSel} numberOfLines={1}>{bet.selection}</Text>
              </View>
              <View style={styles.betRight}>
                <Text style={styles.betOdds}>{bet.odds.toFixed(2)}</Text>
                <Text
                  style={[
                    styles.betPL,
                    {
                      color: isPending
                        ? colors.yellow
                        : pl !== null && pl >= 0
                        ? colors.emerald
                        : colors.rose,
                    },
                  ]}
                >
                  {isPending ? 'PENDING' : `${isPos ? '+' : ''}$${pl!.toFixed(2)}`}
                </Text>
              </View>
            </View>
          );
        })}
      </Card>

      {/* Performance by Sport */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Performance by Sport</Text>
        {sportsPerf.length === 0 ? (
          <Text style={styles.emptyText}>No settled bets yet.</Text>
        ) : (
          sportsPerf.map(item => (
            <View key={item.sport} style={styles.sportRow}>
              <View style={styles.sportHeader}>
                <Text style={styles.sportName}>
                  {item.sport}
                  <Text style={styles.sportCount}> ({item.count})</Text>
                </Text>
                <Text style={[styles.sportPL, { color: item.profit >= 0 ? colors.emerald : colors.rose }]}>
                  {item.profit >= 0 ? '+' : ''}${item.profit.toFixed(0)} ({item.roi.toFixed(1)}%)
                </Text>
              </View>
              <View style={styles.progressBg}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(Math.abs(item.roi) * 2, 100)}%`,
                      backgroundColor: item.roi >= 0 ? colors.emerald : colors.rose,
                    },
                  ]}
                />
              </View>
            </View>
          ))
        )}
      </Card>

      <View style={{ height: spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xxl, gap: spacing.lg },
  emptyTitle: { color: colors.text, fontSize: typography.xl, fontWeight: '700', textAlign: 'center' },
  emptyText: { color: colors.textMuted, fontSize: typography.sm, textAlign: 'center', lineHeight: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  headerTitle: { color: colors.text, fontSize: typography.lg, fontWeight: '700' },
  pageTitle: { color: colors.text, fontSize: typography.xxl, fontWeight: '700', marginBottom: spacing.lg },
  metricsRow: { flexDirection: 'row' },
  statCard: { flex: 1, padding: spacing.md, alignItems: 'center' },
  statLabel: { color: colors.textMuted, fontSize: typography.xs, textTransform: 'uppercase', marginBottom: 4 },
  statValue: { fontSize: typography.lg, fontWeight: '700' },
  sectionCard: { marginTop: spacing.md, padding: spacing.lg },
  sectionTitle: { color: colors.text, fontSize: typography.md, fontWeight: '700', marginBottom: spacing.md },
  betRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderFaint,
  },
  betLeft: { flex: 1, marginRight: spacing.sm },
  betMatch: { color: colors.text, fontSize: typography.sm, fontWeight: '600' },
  betSel: { color: colors.textMuted, fontSize: typography.xs, marginTop: 2 },
  betRight: { alignItems: 'flex-end' },
  betOdds: { color: colors.textMuted, fontSize: typography.xs },
  betPL: { fontSize: typography.sm, fontWeight: '700', marginTop: 2 },
  sportRow: { marginBottom: spacing.md },
  sportHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  sportName: { color: colors.textMuted, fontSize: typography.sm },
  sportCount: { color: colors.textFaint, fontSize: typography.xs },
  sportPL: { fontSize: typography.xs, fontWeight: '600' },
  progressBg: { height: 6, backgroundColor: colors.bgSubtle, borderRadius: 3 },
  progressFill: { height: 6, borderRadius: 3 },
});
