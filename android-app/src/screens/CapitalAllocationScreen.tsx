import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PieChart, Target, DollarSign, TrendingUp } from 'lucide-react-native';
import { getAllocationState, saveAllocationState } from '../services/journalService';
import { AllocationState } from '../types';
import Card from '../components/Card';
import { colors, spacing, typography, radius } from '../theme';

const defaultAllocation = (): AllocationState => ({
  assets: { crypto: 0, realEstate: 0, cash: 0, other: 0 },
  policy: { bettingSplit: 5, cryptoSplit: 30, cashSplit: 20, emergencySplit: 10 },
  settings: {
    targetGoal: 100000,
    startNetWorth: 50000,
    exchangeRate: 1.0,
    autoReinvest: false,
    reinvestThreshold: 10,
    frequency: 'Monthly',
  },
  monthlySchedule: {},
});

function SliderRow({
  label,
  value,
  onChange,
  color = colors.blue,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  color?: string;
}) {
  return (
    <View style={styles.sliderRow}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={[styles.sliderValue, { color }]}>{value}%</Text>
      </View>
      <View style={styles.sliderTrack}>
        <View style={[styles.sliderFill, { width: `${value}%`, backgroundColor: color }]} />
      </View>
      <View style={styles.sliderBtns}>
        {[1, 5, 10].map(step => (
          <TouchableOpacity key={`-${step}`} style={styles.sliderBtn} onPress={() => onChange(Math.max(0, value - step))}>
            <Text style={styles.sliderBtnText}>-{step}</Text>
          </TouchableOpacity>
        ))}
        {[1, 5, 10].map(step => (
          <TouchableOpacity key={`+${step}`} style={[styles.sliderBtn, { backgroundColor: color + '20' }]} onPress={() => onChange(Math.min(100, value + step))}>
            <Text style={[styles.sliderBtnText, { color }]}>+{step}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function InputField({ label, value, onChangeText, prefix }: {
  label: string; value: string; onChangeText: (t: string) => void; prefix?: string;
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
        />
      </View>
    </View>
  );
}

export default function CapitalAllocationScreen() {
  const [state, setState] = useState<AllocationState>(defaultAllocation());
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const s = await getAllocationState();
        if (s) setState(s);
        setLoading(false);
      })();
    }, []),
  );

  const update = (updater: (s: AllocationState) => AllocationState) => {
    setState(prev => updater(prev));
    setSaved(false);
  };

  const handleSave = async () => {
    await saveAllocationState(state);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const totalAssets = Object.values(state.assets).reduce((s, v) => s + v, 0);
  const bettingAllocation = totalAssets * (state.policy.bettingSplit / 100);
  const cryptoAllocation = totalAssets * (state.policy.cryptoSplit / 100);
  const cashAllocation = totalAssets * (state.policy.cashSplit / 100);
  const emergencyAllocation = totalAssets * (state.policy.emergencySplit / 100);
  const progressToGoal = state.settings.targetGoal > 0 ? (totalAssets / state.settings.targetGoal) * 100 : 0;
  const policyTotal = state.policy.bettingSplit + state.policy.cryptoSplit + state.policy.cashSplit + state.policy.emergencySplit;

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color={colors.blue} /></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <PieChart size={22} color={colors.blue} />
        <Text style={styles.title}>Capital Allocation</Text>
      </View>
      <Text style={styles.subtitle}>Manage your total net worth across all asset classes</Text>

      {/* Net Worth Summary */}
      <Card style={styles.card}>
        <Text style={styles.sectionLabel}>Total Net Worth</Text>
        <Text style={styles.totalValue}>${totalAssets.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Progress to Goal: ${state.settings.targetGoal.toLocaleString()}</Text>
          <Text style={[styles.progressPct, { color: progressToGoal >= 100 ? colors.emerald : colors.blue }]}>
            {progressToGoal.toFixed(1)}%
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.min(progressToGoal, 100)}%` }]} />
        </View>
      </Card>

      {/* Assets */}
      <Card style={styles.card}>
        <Text style={styles.sectionLabel}>Asset Portfolio</Text>
        {[
          { label: 'Crypto / Investments', key: 'crypto' as const, color: colors.yellow },
          { label: 'Real Estate', key: 'realEstate' as const, color: colors.emerald },
          { label: 'Cash / Liquid', key: 'cash' as const, color: colors.blue },
          { label: 'Other Assets', key: 'other' as const, color: colors.purple },
        ].map(item => (
          <View key={item.key} style={styles.formGroup}>
            <View style={styles.assetLabelRow}>
              <View style={[styles.assetDot, { backgroundColor: item.color }]} />
              <Text style={styles.assetLabel}>{item.label}</Text>
              <Text style={[styles.assetPct, { color: item.color }]}>
                {totalAssets > 0 ? ((state.assets[item.key] / totalAssets) * 100).toFixed(0) : 0}%
              </Text>
            </View>
            <View style={styles.inputWrap}>
              <Text style={styles.prefix}>$</Text>
              <TextInput
                style={[styles.input, { paddingLeft: 28 }]}
                value={state.assets[item.key].toString()}
                onChangeText={v => update(s => ({ ...s, assets: { ...s.assets, [item.key]: parseFloat(v) || 0 } }))}
                keyboardType="decimal-pad"
                placeholderTextColor={colors.textFaint}
              />
            </View>
          </View>
        ))}
      </Card>

      {/* Allocation Policy */}
      <Card style={styles.card}>
        <View style={styles.policyHeader}>
          <Text style={styles.sectionLabel}>Allocation Policy</Text>
          <Text style={[styles.policyTotal, { color: policyTotal === 100 ? colors.emerald : colors.rose }]}>
            Total: {policyTotal}%
          </Text>
        </View>
        {policyTotal !== 100 && (
          <Text style={styles.policyWarning}>Allocations should sum to 100%</Text>
        )}
        <SliderRow
          label="Betting Bankroll"
          value={state.policy.bettingSplit}
          onChange={v => update(s => ({ ...s, policy: { ...s.policy, bettingSplit: v } }))}
          color={colors.blue}
        />
        <SliderRow
          label="Crypto / Growth"
          value={state.policy.cryptoSplit}
          onChange={v => update(s => ({ ...s, policy: { ...s.policy, cryptoSplit: v } }))}
          color={colors.yellow}
        />
        <SliderRow
          label="Cash Reserve"
          value={state.policy.cashSplit}
          onChange={v => update(s => ({ ...s, policy: { ...s.policy, cashSplit: v } }))}
          color={colors.emerald}
        />
        <SliderRow
          label="Emergency Fund"
          value={state.policy.emergencySplit}
          onChange={v => update(s => ({ ...s, policy: { ...s.policy, emergencySplit: v } }))}
          color={colors.rose}
        />
      </Card>

      {/* Computed Allocations */}
      <Card style={styles.card}>
        <Text style={styles.sectionLabel}>Capital Distribution</Text>
        {[
          { label: 'Betting Bankroll', value: bettingAllocation, color: colors.blue },
          { label: 'Crypto / Growth', value: cryptoAllocation, color: colors.yellow },
          { label: 'Cash Reserve', value: cashAllocation, color: colors.emerald },
          { label: 'Emergency Fund', value: emergencyAllocation, color: colors.rose },
        ].map(item => (
          <View key={item.label} style={styles.distRow}>
            <Text style={styles.distLabel}>{item.label}</Text>
            <Text style={[styles.distValue, { color: item.color }]}>${item.value.toFixed(2)}</Text>
          </View>
        ))}
      </Card>

      {/* Settings */}
      <Card style={styles.card}>
        <Text style={styles.sectionLabel}>Settings</Text>
        <InputField
          label="Target Goal ($)"
          value={state.settings.targetGoal.toString()}
          onChangeText={v => update(s => ({ ...s, settings: { ...s.settings, targetGoal: parseFloat(v) || 0 } }))}
          prefix="$"
        />
        <InputField
          label="Exchange Rate (USD to Local)"
          value={state.settings.exchangeRate.toString()}
          onChangeText={v => update(s => ({ ...s, settings: { ...s.settings, exchangeRate: parseFloat(v) || 1 } }))}
        />
        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchLabel}>Auto-Reinvest Profits</Text>
            <Text style={styles.switchHint}>Automatically reinvest when threshold is hit</Text>
          </View>
          <Switch
            value={state.settings.autoReinvest}
            onValueChange={v => update(s => ({ ...s, settings: { ...s.settings, autoReinvest: v } }))}
            trackColor={{ false: colors.border, true: colors.blue }}
            thumbColor="#fff"
          />
        </View>
      </Card>

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveBtn, saved && { backgroundColor: colors.emerald }]}
        onPress={handleSave}
      >
        <Text style={styles.saveBtnText}>{saved ? '✓ Saved!' : 'Save Allocation'}</Text>
      </TouchableOpacity>

      <View style={{ height: spacing.xxxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  title: { color: colors.text, fontSize: typography.xl, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: typography.sm, marginBottom: spacing.lg },
  card: { marginBottom: spacing.md },
  sectionLabel: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.md },
  totalValue: { color: colors.text, fontSize: 36, fontWeight: '700', marginBottom: spacing.md },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  progressLabel: { color: colors.textMuted, fontSize: typography.xs },
  progressPct: { fontSize: typography.xs, fontWeight: '700' },
  progressTrack: { height: 8, backgroundColor: colors.bgSubtle, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: colors.blue, borderRadius: 4 },
  formGroup: { marginBottom: spacing.md },
  label: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '600', marginBottom: spacing.xs },
  assetLabelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.xs },
  assetDot: { width: 8, height: 8, borderRadius: 4 },
  assetLabel: { flex: 1, color: colors.text, fontSize: typography.sm },
  assetPct: { fontSize: typography.xs, fontWeight: '700' },
  inputWrap: { position: 'relative' },
  prefix: { position: 'absolute', left: 12, top: 13, color: colors.textMuted, fontSize: typography.md, zIndex: 1 },
  input: { backgroundColor: colors.bgSubtle, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, fontSize: typography.md },
  policyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  policyTotal: { fontSize: typography.sm, fontWeight: '700' },
  policyWarning: { color: colors.rose, fontSize: typography.xs, marginTop: -spacing.sm, marginBottom: spacing.md },
  sliderRow: { marginBottom: spacing.lg },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  sliderLabel: { color: colors.text, fontSize: typography.sm },
  sliderValue: { fontSize: typography.sm, fontWeight: '700' },
  sliderTrack: { height: 6, backgroundColor: colors.bgSubtle, borderRadius: 3, overflow: 'hidden', marginBottom: spacing.sm },
  sliderFill: { height: 6, borderRadius: 3 },
  sliderBtns: { flexDirection: 'row', gap: spacing.xs },
  sliderBtn: { flex: 1, paddingVertical: 4, backgroundColor: colors.bgSubtle, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  sliderBtnText: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '600' },
  distRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderFaint },
  distLabel: { color: colors.textMuted, fontSize: typography.sm },
  distValue: { fontSize: typography.sm, fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  switchLabel: { color: colors.text, fontSize: typography.sm, fontWeight: '600' },
  switchHint: { color: colors.textFaint, fontSize: typography.xs, marginTop: 2 },
  saveBtn: { backgroundColor: colors.blue, paddingVertical: spacing.lg, borderRadius: radius.lg, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: typography.md },
});
