import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, Budget, SavingsGoal, UserProfile } from '../types';
import { seedTransactions, seedBudgets, seedGoals, defaultProfile } from '../data/mock';
import { uid } from '../utils/format';

type Ctx = {
  ready: boolean;
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  hasOnboarded: boolean;
  completeOnboarding: (p: Partial<UserProfile>) => void;
  transactions: Transaction[];
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  budgets: Budget[];
  setBudgets: (b: Budget[]) => void;
  goals: SavingsGoal[];
  addGoal: (g: Omit<SavingsGoal, 'id'>) => void;
  updateGoal: (id: string, patch: Partial<SavingsGoal>) => void;
  deleteGoal: (id: string) => void;
  logout: () => void;
};

const AppContext = createContext<Ctx | null>(null);
const KEY = 'finsight_state_v1';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfileState] = useState<UserProfile>(defaultProfile);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>(seedTransactions);
  const [budgets, setBudgetsState] = useState<Budget[]>(seedBudgets);
  const [goals, setGoals] = useState<SavingsGoal[]>(seedGoals);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const s = JSON.parse(raw);
          if (s.profile) setProfileState(s.profile);
          if (typeof s.hasOnboarded === 'boolean') setHasOnboarded(s.hasOnboarded);
          if (Array.isArray(s.transactions)) setTransactions(s.transactions);
          if (Array.isArray(s.budgets)) setBudgetsState(s.budgets);
          if (Array.isArray(s.goals)) setGoals(s.goals);
        }
      } catch (e) {
        // ignore corrupt storage, fall back to seeds
        console.warn('load state failed', e);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ profile, hasOnboarded, transactions, budgets, goals })).catch(() => {});
  }, [ready, profile, hasOnboarded, transactions, budgets, goals]);

  const value = useMemo<Ctx>(() => ({
    ready,
    profile,
    setProfile: setProfileState,
    hasOnboarded,
    completeOnboarding: (p) => {
      setProfileState((prev) => ({ ...prev, ...p }));
      setHasOnboarded(true);
    },
    transactions,
    addTransaction: (t) => setTransactions((prev) => [{ ...t, id: uid('tx') }, ...prev]),
    updateTransaction: (id, patch) => setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t))),
    deleteTransaction: (id) => setTransactions((prev) => prev.filter((t) => t.id !== id)),
    budgets,
    setBudgets: setBudgetsState,
    goals,
    addGoal: (g) => setGoals((prev) => [{ ...g, id: uid('goal') }, ...prev]),
    updateGoal: (id, patch) => setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g))),
    deleteGoal: (id) => setGoals((prev) => prev.filter((g) => g.id !== id)),
    logout: () => {
      setHasOnboarded(false);
      setProfileState(defaultProfile);
    },
  }), [ready, profile, hasOnboarded, transactions, budgets, goals]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
