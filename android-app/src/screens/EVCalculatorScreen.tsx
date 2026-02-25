import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput } from 'react-native';
import { TrendingUp, TrendingDown } from 'lucide-react-native';
import Card from '../components/Card';
import { colors, spacing, typography, radius } from '../theme';

function InputField({
  label,
  value,
  onChangeText,
  hint,
  prefix,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  hint?: string;
  prefix?: string;
}) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        {prefix && <Text style={styles.prefix}>{prefix}</Text>}
        <TextInput
          style={[styles.input, prefix ? { paddingLeft: 28 } : undefined]}
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          placeholderTextColor={colors.textFaint}
          placeholder="0"
        />
      </View>
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

export default function EVCalculatorScreen() {
  const [odds, setOdds] = useState('2.10');
  const [winProb, setWinProb] = useState('52');
  const [stake, setStake] = useState('100');

  const calc = useMemo(() => {
    const o = parseFloat(odds) || 0;
    const p = parseFloat(winProb) / 100 || 0;
    const s = parseFloat(stake) || 0;
    const q = 1 - p;

    if (o <= 0 || p <= 0 || p >= 1) return null;

    const impliedProb = 1 / o;
    const bookieMargin = (1 / o - 1) * 100;
    const evPct = (p * o - 1) * 100;
    const evDollar = s * (p * o - 1);
    const clv = ((p - impliedProb) / impliedProb) * 100;

    return { impliedProb: impliedProb * 100, evPct, evDollar, clv, isPositive: evPct > 0 };
  }, [odds, winProb, stake]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Expected Value Calculator</Text>
      <Text style={styles.subtitle}>Quantify your edge on every bet</Text>

      <Card style={styles.card}>
        <Text style={styles.sectionLabel}>Inputs</Text>
        <InputField
          label="Bookmaker Decimal Odds"
          value={odds}
          onChangeText={setOdds}
          hint={calc ? `Implied probability: ${calc.impliedProb.toFixed(1)}%` : undefined}
        />
        <InputField
          label="Your Win Probability (%)"
          value={winProb}
          onChangeText={setWinProb}
          hint="Your model's true probability"
        />
        <InputField
          label="Stake Amount"
          value={stake}
          onChangeText={setStake}
          prefix="$"
          hint="How much you plan to bet"
        />
      </Card>

      {calc ? (
        <>
          {/* EV Result */}
          <View style={[styles.evBox, { backgroundColor: calc.isPositive ? colors.emeraldBg : colors.roseBg, borderColor: calc.isPositive ? colors.emerald + '50' : colors.rose + '50' }]}>
            <View style={styles.evHeader}>
              {calc.isPositive ? <TrendingUp size={20} color={colors.emerald} /> : <TrendingDown size={20} color={colors.rose} />}
              <Text style={[styles.evLabel, { color: calc.isPositive ? colors.emerald : colors.rose }]}>
                Expected Value
              </Text>
            </View>
            <Text style={[styles.evPct, { color: calc.isPositive ? colors.emerald : colors.rose }]}>
              {calc.isPositive ? '+' : ''}{calc.evPct.toFixed(2)}%
            </Text>
            <Text style={[styles.evDollar, { color: calc.isPositive ? colors.emerald : colors.rose }]}>
              {calc.isPositive ? '+' : ''}${calc.evDollar.toFixed(2)} per bet
            </Text>
          </View>

          <Card style={styles.card}>
            <Text style={styles.sectionLabel}>Detailed Analysis</Text>
            {[
              { label: 'Your Win Probability', value: `${winProb}%`, color: colors.blue },
              { label: 'Bookmaker Implied Prob', value: `${calc.impliedProb.toFixed(2)}%`, color: colors.textMuted },
              { label: 'Edge (Your % - Implied %)', value: `${(parseFloat(winProb) - calc.impliedProb).toFixed(2)}%`, color: parseFloat(winProb) - calc.impliedProb >= 0 ? colors.emerald : colors.rose },
              { label: 'Closing Line Value (CLV)', value: `${calc.clv >= 0 ? '+' : ''}${calc.clv.toFixed(2)}%`, color: calc.clv >= 0 ? colors.emerald : colors.rose },
              { label: 'Expected Profit per Bet', value: `${calc.evDollar >= 0 ? '+' : ''}$${calc.evDollar.toFixed(2)}`, color: calc.isPositive ? colors.emerald : colors.rose },
            ].map(row => (
              <View key={row.label} style={styles.analysisRow}>
                <Text style={styles.analysisLabel}>{row.label}</Text>
                <Text style={[styles.analysisValue, { color: row.color }]}>{row.value}</Text>
              </View>
            ))}
          </Card>

          <Card style={styles.card}>
            <Text style={styles.sectionLabel}>Formula</Text>
            <Text style={styles.formulaText}>
              EV = (Win Prob × Decimal Odds) − 1
            </Text>
            <Text style={styles.formulaExample}>
              = ({winProb}% × {odds}) − 1{'\n'}
              = {(parseFloat(winProb) / 100 * (parseFloat(odds) || 0)).toFixed(4)} − 1{'\n'}
              = {calc.evPct >= 0 ? '+' : ''}{calc.evPct.toFixed(4)}
            </Text>
          </Card>

          <Card style={[styles.card, { backgroundColor: calc.isPositive ? colors.emeraldBg : colors.roseBg }]}>
            <Text style={[styles.verdictText, { color: calc.isPositive ? colors.emerald : colors.rose }]}>
              {calc.isPositive
                ? '✓ POSITIVE EV — This bet has an expected edge. Size appropriately using Kelly Criterion.'
                : '✗ NEGATIVE EV — Avoid this bet. The bookmaker has an advantage on this market.'}
            </Text>
          </Card>
        </>
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>Enter odds and your probability estimate to calculate EV.</Text>
        </View>
      )}

      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  title: { color: colors.text, fontSize: typography.xl, fontWeight: '700', marginBottom: spacing.xs },
  subtitle: { color: colors.textMuted, fontSize: typography.sm, marginBottom: spacing.lg },
  card: { marginBottom: spacing.md },
  sectionLabel: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.md },
  formGroup: { marginBottom: spacing.md },
  label: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '600', marginBottom: spacing.xs },
  inputWrap: { position: 'relative' },
  prefix: { position: 'absolute', left: 12, top: 13, color: colors.textMuted, fontSize: typography.md, zIndex: 1 },
  input: { backgroundColor: colors.bgSubtle, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, fontSize: typography.md },
  hint: { color: colors.textFaint, fontSize: typography.xs, marginTop: spacing.xs },
  evBox: { borderWidth: 1, borderRadius: radius.xl, padding: spacing.xl, marginBottom: spacing.md, alignItems: 'center' },
  evHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  evLabel: { fontSize: typography.md, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  evPct: { fontSize: 40, fontWeight: '700', marginBottom: spacing.xs },
  evDollar: { fontSize: typography.md, fontWeight: '600' },
  analysisRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderFaint },
  analysisLabel: { color: colors.textMuted, fontSize: typography.sm, flex: 1 },
  analysisValue: { fontSize: typography.sm, fontWeight: '700' },
  formulaText: { color: colors.text, fontSize: typography.sm, fontFamily: 'monospace', marginBottom: spacing.sm },
  formulaExample: { color: colors.textMuted, fontSize: typography.xs, fontFamily: 'monospace', lineHeight: 18 },
  verdictText: { fontSize: typography.sm, fontWeight: '600', lineHeight: 20 },
  placeholder: { alignItems: 'center', paddingVertical: spacing.xxxl },
  placeholderText: { color: colors.textFaint, fontSize: typography.sm, textAlign: 'center' },
});
