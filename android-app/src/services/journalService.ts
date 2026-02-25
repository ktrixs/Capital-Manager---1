import AsyncStorage from '@react-native-async-storage/async-storage';
import { Bet, CycleState, AllocationState } from '../types';

const STORAGE_KEY = 'alphabet_bets_v1';
const BANKROLL_KEY = 'alphabet_bankroll_v1';
const CYCLE_KEY = 'alphabet_cycle_v1';
const ALLOCATION_KEY = 'alphabet_allocation_v1';

export const getBets = async (): Promise<Bet[]> => {
  const data = await AsyncStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveBet = async (bet: Bet): Promise<Bet[]> => {
  const bets = await getBets();
  const index = bets.findIndex(b => b.id === bet.id);
  if (index >= 0) {
    bets[index] = bet;
  } else {
    bets.push(bet);
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(bets));
  return bets;
};

export const deleteBet = async (id: string): Promise<Bet[]> => {
  const bets = (await getBets()).filter(b => b.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(bets));
  return bets;
};

export const clearJournal = async (): Promise<void> => {
  await AsyncStorage.removeItem(STORAGE_KEY);
};

export const getStartingBankroll = async (): Promise<number> => {
  const data = await AsyncStorage.getItem(BANKROLL_KEY);
  return data ? parseFloat(data) : 10000;
};

export const saveStartingBankroll = async (amount: number): Promise<number> => {
  await AsyncStorage.setItem(BANKROLL_KEY, amount.toString());
  return amount;
};

export const getCycleState = async (): Promise<CycleState | null> => {
  const data = await AsyncStorage.getItem(CYCLE_KEY);
  return data ? JSON.parse(data) : null;
};

export const saveCycleState = async (state: CycleState): Promise<void> => {
  await AsyncStorage.setItem(CYCLE_KEY, JSON.stringify(state));
};

export const getAllocationState = async (): Promise<AllocationState | null> => {
  const data = await AsyncStorage.getItem(ALLOCATION_KEY);
  return data ? JSON.parse(data) : null;
};

export const saveAllocationState = async (state: AllocationState): Promise<void> => {
  await AsyncStorage.setItem(ALLOCATION_KEY, JSON.stringify(state));
};
