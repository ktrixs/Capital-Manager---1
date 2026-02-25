import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Calculator, AlertTriangle, TrendingUp } from 'lucide-react-native';
import { calculateKelly } from '../utils/analytics';
import Card from '../components/Card';
import { colors, spacing, typography, radius } from '../theme';

function InputField({
  label,
  value,
  onChangeText,
  hint,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  hint?: string;
}) {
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

const KELLY_FRACTIONS = [0.1, 0.25, 0.5, 0.75, 1.0];

export default function KellyCalculatorScreen() {
  const [bankroll, setBankroll] = useState('10000');
  const [odds, setOdds] = useState('2.10');
  const [winProb, setWinProb] = useState('52');
  const [kellyFraction, setKellyFraction] = useState(0.5);

  const result = useMemo(() => {
    const b = parseFloat(bankroll) || 0;
    const o = parseFloat(odds) || 0;
    const p = parseFloat(winProb) / 100 || 0;
    if (b <= 0 || o <= 1 || p <= 0 || p >= 1) return null;
    return calculateKelly(o, p, b, kellyFraction);
  }, [bankroll, odds, winProb, kellyFraction]);

  const impliedProb = parseFloat(odds) > 0 ? (100 / parseFloat(odds)) : 0;
  const edge = parseFloat(winProb) - impliedProb;
  const hasEdge = edge > 0;
  const isRisky = result !== null && result.percentage > 0.2;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Calculator size={22} color={colors.blue} />
        <Text style={styles.title}>Kelly Criterion Calculator</Text>
      </View>
      <Text style={styles.subtitle}>Optimal position sizing for +EV bets</Text>

      <Card style={styles.card}>
        <Text style={styles.sectionLabel}>Bankroll & Bet Parameters</Text>
        <InputField
          label="Starting Bankroll ($)"
          value={bankroll}
          onChangeText={setBankroll}
          hint="Your total available capital"
        />
        <InputField
          label="Decimal Odds"
          value={odds}
          onChangeText={setOdds}
          hint={`Implied probability: ${impliedProb.toFixed(1)}%`}
        />
        <InputField
          label="Your Win Probability (%)"
          value={winProb}
          onChangeText={setWinProb}
          hint={`Edge: ${edge >= 0 ? '+' : ''}${edge.toFixed(1)}% ${hasEdge ? '✓ Positive EV' : '✗ Negative EV'}`}
        />
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionLabel}>Kelly Fraction</Text>
        <Text style={styles.fractionHint}>
          Fractional Kelly reduces variance. Full Kelly (1.0×) maximizes long-run growth but is aggressive.
        </Text>
        <View style={styles.fractionRow}>
          {KELLY_FRACTIONS.map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.fractionBtn, kellyFraction === f && styles.fractionBtnActive]}
              onPress={() => setKellyFraction(f)}
            >
              <Text style={[styles.fractionBtnText, kellyFraction === f && { color: colors.blue }]}>
                {f === 1.0 ? 'Full' : `${f * 100}%`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      {result !== null ? (
        <>
          {!hasEdge && (
            <View style={styles.warningBox}>
              <AlertTriangle size={16} color={colors.yellow} />
              <Text style={styles.warningText}>
                This bet has negative expected value. Kelly recommends no bet.
              </Text>
            </View>
          )}

          {isRisky && hasEdge && (
            <View style={styles.warningBox}>
              <AlertTriangle size={16} color={colors.rose} />
              <Text style={[styles.warningText, { color: colors.rose }]}>
                Recommended stake exceeds 20% of bankroll — consider using a lower Kelly fraction.
              </Text>
            </View>
          )}

          <Card style={[styles.card, { borderColor: hasEdge ? colors.emerald + '60' : colors.rose + '60' }]}>
            <Text style={styles.sectionLabel}>Recommendation</Text>
            <View style={styles.resultGrid}>
              <View style={styles.resultItem}>
                <Text style={styles.resultLabel}>Recommended Stake</Text>
                <Text style={[styles.resultValue, { color: colors.blue }]}>
                  ${Math.max(0, result.stake).toFixed(2)}
                </Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={styles.resultLabel}>% of Bankroll</Text>
                <Text style={[styles.resultValue, { color: isRisky ? colors.rose : colors.emerald }]}>
                  {(Math.max(0, result.percentage) * 100).toFixed(2)}%
                </Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.resultGrid}>
              <View style={styles.resultItem}>
                <Text style={styles.resultLabel}>Potential Return</Text>
                <Text style={[styles.resultValue, { fontSize: typography.md, color: colors.text }]}>
                  ${(result.stake * (parseFloat(odds) || 0)).toFixed(2)}
                </Text>
              </View>
              <View style={styles.resultItem}>
                <Text style={styles.resultLabel}>Kelly Fraction Used</Text>
                <Text style={[styles.resultValue, { fontSize: typography.md, color: colors.text }]}>
                  {kellyFraction * 100}%
                </Text>
              </View>
            </View>
          </Card>

          <Card style={styles.card}>
            <Text style={styles.sectionLabel}>Edge Analysis</Text>
            <View style={styles.edgeRow}>
              <View style={[styles.edgePill, { backgroundColor: hasEdge ? colors.emeraldBg : colors.roseBg }]}>
                <TrendingUp size={14} color={hasEdge ? colors.emerald : colors.rose} />
                <Text style={[styles.edgePillText, { color: hasEdge ? colors.emerald : colors.rose }]}>
                  Edge: {edge >= 0 ? '+' : ''}{edge.toFixed(2)}%
                </Text>
              </View>
              <View style={[styles.edgePill, { backgroundColor: colors.blueBg }]}>
                <Text style={[styles.edgePillText, { color: colors.blue }]}>
                  Win Prob: {winProb}%
                </Text>
              </View>
              <View style={[styles.edgePill, { backgroundColor: colors.bgCard }]}>
                <Text style={[styles.edgePillText, { color: colors.textMuted }]}>
                  Implied: {impliedProb.toFixed(1)}%
                </Text>
              </View>
            </View>
          </Card>
        </>
      ) : (
        <View style={styles.emptyResult}>
          <Text style={styles.emptyResultText}>Enter valid odds and probability to see recommendation.</Text>
        </View>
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
  subtitle: { color: colors.textMuted, fontSize: typography.sm, marginBottom: spacing.lg },
  card: { marginBottom: spacing.md },
  sectionLabel: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.md },
  formGroup: { marginBottom: spacing.md },
  label: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '600', marginBottom: spacing.xs },
  input: { backgroundColor: colors.bgSubtle, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, fontSize: typography.md },
  hint: { color: colors.textFaint, fontSize: typography.xs, marginTop: spacing.xs },
  fractionHint: { color: colors.textMuted, fontSize: typography.xs, marginBottom: spacing.md },
  fractionRow: { flexDirection: 'row', gap: spacing.sm },
  fractionBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgSubtle, alignItems: 'center' },
  fractionBtnActive: { backgroundColor: colors.blueBg, borderColor: colors.blue },
  fractionBtnText: { color: colors.textMuted, fontSize: typography.sm, fontWeight: '700' },
  warningBox: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start', backgroundColor: colors.yellowBg, borderWidth: 1, borderColor: colors.yellow + '40', borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  warningText: { color: colors.yellow, fontSize: typography.xs, flex: 1, lineHeight: 18 },
  resultGrid: { flexDirection: 'row', gap: spacing.md },
  resultItem: { flex: 1 },
  resultLabel: { color: colors.textMuted, fontSize: typography.xs, marginBottom: spacing.xs },
  resultValue: { fontSize: typography.xxl, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  edgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  edgePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.md },
  edgePillText: { fontSize: typography.xs, fontWeight: '700' },
  emptyResult: { alignItems: 'center', paddingVertical: spacing.xl },
  emptyResultText: { color: colors.textFaint, fontSize: typography.sm, textAlign: 'center' },
});
