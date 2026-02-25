import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Play, RotateCcw, CheckCircle, XCircle, Clock, TrendingUp } from 'lucide-react-native';
import { getCycleState, saveCycleState } from '../services/journalService';
import { CycleState, LadderStep } from '../types';
import Card from '../components/Card';
import { colors, spacing, typography, radius } from '../theme';

const defaultCycle = (): CycleState => ({
  startCapital: 1000,
  steps: 5,
  baseOdds: 1.9,
  currentStep: 0,
  cycleBankroll: 1000,
  cycleStatus: 'IDLE',
  wins: 0,
  losses: 0,
  ladder: [],
  history: [],
});

function buildLadder(startCapital: number, steps: number, baseOdds: number): LadderStep[] {
  const ladder: LadderStep[] = [];
  let bankroll = startCapital;
  const targetGrowth = 1.5;
  const totalTarget = startCapital * targetGrowth;

  for (let i = 0; i < steps; i++) {
    const remainingSteps = steps - i;
    const needed = totalTarget - bankroll;
    const stepTarget = bankroll + needed / remainingSteps;
    const stake = (stepTarget - bankroll) / (baseOdds - 1);
    ladder.push({ step: i + 1, stake: Math.round(stake * 100) / 100, target: stepTarget, status: 'PENDING' });
    bankroll = stepTarget;
  }
  return ladder;
}

function StepStatusIcon({ status }: { status: LadderStep['status'] }) {
  if (status === 'WIN') return <CheckCircle size={16} color={colors.emerald} />;
  if (status === 'LOSS') return <XCircle size={16} color={colors.rose} />;
  if (status === 'SKIPPED') return <Clock size={16} color={colors.textFaint} />;
  return <Clock size={16} color={colors.yellow} />;
}

export default function CycleBettingScreen() {
  const [cycle, setCycle] = useState<CycleState>(defaultCycle());
  const [loading, setLoading] = useState(true);
  const [configOpen, setConfigOpen] = useState(true);
  const [capital, setCapital] = useState('1000');
  const [steps, setSteps] = useState('5');
  const [odds, setOdds] = useState('1.90');

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const saved = await getCycleState();
        if (saved) {
          setCycle(saved);
          setConfigOpen(saved.cycleStatus === 'IDLE');
        }
        setLoading(false);
      })();
    }, []),
  );

  const save = async (newCycle: CycleState) => {
    setCycle(newCycle);
    await saveCycleState(newCycle);
  };

  const handleStart = async () => {
    const cap = parseFloat(capital) || 1000;
    const st = parseInt(steps) || 5;
    const od = parseFloat(odds) || 1.9;
    const ladder = buildLadder(cap, st, od);
    const newCycle: CycleState = {
      startCapital: cap,
      steps: st,
      baseOdds: od,
      currentStep: 0,
      cycleBankroll: cap,
      cycleStatus: 'ACTIVE',
      wins: 0,
      losses: 0,
      ladder,
      history: cycle.history,
    };
    await save(newCycle);
    setConfigOpen(false);
  };

  const handleResult = async (won: boolean) => {
    if (cycle.cycleStatus !== 'ACTIVE') return;
    const stepIdx = cycle.currentStep;
    const updatedLadder = cycle.ladder.map((s, i) =>
      i === stepIdx ? { ...s, status: (won ? 'WIN' : 'LOSS') as LadderStep['status'] } : s,
    );

    const newStep = stepIdx + 1;
    const newBankroll = won ? updatedLadder[stepIdx].target : cycle.cycleBankroll - updatedLadder[stepIdx].stake;
    const newWins = cycle.wins + (won ? 1 : 0);
    const newLosses = cycle.losses + (won ? 0 : 1);

    let newStatus: CycleState['cycleStatus'] = 'ACTIVE';
    if (!won) newStatus = 'FAILED';
    else if (newStep >= cycle.steps) newStatus = 'COMPLETED';

    const historyEntry = (newStatus === 'COMPLETED' || newStatus === 'FAILED') ? {
      id: Math.random().toString(36).slice(2),
      date: new Date().toISOString().split('T')[0],
      startCapital: cycle.startCapital,
      endBankroll: newBankroll,
      profit: newBankroll - cycle.startCapital,
      status: newStatus === 'COMPLETED' ? 'COMPLETED' as const : 'FAILED' as const,
      stepsCompleted: stepIdx + (won ? 1 : 0),
      totalSteps: cycle.steps,
    } : null;

    await save({
      ...cycle,
      ladder: updatedLadder,
      currentStep: newStep,
      cycleBankroll: newBankroll,
      wins: newWins,
      losses: newLosses,
      cycleStatus: newStatus,
      history: historyEntry ? [...cycle.history, historyEntry] : cycle.history,
    });
  };

  const handleReset = () => {
    Alert.alert('Reset Cycle', 'Start a new cycle? Current progress will be archived in history.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          const next = { ...defaultCycle(), history: cycle.history };
          await save(next);
          setConfigOpen(true);
        },
      },
    ]);
  };

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color={colors.blue} /></View>;

  const currentLadderStep = cycle.ladder[cycle.currentStep];
  const progressPct = cycle.steps > 0 ? (cycle.currentStep / cycle.steps) * 100 : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <TrendingUp size={22} color={colors.blue} />
        <Text style={styles.title}>Cycle Betting Engine</Text>
      </View>
      <Text style={styles.subtitle}>Ladder-based progression system targeting 50% capital growth</Text>

      {/* Config Card */}
      {configOpen && (
        <Card style={styles.card}>
          <Text style={styles.sectionLabel}>Configure New Cycle</Text>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Starting Capital ($)</Text>
            <TextInput style={styles.input} value={capital} onChangeText={setCapital} keyboardType="decimal-pad" placeholderTextColor={colors.textFaint} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Number of Steps</Text>
            <TextInput style={styles.input} value={steps} onChangeText={setSteps} keyboardType="numeric" placeholderTextColor={colors.textFaint} />
          </View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Target Odds (decimal)</Text>
            <TextInput style={styles.input} value={odds} onChangeText={setOdds} keyboardType="decimal-pad" placeholderTextColor={colors.textFaint} />
          </View>
          <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
            <Play size={16} color="#fff" fill="#fff" />
            <Text style={styles.startBtnText}>Start Cycle</Text>
          </TouchableOpacity>
        </Card>
      )}

      {/* Status Banner */}
      {cycle.cycleStatus !== 'IDLE' && (
        <View style={[
          styles.statusBanner,
          {
            backgroundColor: cycle.cycleStatus === 'ACTIVE' ? colors.blueBg :
              cycle.cycleStatus === 'COMPLETED' ? colors.emeraldBg : colors.roseBg,
            borderColor: cycle.cycleStatus === 'ACTIVE' ? colors.blue + '50' :
              cycle.cycleStatus === 'COMPLETED' ? colors.emerald + '50' : colors.rose + '50',
          },
        ]}>
          <Text style={[
            styles.statusText,
            {
              color: cycle.cycleStatus === 'ACTIVE' ? colors.blue :
                cycle.cycleStatus === 'COMPLETED' ? colors.emerald : colors.rose,
            },
          ]}>
            {cycle.cycleStatus === 'ACTIVE' ? '⚡ CYCLE ACTIVE' :
              cycle.cycleStatus === 'COMPLETED' ? '✓ CYCLE COMPLETED!' : '✗ CYCLE FAILED'}
          </Text>
          <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
            <RotateCcw size={14} color={colors.textMuted} />
            <Text style={styles.resetBtnText}>New Cycle</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Progress */}
      {cycle.cycleStatus !== 'IDLE' && (
        <Card style={styles.card}>
          <View style={styles.progressHeader}>
            <Text style={styles.sectionLabel}>Progress</Text>
            <Text style={{ color: colors.text, fontSize: typography.sm, fontWeight: '700' }}>
              {cycle.currentStep}/{cycle.steps} steps
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>
          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Bankroll</Text>
              <Text style={[styles.metricValue, { color: colors.text }]}>${cycle.cycleBankroll.toFixed(2)}</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Profit</Text>
              <Text style={[styles.metricValue, { color: cycle.cycleBankroll >= cycle.startCapital ? colors.emerald : colors.rose }]}>
                {cycle.cycleBankroll >= cycle.startCapital ? '+' : ''}${(cycle.cycleBankroll - cycle.startCapital).toFixed(2)}
              </Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Wins/Losses</Text>
              <Text style={styles.metricValue}>{cycle.wins}W / {cycle.losses}L</Text>
            </View>
          </View>
        </Card>
      )}

      {/* Current Step Action */}
      {cycle.cycleStatus === 'ACTIVE' && currentLadderStep && (
        <Card style={[styles.card, { borderColor: colors.blue + '60' }]}>
          <Text style={styles.sectionLabel}>Current Step {currentLadderStep.step}</Text>
          <View style={styles.stepDetails}>
            <View style={styles.stepDetail}>
              <Text style={styles.stepDetailLabel}>Stake</Text>
              <Text style={[styles.stepDetailValue, { color: colors.blue }]}>${currentLadderStep.stake.toFixed(2)}</Text>
            </View>
            <View style={styles.stepDetail}>
              <Text style={styles.stepDetailLabel}>Target</Text>
              <Text style={[styles.stepDetailValue, { color: colors.emerald }]}>${currentLadderStep.target.toFixed(2)}</Text>
            </View>
            <View style={styles.stepDetail}>
              <Text style={styles.stepDetailLabel}>Odds</Text>
              <Text style={[styles.stepDetailValue, { color: colors.text }]}>{cycle.baseOdds.toFixed(2)}</Text>
            </View>
          </View>
          <View style={styles.resultBtns}>
            <TouchableOpacity style={styles.winBtn} onPress={() => handleResult(true)}>
              <CheckCircle size={16} color="#fff" />
              <Text style={styles.winBtnText}>WIN</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.lossBtn} onPress={() => handleResult(false)}>
              <XCircle size={16} color="#fff" />
              <Text style={styles.lossBtnText}>LOSS</Text>
            </TouchableOpacity>
          </View>
        </Card>
      )}

      {/* Ladder */}
      {cycle.ladder.length > 0 && (
        <Card style={{ marginBottom: spacing.md, padding: 0, overflow: 'hidden' }}>
          <View style={styles.ladderHeader}>
            <Text style={styles.sectionLabel}>Betting Ladder</Text>
          </View>
          {cycle.ladder.map((step, i) => (
            <View key={step.step} style={[
              styles.ladderRow,
              i === cycle.currentStep && cycle.cycleStatus === 'ACTIVE' && styles.ladderRowActive,
              i === cycle.ladder.length - 1 && { borderBottomWidth: 0 },
            ]}>
              <StepStatusIcon status={step.status} />
              <Text style={[styles.ladderStep, { color: i === cycle.currentStep && cycle.cycleStatus === 'ACTIVE' ? colors.blue : colors.textMuted }]}>
                Step {step.step}
              </Text>
              <Text style={styles.ladderStake}>${step.stake.toFixed(2)}</Text>
              <Text style={styles.ladderTarget}>→ ${step.target.toFixed(2)}</Text>
              <Text style={[
                styles.ladderStatus,
                { color: step.status === 'WIN' ? colors.emerald : step.status === 'LOSS' ? colors.rose : step.status === 'PENDING' ? colors.yellow : colors.textFaint }
              ]}>
                {step.status}
              </Text>
            </View>
          ))}
        </Card>
      )}

      {/* History */}
      {cycle.history.length > 0 && (
        <Card style={styles.card}>
          <Text style={styles.sectionLabel}>Cycle History</Text>
          {[...cycle.history].reverse().map(h => (
            <View key={h.id} style={styles.historyRow}>
              <View>
                <Text style={styles.historyDate}>{h.date}</Text>
                <Text style={styles.historySteps}>{h.stepsCompleted}/{h.totalSteps} steps</Text>
              </View>
              <View style={[styles.historyBadge, { backgroundColor: h.status === 'COMPLETED' ? colors.emeraldBg : colors.roseBg }]}>
                <Text style={[styles.historyBadgeText, { color: h.status === 'COMPLETED' ? colors.emerald : colors.rose }]}>
                  {h.status}
                </Text>
              </View>
              <Text style={[styles.historyPL, { color: h.profit >= 0 ? colors.emerald : colors.rose }]}>
                {h.profit >= 0 ? '+' : ''}${h.profit.toFixed(2)}
              </Text>
            </View>
          ))}
        </Card>
      )}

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
  subtitle: { color: colors.textMuted, fontSize: typography.sm, marginBottom: spacing.lg, lineHeight: 18 },
  card: { marginBottom: spacing.md },
  sectionLabel: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.md },
  formGroup: { marginBottom: spacing.md },
  label: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '600', marginBottom: spacing.xs },
  input: { backgroundColor: colors.bgSubtle, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, fontSize: typography.md },
  startBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.blue, paddingVertical: spacing.md, borderRadius: radius.lg, marginTop: spacing.sm },
  startBtnText: { color: '#fff', fontWeight: '700', fontSize: typography.md },
  statusBanner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  statusText: { fontSize: typography.sm, fontWeight: '700' },
  resetBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  resetBtnText: { color: colors.textMuted, fontSize: typography.xs },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  progressTrack: { height: 8, backgroundColor: colors.bgSubtle, borderRadius: 4, overflow: 'hidden', marginBottom: spacing.md },
  progressFill: { height: 8, backgroundColor: colors.blue, borderRadius: 4 },
  metricsRow: { flexDirection: 'row' },
  metricBox: { flex: 1, alignItems: 'center' },
  metricLabel: { color: colors.textFaint, fontSize: typography.xs, marginBottom: 2 },
  metricValue: { color: colors.text, fontSize: typography.md, fontWeight: '700' },
  stepDetails: { flexDirection: 'row', marginBottom: spacing.lg },
  stepDetail: { flex: 1, alignItems: 'center' },
  stepDetailLabel: { color: colors.textFaint, fontSize: typography.xs, marginBottom: 4 },
  stepDetailValue: { fontSize: typography.xl, fontWeight: '700' },
  resultBtns: { flexDirection: 'row', gap: spacing.md },
  winBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.emerald, paddingVertical: spacing.md, borderRadius: radius.md },
  winBtnText: { color: '#fff', fontWeight: '700', fontSize: typography.md },
  lossBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.rose, paddingVertical: spacing.md, borderRadius: radius.md },
  lossBtnText: { color: '#fff', fontWeight: '700', fontSize: typography.md },
  ladderHeader: { padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  ladderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderFaint },
  ladderRowActive: { backgroundColor: colors.blueBg },
  ladderStep: { flex: 1, fontSize: typography.sm, fontWeight: '600' },
  ladderStake: { color: colors.text, fontSize: typography.sm, fontWeight: '600', minWidth: 70 },
  ladderTarget: { color: colors.textMuted, fontSize: typography.xs, minWidth: 80 },
  ladderStatus: { fontSize: typography.xs, fontWeight: '700', minWidth: 52, textAlign: 'right' },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderFaint },
  historyDate: { color: colors.text, fontSize: typography.sm, fontWeight: '600' },
  historySteps: { color: colors.textFaint, fontSize: typography.xs },
  historyBadge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm },
  historyBadgeText: { fontSize: typography.xs, fontWeight: '700' },
  historyPL: { fontSize: typography.sm, fontWeight: '700', marginLeft: 'auto' },
});
