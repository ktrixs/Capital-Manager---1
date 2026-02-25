import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Brain, Zap, Target } from 'lucide-react-native';
import { analyzeMatch } from '../services/geminiService';
import { PredictionResult } from '../types';
import Card from '../components/Card';
import { colors, spacing, typography, radius } from '../theme';

function ProbBar({ label, value, color = colors.blue }: { label: string; value: number; color?: string }) {
  return (
    <View style={styles.probRow}>
      <Text style={styles.probLabel}>{label}</Text>
      <View style={styles.probTrack}>
        <View style={[styles.probFill, { width: `${value * 100}%`, backgroundColor: color }]} />
      </View>
      <Text style={[styles.probValue, { color }]}>{(value * 100).toFixed(0)}%</Text>
    </View>
  );
}

function InputField({ label, value, onChangeText, placeholder, multiline }: {
  label: string; value: string; onChangeText: (t: string) => void; placeholder?: string; multiline?: boolean;
}) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && { height: 72, textAlignVertical: 'top' }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        multiline={multiline}
      />
    </View>
  );
}

export default function PredictionEngineScreen() {
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [league, setLeague] = useState('');
  const [score, setScore] = useState('0-0');
  const [minute, setMinute] = useState('45');
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!homeTeam.trim() || !awayTeam.trim()) {
      setError('Please enter both team names.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await analyzeMatch(homeTeam, awayTeam, league, score, minute, context);
      setResult(res);
    } catch (e) {
      setError('Analysis failed. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  };

  const confidenceColor =
    result && result.confidence >= 70 ? colors.emerald :
    result && result.confidence >= 50 ? colors.yellow : colors.rose;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Brain size={22} color={colors.blue} />
          <View>
            <Text style={styles.title}>AI Prediction Engine</Text>
            <Text style={styles.subtitle}>Live match analysis via Gemini AI</Text>
          </View>
        </View>

        <Card style={styles.card}>
          <View style={styles.matchRow}>
            <InputField label="Home Team" value={homeTeam} onChangeText={setHomeTeam} placeholder="e.g. Man City" />
            <View style={styles.vsBox}><Text style={styles.vsText}>VS</Text></View>
            <InputField label="Away Team" value={awayTeam} onChangeText={setAwayTeam} placeholder="e.g. Liverpool" />
          </View>
          <InputField label="League / Competition" value={league} onChangeText={setLeague} placeholder="e.g. Premier League" />
          <View style={styles.scoreRow}>
            <View style={{ flex: 1 }}>
              <InputField label="Current Score" value={score} onChangeText={setScore} placeholder="0-0" />
            </View>
            <View style={{ width: spacing.md }} />
            <View style={{ flex: 1 }}>
              <InputField label="Minute" value={minute} onChangeText={setMinute} placeholder="45" />
            </View>
          </View>
          <InputField
            label="Additional Context (optional)"
            value={context}
            onChangeText={setContext}
            placeholder="Injuries, tactics, recent form, weather..."
            multiline
          />
        </Card>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity style={styles.analyzeBtn} onPress={handleAnalyze} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Zap size={16} color="#fff" fill="#fff" />
          )}
          <Text style={styles.analyzeBtnText}>
            {loading ? 'Analyzing Match...' : 'Analyze with Gemini AI'}
          </Text>
        </TouchableOpacity>

        {result && (
          <>
            {/* Confidence Badge */}
            <View style={[styles.confidenceBanner, { backgroundColor: confidenceColor + '20', borderColor: confidenceColor + '50' }]}>
              <Target size={16} color={confidenceColor} />
              <Text style={[styles.confidenceText, { color: confidenceColor }]}>
                AI Confidence: {result.confidence}%
              </Text>
            </View>

            {/* Win Probabilities */}
            <Card style={styles.card}>
              <Text style={styles.sectionLabel}>Match Outcome Probabilities</Text>
              <ProbBar label="Home Win" value={result.homeWin} color={colors.emerald} />
              <ProbBar label="Draw" value={result.draw} color={colors.yellow} />
              <ProbBar label="Away Win" value={result.awayWin} color={colors.rose} />
            </Card>

            {/* Double Chance */}
            <Card style={styles.card}>
              <Text style={styles.sectionLabel}>Double Chance Markets</Text>
              <ProbBar label="1X (Home/Draw)" value={result.doubleChance1X} color={colors.blue} />
              <ProbBar label="X2 (Away/Draw)" value={result.doubleChanceX2} color={colors.purple} />
            </Card>

            {/* Goals */}
            <Card style={styles.card}>
              <Text style={styles.sectionLabel}>Goals Markets</Text>
              <ProbBar label="Over 0.5 Goals" value={result.over05} color={colors.emerald} />
              <ProbBar label="Over 1.5 Goals" value={result.over15} color={colors.blue} />
            </Card>

            {/* Betting Signals */}
            <Card style={styles.card}>
              <Text style={styles.sectionLabel}>Top Betting Signals</Text>
              {[
                { market: 'Over 0.5 Goals', prob: result.over05 },
                { market: 'Double Chance 1X', prob: result.doubleChance1X },
                { market: 'Double Chance X2', prob: result.doubleChanceX2 },
                { market: 'Over 1.5 Goals', prob: result.over15 },
              ]
                .sort((a, b) => b.prob - a.prob)
                .slice(0, 3)
                .map(signal => (
                  <View key={signal.market} style={styles.signalRow}>
                    <View style={styles.signalDot} />
                    <Text style={styles.signalMarket}>{signal.market}</Text>
                    <View style={[
                      styles.signalBadge,
                      { backgroundColor: signal.prob >= 0.7 ? colors.emeraldBg : signal.prob >= 0.55 ? colors.blueBg : colors.yellowBg }
                    ]}>
                      <Text style={[
                        styles.signalProb,
                        { color: signal.prob >= 0.7 ? colors.emerald : signal.prob >= 0.55 ? colors.blue : colors.yellow }
                      ]}>
                        {(signal.prob * 100).toFixed(0)}%{' '}
                        {signal.prob >= 0.7 ? '↑ STRONG' : signal.prob >= 0.55 ? '→ MODERATE' : '↓ WEAK'}
                      </Text>
                    </View>
                  </View>
                ))}
            </Card>

            {/* AI Reasoning */}
            <Card style={styles.card}>
              <Text style={styles.sectionLabel}>AI Reasoning</Text>
              <Text style={styles.reasoning}>{result.reasoning}</Text>
            </Card>

            <View style={styles.disclaimerBox}>
              <Text style={styles.disclaimerText}>
                ⚠️ AI predictions are for informational purposes only. Always apply your own analysis and bet responsibly.
              </Text>
            </View>
          </>
        )}

        <View style={{ height: spacing.xxxl }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  title: { color: colors.text, fontSize: typography.xl, fontWeight: '700' },
  subtitle: { color: colors.textMuted, fontSize: typography.sm },
  card: { marginBottom: spacing.md },
  matchRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, marginBottom: spacing.md },
  vsBox: { paddingBottom: spacing.md, alignItems: 'center' },
  vsText: { color: colors.textFaint, fontSize: typography.xs, fontWeight: '700' },
  scoreRow: { flexDirection: 'row' },
  formGroup: { flex: 1, marginBottom: spacing.xs },
  label: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '600', marginBottom: spacing.xs },
  input: { backgroundColor: colors.bgSubtle, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, fontSize: typography.base },
  sectionLabel: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.md },
  errorBox: { backgroundColor: colors.roseBg, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.rose + '40' },
  errorText: { color: colors.rose, fontSize: typography.sm },
  analyzeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.blue, paddingVertical: spacing.lg, borderRadius: radius.lg, marginBottom: spacing.lg },
  analyzeBtnText: { color: '#fff', fontSize: typography.md, fontWeight: '700' },
  confidenceBanner: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  confidenceText: { fontSize: typography.md, fontWeight: '700' },
  probRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  probLabel: { color: colors.textMuted, fontSize: typography.xs, width: 110 },
  probTrack: { flex: 1, height: 8, backgroundColor: colors.bgSubtle, borderRadius: 4, overflow: 'hidden' },
  probFill: { height: 8, borderRadius: 4 },
  probValue: { fontSize: typography.xs, fontWeight: '700', width: 36, textAlign: 'right' },
  signalRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs },
  signalDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.blue },
  signalMarket: { flex: 1, color: colors.text, fontSize: typography.sm },
  signalBadge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm },
  signalProb: { fontSize: typography.xs, fontWeight: '700' },
  reasoning: { color: colors.textMuted, fontSize: typography.sm, lineHeight: 22 },
  disclaimerBox: { backgroundColor: colors.yellowBg, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.yellow + '30' },
  disclaimerText: { color: colors.yellow, fontSize: typography.xs, lineHeight: 16 },
});
