import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Play, BarChart3 } from 'lucide-react-native';
import { LineChart } from 'react-native-gifted-charts';
import { runMonteCarlo } from '../utils/analytics';
import Card from '../components/Card';
import { colors, spacing, typography, radius } from '../theme';

function InputField({ label, value, onChangeText, hint }: { label: string; value: string; onChangeText: (t: string) => void; hint?: string }) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType="decimal-pad"
        placeholderTextColor={colors.textFaint}
        placeholder="0"
      />
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

export default function MonteCarloScreen() {
  const [bankroll, setBankroll] = useState('10000');
  const [winRate, setWinRate] = useState('55');
  const [avgOdds, setAvgOdds] = useState('1.95');
  const [betFraction, setBetFraction] = useState('2');
  const [numBets, setNumBets] = useState('500');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof runMonteCarlo> | null>(null);

  const runSim = useCallback(() => {
    setRunning(true);
    setTimeout(() => {
      const r = runMonteCarlo(
        parseFloat(bankroll) || 10000,
        parseFloat(winRate) / 100 || 0.55,
        parseFloat(avgOdds) || 1.95,
        parseFloat(betFraction) / 100 || 0.02,
        parseInt(numBets) || 500,
        300,
      );
      setResult(r);
      setRunning(false);
    }, 50);
  }, [bankroll, winRate, avgOdds, betFraction, numBets]);

  const startBankroll = parseFloat(bankroll) || 10000;

  // Build chart data from result distribution
  const chartData = result
    ? [
        { value: result.p10, label: 'P10', dataPointText: '' },
        { value: result.median, label: 'Med', dataPointText: '' },
        { value: result.p90, label: 'P90', dataPointText: '' },
      ]
    : [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <BarChart3 size={22} color={colors.blue} />
        <Text style={styles.title}>Monte Carlo Simulator</Text>
      </View>
      <Text style={styles.subtitle}>Simulate thousands of betting scenarios to understand your risk profile</Text>

      <Card style={styles.card}>
        <Text style={styles.sectionLabel}>Simulation Parameters</Text>
        <InputField label="Starting Bankroll ($)" value={bankroll} onChangeText={setBankroll} />
        <InputField
          label="Win Rate (%)"
          value={winRate}
          onChangeText={setWinRate}
          hint="Your historical or model-estimated win rate"
        />
        <InputField
          label="Average Odds"
          value={avgOdds}
          onChangeText={setAvgOdds}
          hint="Average decimal odds of your bets"
        />
        <InputField
          label="Bet Size (% of Bankroll)"
          value={betFraction}
          onChangeText={setBetFraction}
          hint="e.g. 2 = 2% of bankroll per bet"
        />
        <InputField
          label="Number of Bets"
          value={numBets}
          onChangeText={setNumBets}
          hint="Total bets to simulate per run"
        />
      </Card>

      <TouchableOpacity style={styles.runBtn} onPress={runSim} disabled={running}>
        {running ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Play size={16} color="#fff" fill="#fff" />
        )}
        <Text style={styles.runBtnText}>{running ? 'Running 300 Simulations...' : 'Run Simulation'}</Text>
      </TouchableOpacity>

      {result && (
        <>
          {/* Outcome Cards */}
          <View style={styles.outcomesRow}>
            <View style={[styles.outcomeCard, { borderColor: colors.emerald + '50' }]}>
              <Text style={styles.outcomeLabel}>Profit Probability</Text>
              <Text style={[styles.outcomeValue, { color: result.profitProbability >= 50 ? colors.emerald : colors.rose }]}>
                {result.profitProbability.toFixed(1)}%
              </Text>
            </View>
            <View style={[styles.outcomeCard, { borderColor: colors.rose + '50' }]}>
              <Text style={styles.outcomeLabel}>Ruin Probability</Text>
              <Text style={[styles.outcomeValue, { color: result.ruinProbability > 5 ? colors.rose : colors.emerald }]}>
                {result.ruinProbability.toFixed(1)}%
              </Text>
            </View>
          </View>

          <Card style={styles.card}>
            <Text style={styles.sectionLabel}>Distribution Percentiles</Text>
            {[
              { label: '10th Percentile (Worst 10%)', value: result.p10, isLow: true },
              { label: '50th Percentile (Median)', value: result.median, isLow: false },
              { label: '90th Percentile (Best 10%)', value: result.p90, isLow: false },
            ].map(row => {
              const delta = row.value - startBankroll;
              const pct = (delta / startBankroll) * 100;
              return (
                <View key={row.label} style={styles.pctRow}>
                  <Text style={styles.pctLabel}>{row.label}</Text>
                  <View style={styles.pctRight}>
                    <Text style={[styles.pctValue, { color: delta >= 0 ? colors.emerald : colors.rose }]}>
                      ${row.value.toFixed(0)}
                    </Text>
                    <Text style={[styles.pctDelta, { color: delta >= 0 ? colors.emerald : colors.rose }]}>
                      {delta >= 0 ? '+' : ''}{pct.toFixed(1)}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </Card>

          <Card style={styles.card}>
            <Text style={styles.sectionLabel}>Expected Outcomes</Text>
            <View style={styles.barGroup}>
              {[
                { label: 'P10', value: result.p10, color: colors.rose },
                { label: 'Median', value: result.median, color: colors.blue },
                { label: 'P90', value: result.p90, color: colors.emerald },
              ].map(item => {
                const maxVal = result.p90 * 1.1;
                const pct = Math.max(5, (item.value / maxVal) * 100);
                return (
                  <View key={item.label} style={styles.barRow}>
                    <Text style={styles.barLabel}>{item.label}</Text>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: item.color }]} />
                    </View>
                    <Text style={[styles.barValue, { color: item.color }]}>${item.value.toFixed(0)}</Text>
                  </View>
                );
              })}
            </View>
          </Card>

          <Card style={[
            styles.card,
            {
              backgroundColor: result.ruinProbability > 10 ? colors.roseBg : result.profitProbability >= 65 ? colors.emeraldBg : colors.blueBg,
              borderColor: result.ruinProbability > 10 ? colors.rose + '50' : result.profitProbability >= 65 ? colors.emerald + '50' : colors.blue + '50',
            },
          ]}>
            <Text style={styles.sectionLabel}>Risk Assessment</Text>
            <Text style={{ color: colors.text, fontSize: typography.sm, lineHeight: 20 }}>
              {result.ruinProbability > 20
                ? '⚠️ HIGH RISK: Your bet sizing is too aggressive. Reduce to <2% of bankroll.'
                : result.ruinProbability > 5
                ? '⚡ MODERATE RISK: Manageable but consider reducing bet size for smoother growth.'
                : result.profitProbability >= 65
                ? '✓ GOOD STRATEGY: Low ruin risk with positive expected outcomes. Maintain discipline.'
                : '◎ NEUTRAL: Strategy shows modest edge. Track results and adjust as needed.'}
            </Text>
          </Card>
        </>
      )}

      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  title: { color: colors.text, fontSize: typography.xl, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: typography.sm, marginBottom: spacing.lg, lineHeight: 18 },
  card: { marginBottom: spacing.md },
  sectionLabel: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.md },
  formGroup: { marginBottom: spacing.md },
  label: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '600', marginBottom: spacing.xs },
  input: { backgroundColor: colors.bgSubtle, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, fontSize: typography.md },
  hint: { color: colors.textFaint, fontSize: typography.xs, marginTop: spacing.xs },
  runBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.blue, paddingVertical: spacing.lg, borderRadius: radius.lg, marginBottom: spacing.lg },
  runBtnText: { color: '#fff', fontSize: typography.md, fontWeight: '700' },
  outcomesRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  outcomeCard: { flex: 1, backgroundColor: colors.bgCard, borderRadius: radius.lg, borderWidth: 1, padding: spacing.lg, alignItems: 'center' },
  outcomeLabel: { color: colors.textMuted, fontSize: typography.xs, textTransform: 'uppercase', marginBottom: spacing.sm },
  outcomeValue: { fontSize: typography.xxxl, fontWeight: '700' },
  pctRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderFaint },
  pctLabel: { color: colors.textMuted, fontSize: typography.xs, flex: 1, paddingRight: spacing.sm },
  pctRight: { alignItems: 'flex-end' },
  pctValue: { fontSize: typography.md, fontWeight: '700' },
  pctDelta: { fontSize: typography.xs, marginTop: 2 },
  barGroup: { gap: spacing.md },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  barLabel: { color: colors.textMuted, fontSize: typography.xs, width: 44 },
  barTrack: { flex: 1, height: 8, backgroundColor: colors.bgSubtle, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  barValue: { fontSize: typography.xs, fontWeight: '700', minWidth: 64, textAlign: 'right' },
});
