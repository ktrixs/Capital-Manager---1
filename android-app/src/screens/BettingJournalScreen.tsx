import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, Trash2, Edit2, Save, ChevronRight, BarChart2, List } from 'lucide-react-native';
import { LineChart } from 'react-native-gifted-charts';
import { getBets, saveBet, deleteBet, getStartingBankroll, saveStartingBankroll } from '../services/journalService';
import { calculateStats, generateBankrollChartData } from '../utils/analytics';
import { Bet, BetResult, ConfidenceLevel } from '../types';
import { ResultBadge } from '../components/StatBadge';
import Card from '../components/Card';
import { colors, spacing, typography, radius } from '../theme';

const SPORTS = ['Football', 'Tennis', 'Basketball', 'MMA', 'Baseball', 'Esports', 'Other'];
const MARKETS = ['Match Winner', 'Asian Handicap', 'Over/Under', 'BTTS', 'Prop', 'Futures', 'Parlay'];
const EMOTIONS = ['Calm', 'Confident', 'Excited', 'Tired', 'Frustrated', 'Chasing Losses'];

const emptyBet = (): Bet => ({
  id: '',
  date: new Date().toISOString().split('T')[0],
  sport: 'Football',
  league: '',
  match: '',
  selection: '',
  odds: 2.0,
  stake: 100,
  result: BetResult.PENDING,
  bookmaker: '',
  confidence: ConfidenceLevel.MEDIUM,
  marketType: 'Match Winner',
  emotionalState: 'Calm',
  notes: '',
});

type FormTab = 'DETAILS' | 'ODDS' | 'RESULT';
type MainView = 'LIST' | 'ANALYTICS';

function PickerRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: spacing.xs }}>
          {options.map(opt => (
            <TouchableOpacity
              key={opt}
              onPress={() => onChange(opt)}
              style={[styles.chip, value === opt && styles.chipActive]}
            >
              <Text style={[styles.chipText, value === opt && styles.chipTextActive]}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function InputField({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  placeholder = '',
  multiline = false,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad';
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && { height: 80, textAlignVertical: 'top' }]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        multiline={multiline}
      />
    </View>
  );
}

export default function BettingJournalScreen() {
  const [bets, setBets] = useState<Bet[]>([]);
  const [initialBankroll, setInitialBankroll] = useState(10000);
  const [mainView, setMainView] = useState<MainView>('LIST');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Bet>(emptyBet());
  const [formTab, setFormTab] = useState<FormTab>('DETAILS');
  const [loading, setLoading] = useState(true);
  const [showBankrollModal, setShowBankrollModal] = useState(false);
  const [bankrollInput, setBankrollInput] = useState('');

  const loadData = useCallback(async () => {
    const [b, bank] = await Promise.all([getBets(), getStartingBankroll()]);
    setBets(b);
    setInitialBankroll(bank);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const stats = calculateStats(bets, initialBankroll);

  const handleSave = async () => {
    if (!formData.match.trim() || !formData.selection.trim()) {
      Alert.alert('Validation', 'Please fill in Match and Selection fields.');
      return;
    }
    const bet = { ...formData, id: formData.id || Math.random().toString(36).slice(2) };
    const updated = await saveBet(bet);
    setBets(updated);
    setShowForm(false);
    setFormData(emptyBet());
    setFormTab('DETAILS');
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Bet', 'Are you sure you want to delete this bet record?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = await deleteBet(id);
          setBets(updated);
        },
      },
    ]);
  };

  const handleEdit = (bet: Bet) => {
    setFormData({ ...emptyBet(), ...bet });
    setFormTab('DETAILS');
    setShowForm(true);
  };

  const handleSaveBankroll = async () => {
    const val = parseFloat(bankrollInput);
    if (!isNaN(val) && val > 0) {
      await saveStartingBankroll(val);
      setInitialBankroll(val);
      setShowBankrollModal(false);
    }
  };

  const chartData = generateBankrollChartData(bets, initialBankroll);

  const resultButtonStyle = (r: BetResult) => ({
    ...styles.resultBtn,
    ...(formData.result === r && styles.resultBtnActive),
    ...(formData.result === r && {
      borderColor:
        r === BetResult.WIN || r === BetResult.HALF_WIN
          ? colors.emerald
          : r === BetResult.LOSS || r === BetResult.HALF_LOSS
          ? colors.rose
          : r === BetResult.PENDING
          ? colors.yellow
          : colors.border,
      backgroundColor:
        r === BetResult.WIN || r === BetResult.HALF_WIN
          ? colors.emeraldBg
          : r === BetResult.LOSS || r === BetResult.HALF_LOSS
          ? colors.roseBg
          : r === BetResult.PENDING
          ? colors.yellowBg
          : colors.bgCard,
    }),
  });

  const resultTextStyle = (r: BetResult) => ({
    ...styles.resultBtnText,
    ...(formData.result === r && {
      color:
        r === BetResult.WIN || r === BetResult.HALF_WIN
          ? colors.emerald
          : r === BetResult.LOSS || r === BetResult.HALF_LOSS
          ? colors.rose
          : r === BetResult.PENDING
          ? colors.yellow
          : colors.text,
    }),
  });

  if (loading) return (
    <View style={styles.centered}><ActivityIndicator size="large" color={colors.blue} /></View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Sticky Header */}
      <View style={styles.topBar}>
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, mainView === 'LIST' && styles.tabBtnActive]}
            onPress={() => setMainView('LIST')}
          >
            <List size={14} color={mainView === 'LIST' ? colors.blue : colors.textMuted} />
            <Text style={[styles.tabText, mainView === 'LIST' && { color: colors.blue }]}>Log</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, mainView === 'ANALYTICS' && styles.tabBtnActive]}
            onPress={() => setMainView('ANALYTICS')}
          >
            <BarChart2 size={14} color={mainView === 'ANALYTICS' ? colors.blue : colors.textMuted} />
            <Text style={[styles.tabText, mainView === 'ANALYTICS' && { color: colors.blue }]}>Analytics</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => { setFormData(emptyBet()); setFormTab('DETAILS'); setShowForm(true); }}
        >
          <Plus size={16} color="#fff" />
          <Text style={styles.addBtnText}>New Bet</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Strip */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll}>
        <View style={styles.statsRow}>
          <TouchableOpacity
            style={styles.statPill}
            onPress={() => { setBankrollInput(initialBankroll.toString()); setShowBankrollModal(true); }}
          >
            <Text style={styles.statPillLabel}>Bankroll</Text>
            <Text style={[styles.statPillValue, { color: colors.text }]}>${stats.currentBankroll.toFixed(0)}</Text>
            <Edit2 size={10} color={colors.blue} style={{ marginTop: 2 }} />
          </TouchableOpacity>
          <View style={styles.statPill}>
            <Text style={styles.statPillLabel}>Profit</Text>
            <Text style={[styles.statPillValue, { color: stats.profit >= 0 ? colors.emerald : colors.rose }]}>
              {stats.profit >= 0 ? '+' : ''}${stats.profit.toFixed(0)}
            </Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statPillLabel}>ROI</Text>
            <Text style={[styles.statPillValue, { color: stats.roi >= 0 ? colors.blue : colors.rose }]}>
              {stats.roi.toFixed(1)}%
            </Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statPillLabel}>Win Rate</Text>
            <Text style={[styles.statPillValue, { color: colors.yellow }]}>{stats.winRate.toFixed(1)}%</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statPillLabel}>Max DD</Text>
            <Text style={[styles.statPillValue, { color: colors.rose }]}>-{stats.maxDrawdown.toFixed(1)}%</Text>
          </View>
        </View>
      </ScrollView>

      {/* Main Content */}
      {mainView === 'LIST' ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.md }}>
          {bets.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No bets recorded yet.</Text>
              <Text style={styles.emptySubText}>Tap "New Bet" to start tracking.</Text>
            </View>
          ) : (
            [...bets]
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map(bet => {
                const pl =
                  bet.result === BetResult.WIN ? bet.stake * bet.odds - bet.stake :
                  bet.result === BetResult.LOSS ? -bet.stake :
                  bet.result === BetResult.HALF_WIN ? (bet.stake * bet.odds - bet.stake) / 2 :
                  bet.result === BetResult.HALF_LOSS ? -bet.stake / 2 : null;

                return (
                  <View key={bet.id} style={styles.betCard}>
                    <View style={styles.betCardTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.betCardMatch} numberOfLines={1}>{bet.match}</Text>
                        <Text style={styles.betCardSport}>{bet.sport} • {bet.league || 'No League'}</Text>
                      </View>
                      <ResultBadge result={bet.result} />
                    </View>
                    <Text style={styles.betCardSel}>{bet.selection}</Text>
                    <View style={styles.betCardBottom}>
                      <Text style={styles.betCardMeta}>
                        <Text style={styles.metaLabel}>Odds</Text> {bet.odds.toFixed(2)}
                        <Text style={styles.metaLabel}>Stake</Text> ${bet.stake}
                      </Text>
                      <View style={styles.betCardActions}>
                        <Text
                          style={[
                            styles.betPL,
                            {
                              color:
                                bet.result === BetResult.PENDING ? colors.yellow :
                                pl !== null && pl >= 0 ? colors.emerald : colors.rose,
                            },
                          ]}
                        >
                          {bet.result === BetResult.PENDING ? 'PENDING' : pl !== null ? `${pl >= 0 ? '+' : ''}$${pl.toFixed(2)}` : '-'}
                        </Text>
                        <TouchableOpacity onPress={() => handleEdit(bet)} style={styles.actionBtn}>
                          <Edit2 size={14} color={colors.blue} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDelete(bet.id)} style={styles.actionBtn}>
                          <Trash2 size={14} color={colors.rose} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })
          )}
          <View style={{ height: spacing.xxxl }} />
        </ScrollView>
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.md }}>
          {chartData.length > 1 ? (
            <Card style={{ marginBottom: spacing.md, overflow: 'hidden' }}>
              <Text style={styles.sectionTitle}>Bankroll Growth</Text>
              <LineChart
                data={chartData}
                color={colors.blue}
                thickness={2}
                dataPointsColor={colors.blue}
                dataPointsRadius={0}
                hideDataPoints
                curved
                areaChart
                startFillColor={colors.blue}
                startOpacity={0.2}
                endFillColor={colors.blue}
                endOpacity={0.0}
                noOfSections={4}
                yAxisTextStyle={{ color: colors.textFaint, fontSize: 9 }}
                xAxisLabelTextStyle={{ color: colors.textFaint, fontSize: 9 }}
                backgroundColor={colors.bgCard}
                yAxisColor={colors.borderFaint}
                xAxisColor={colors.borderFaint}
                rulesColor={colors.borderFaint}
                height={180}
                hideRules={false}
                isAnimated
              />
            </Card>
          ) : (
            <Card style={{ marginBottom: spacing.md, alignItems: 'center', paddingVertical: spacing.xxl }}>
              <Text style={{ color: colors.textMuted, fontSize: typography.sm }}>Not enough settled bets for chart.</Text>
            </Card>
          )}

          {/* Analytics Pivot Tables */}
          {[
            { title: 'BY SPORT', key: 'sport' as keyof Bet },
            { title: 'BY MARKET', key: 'marketType' as keyof Bet },
            { title: 'BY CONFIDENCE', key: 'confidence' as keyof Bet },
            { title: 'BY EMOTIONAL STATE', key: 'emotionalState' as keyof Bet },
          ].map(({ title, key }) => {
            const groups: Record<string, Bet[]> = {};
            bets.forEach(b => {
              const k = (b[key] as string) || 'Unknown';
              if (!groups[k]) groups[k] = [];
              groups[k].push(b);
            });
            const rows = Object.keys(groups).map(g => {
              const settled = groups[g].filter(b => b.result !== BetResult.PENDING);
              let profit = 0, wins = 0;
              settled.forEach(b => {
                if (b.result === BetResult.WIN) { profit += b.stake * b.odds - b.stake; wins++; }
                else if (b.result === BetResult.LOSS) profit -= b.stake;
                else if (b.result === BetResult.HALF_WIN) { profit += (b.stake * b.odds - b.stake) / 2; wins += 0.5; }
                else if (b.result === BetResult.HALF_LOSS) profit -= b.stake / 2;
              });
              const winRate = settled.length > 0 ? (wins / settled.length) * 100 : 0;
              return { label: g, bets: settled.length, winRate, profit };
            }).sort((a, b) => b.bets - a.bets);

            return (
              <Card key={title} style={{ marginBottom: spacing.sm, padding: 0, overflow: 'hidden' }}>
                <View style={styles.pivotHeader}>
                  <Text style={styles.pivotTitle}>{title}</Text>
                </View>
                {rows.length === 0 ? (
                  <Text style={{ color: colors.textFaint, fontSize: typography.xs, padding: spacing.md }}>No data</Text>
                ) : (
                  rows.map((row, i) => (
                    <View
                      key={row.label}
                      style={[styles.pivotRow, i === rows.length - 1 && { borderBottomWidth: 0 }]}
                    >
                      <Text style={styles.pivotLabel} numberOfLines={1}>{row.label}</Text>
                      <Text style={styles.pivotBets}>{row.bets} bets</Text>
                      <Text style={styles.pivotWR}>{row.winRate.toFixed(0)}%</Text>
                      <Text style={[styles.pivotPL, { color: row.profit >= 0 ? colors.emerald : colors.rose }]}>
                        {row.profit >= 0 ? '+' : ''}${row.profit.toFixed(0)}
                      </Text>
                    </View>
                  ))
                )}
              </Card>
            );
          })}

          <View style={{ height: spacing.xxxl }} />
        </ScrollView>
      )}

      {/* Bankroll Modal */}
      <Modal visible={showBankrollModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Set Starting Bankroll</Text>
            <TextInput
              style={styles.input}
              value={bankrollInput}
              onChangeText={setBankrollInput}
              keyboardType="decimal-pad"
              placeholder="e.g. 10000"
              placeholderTextColor={colors.textFaint}
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity onPress={() => setShowBankrollModal(false)} style={styles.modalCancelBtn}>
                <Text style={{ color: colors.textMuted }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveBankroll} style={styles.modalSaveBtn}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bet Form Modal */}
      <Modal visible={showForm} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView
          style={{ flex: 1, backgroundColor: colors.bg }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {/* Form Header */}
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>
              {formData.id ? 'Edit Bet' : 'New Bet Entry'}
            </Text>
            <TouchableOpacity onPress={() => setShowForm(false)}>
              <Text style={{ color: colors.textMuted, fontSize: typography.md }}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Form Tabs */}
          <View style={styles.formTabs}>
            {(['DETAILS', 'ODDS', 'RESULT'] as FormTab[]).map(tab => (
              <TouchableOpacity
                key={tab}
                style={[styles.formTab, formTab === tab && styles.formTabActive]}
                onPress={() => setFormTab(tab)}
              >
                <Text style={[styles.formTabText, formTab === tab && { color: colors.blue }]}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.lg }}>
            {formTab === 'DETAILS' && (
              <>
                <InputField label="Date" value={formData.date} onChangeText={v => setFormData(p => ({ ...p, date: v }))} placeholder="YYYY-MM-DD" />
                <PickerRow label="Sport" options={SPORTS} value={formData.sport} onChange={v => setFormData(p => ({ ...p, sport: v }))} />
                <InputField label="Match / Event *" value={formData.match} onChangeText={v => setFormData(p => ({ ...p, match: v }))} placeholder="e.g. Man City vs Liverpool" />
                <InputField label="League" value={formData.league} onChangeText={v => setFormData(p => ({ ...p, league: v }))} placeholder="e.g. Premier League" />
                <InputField label="Bookmaker" value={formData.bookmaker} onChangeText={v => setFormData(p => ({ ...p, bookmaker: v }))} placeholder="e.g. Pinnacle" />
                <InputField label="Selection *" value={formData.selection} onChangeText={v => setFormData(p => ({ ...p, selection: v }))} placeholder="e.g. Home Win -0.5" />
                <PickerRow label="Market Type" options={MARKETS} value={formData.marketType ?? ''} onChange={v => setFormData(p => ({ ...p, marketType: v }))} />
              </>
            )}

            {formTab === 'ODDS' && (
              <>
                <InputField
                  label="Decimal Odds"
                  value={formData.odds.toString()}
                  onChangeText={v => setFormData(p => ({ ...p, odds: parseFloat(v) || 0 }))}
                  keyboardType="decimal-pad"
                  placeholder="e.g. 2.10"
                />
                <Text style={styles.oddsHint}>
                  Implied probability: {formData.odds > 0 ? (100 / formData.odds).toFixed(1) : 0}%
                </Text>
                <InputField
                  label="Stake Amount ($)"
                  value={formData.stake.toString()}
                  onChangeText={v => setFormData(p => ({ ...p, stake: parseFloat(v) || 0 }))}
                  keyboardType="decimal-pad"
                  placeholder="e.g. 100"
                />

                <View style={styles.returnBox}>
                  <View>
                    <Text style={styles.returnLabel}>Potential Return</Text>
                    <Text style={[styles.returnValue, { color: colors.blue }]}>
                      ${(formData.stake * formData.odds).toFixed(2)}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.returnLabel, { color: colors.emerald }]}>Potential Profit</Text>
                    <Text style={[styles.returnValue, { color: colors.emerald }]}>
                      +${((formData.stake * formData.odds) - formData.stake).toFixed(2)}
                    </Text>
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Confidence</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    {[ConfidenceLevel.LOW, ConfidenceLevel.MEDIUM, ConfidenceLevel.HIGH].map(level => (
                      <TouchableOpacity
                        key={level}
                        style={[
                          styles.confBtn,
                          formData.confidence === level && {
                            borderColor: level === 'High' ? colors.emerald : level === 'Medium' ? colors.blue : colors.border,
                            backgroundColor: level === 'High' ? colors.emeraldBg : level === 'Medium' ? colors.blueBg : colors.bgCard,
                          },
                        ]}
                        onPress={() => setFormData(p => ({ ...p, confidence: level }))}
                      >
                        <Text style={[
                          styles.confBtnText,
                          formData.confidence === level && {
                            color: level === 'High' ? colors.emerald : level === 'Medium' ? colors.blue : colors.text,
                          },
                        ]}>
                          {level}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </>
            )}

            {formTab === 'RESULT' && (
              <>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Result</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm }}>
                    {[BetResult.WIN, BetResult.LOSS, BetResult.PENDING].map(r => (
                      <TouchableOpacity key={r} style={resultButtonStyle(r)} onPress={() => setFormData(p => ({ ...p, result: r }))}>
                        <Text style={resultTextStyle(r)}>{r}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    {[BetResult.HALF_WIN, BetResult.HALF_LOSS, BetResult.PUSH].map(r => (
                      <TouchableOpacity key={r} style={[resultButtonStyle(r), { flex: 1 }]} onPress={() => setFormData(p => ({ ...p, result: r }))}>
                        <Text style={resultTextStyle(r)}>{r === BetResult.HALF_WIN ? '½ WIN' : r === BetResult.HALF_LOSS ? '½ LOSS' : 'PUSH'}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <PickerRow label="Emotional State" options={EMOTIONS} value={formData.emotionalState ?? ''} onChange={v => setFormData(p => ({ ...p, emotionalState: v }))} />
                <InputField
                  label="Journal Notes"
                  value={formData.notes ?? ''}
                  onChangeText={v => setFormData(p => ({ ...p, notes: v }))}
                  placeholder="Strategy, reasoning, post-match review..."
                  multiline
                />
              </>
            )}
          </ScrollView>

          {/* Form Footer */}
          <View style={styles.formFooter}>
            {formTab !== 'DETAILS' && (
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => setFormTab(prev => prev === 'RESULT' ? 'ODDS' : 'DETAILS')}
              >
                <Text style={{ color: colors.textMuted }}>Back</Text>
              </TouchableOpacity>
            )}
            <View style={{ flex: 1 }} />
            <TouchableOpacity onPress={() => setShowForm(false)} style={styles.cancelBtn}>
              <Text style={{ color: colors.textMuted }}>Cancel</Text>
            </TouchableOpacity>
            {formTab === 'RESULT' ? (
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Save size={14} color="#fff" />
                <Text style={styles.saveBtnText}>Save Record</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.nextBtn}
                onPress={() => setFormTab(prev => prev === 'DETAILS' ? 'ODDS' : 'RESULT')}
              >
                <Text style={styles.nextBtnText}>Next</Text>
                <ChevronRight size={16} color={colors.blue} />
              </TouchableOpacity>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.md, backgroundColor: colors.bg, borderBottomWidth: 1, borderBottomColor: colors.borderFaint },
  tabRow: { flexDirection: 'row', backgroundColor: colors.bgCard, borderRadius: radius.md, padding: 3 },
  tabBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.sm },
  tabBtnActive: { backgroundColor: colors.bg },
  tabText: { color: colors.textMuted, fontSize: typography.sm, fontWeight: '600' },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.blue, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md, marginLeft: 'auto' },
  addBtnText: { color: '#fff', fontSize: typography.sm, fontWeight: '700' },
  statsScroll: { maxHeight: 64, borderBottomWidth: 1, borderBottomColor: colors.borderFaint },
  statsRow: { flexDirection: 'row', padding: spacing.sm, gap: spacing.xs },
  statPill: { alignItems: 'center', backgroundColor: colors.bgCard, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderWidth: 1, borderColor: colors.border },
  statPillLabel: { color: colors.textFaint, fontSize: 9, textTransform: 'uppercase' },
  statPillValue: { fontSize: typography.sm, fontWeight: '700' },
  emptyState: { alignItems: 'center', paddingVertical: spacing.xxxl },
  emptyText: { color: colors.textMuted, fontSize: typography.md, fontWeight: '600' },
  emptySubText: { color: colors.textFaint, fontSize: typography.sm, marginTop: spacing.xs },
  betCard: { backgroundColor: colors.bgCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, marginBottom: spacing.sm },
  betCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.xs },
  betCardMatch: { color: colors.text, fontSize: typography.sm, fontWeight: '700', flex: 1 },
  betCardSport: { color: colors.textFaint, fontSize: typography.xs, marginTop: 2 },
  betCardSel: { color: colors.blue, fontSize: typography.sm, marginBottom: spacing.sm },
  betCardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  betCardMeta: { color: colors.textMuted, fontSize: typography.xs },
  metaLabel: { color: colors.textFaint, fontWeight: '600' },
  betCardActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  betPL: { fontSize: typography.sm, fontWeight: '700' },
  actionBtn: { padding: 4 },
  sectionTitle: { color: colors.text, fontSize: typography.md, fontWeight: '700', marginBottom: spacing.md },
  pivotHeader: { backgroundColor: colors.bgSubtle, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  pivotTitle: { color: colors.yellow, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  pivotRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.borderFaint },
  pivotLabel: { flex: 1, color: colors.text, fontSize: typography.sm },
  pivotBets: { color: colors.textMuted, fontSize: typography.xs, marginRight: spacing.md },
  pivotWR: { color: colors.yellow, fontSize: typography.xs, fontWeight: '600', marginRight: spacing.md, minWidth: 36, textAlign: 'right' },
  pivotPL: { fontSize: typography.xs, fontWeight: '700', minWidth: 52, textAlign: 'right' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  modalBox: { backgroundColor: colors.bgCard, borderRadius: radius.xl, padding: spacing.xl, width: '100%', borderWidth: 1, borderColor: colors.border },
  modalTitle: { color: colors.text, fontSize: typography.lg, fontWeight: '700', marginBottom: spacing.md },
  modalBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.md },
  modalCancelBtn: { padding: spacing.sm },
  modalSaveBtn: { backgroundColor: colors.blue, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.md },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.bgCard },
  formTitle: { color: colors.text, fontSize: typography.lg, fontWeight: '700' },
  formTabs: { flexDirection: 'row', backgroundColor: colors.bgCard, borderBottomWidth: 1, borderBottomColor: colors.border },
  formTab: { flex: 1, paddingVertical: spacing.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  formTabActive: { borderBottomColor: colors.blue },
  formTabText: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  formGroup: { marginBottom: spacing.lg },
  label: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.xs },
  input: { backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.text, fontSize: typography.base },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.md, backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.blueBg, borderColor: colors.blue },
  chipText: { color: colors.textMuted, fontSize: typography.xs, fontWeight: '600' },
  chipTextActive: { color: colors.blue },
  oddsHint: { color: colors.textFaint, fontSize: typography.xs, marginTop: -spacing.md, marginBottom: spacing.md, textAlign: 'right' },
  returnBox: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.blueBg, borderWidth: 1, borderColor: colors.blue + '40', borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.lg },
  returnLabel: { color: colors.blue, fontSize: typography.xs, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  returnValue: { fontSize: typography.xl, fontWeight: '700' },
  confBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  confBtnText: { color: colors.textMuted, fontSize: typography.sm, fontWeight: '700' },
  resultBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  resultBtnActive: {},
  resultBtnText: { color: colors.textMuted, fontSize: typography.sm, fontWeight: '700' },
  formFooter: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bgCard },
  backBtn: { paddingHorizontal: spacing.md },
  cancelBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  saveBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: colors.blue, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.md },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: typography.sm },
  nextBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.md },
  nextBtnText: { color: colors.blue, fontWeight: '700', fontSize: typography.sm },
});
