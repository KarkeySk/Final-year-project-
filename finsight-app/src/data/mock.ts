import { Transaction, Budget, SavingsGoal, UserProfile, CategoryId } from '../types';

export const defaultProfile: UserProfile = {
  name: 'Alex Shrestha',
  email: 'alex.shrestha@university.edu',
  currency: 'NPR',
  monthlyIncome: 60000,
  monthlyBudget: 20000,
  notifications: {
    budgetAlerts: true,
    unusualSpending: true,
    weeklySummary: false,
  },
};

export const seedTransactions: Transaction[] = [
  { id: 't1', type: 'expense', amount: 1250, category: 'Food', merchant: 'Himalayan Java', date: '2026-12-05', note: 'Coffee & sandwich' },
  { id: 't2', type: 'expense', amount: 600, category: 'Transport', merchant: 'Pathao Ride', date: '2026-12-04', note: 'Ride to campus' },
  { id: 't3', type: 'expense', amount: 2500, category: 'Shopping', merchant: 'Bhatbhateni', date: '2026-12-03', note: 'Groceries & supplies', unusual: true },
  { id: 't4', type: 'expense', amount: 1800, category: 'Bills', merchant: 'NEA Electricity', date: '2026-12-02', note: 'Monthly bill' },
  { id: 't5', type: 'income', amount: 60000, category: 'Income', merchant: 'Monthly Salary', date: '2026-12-01', note: 'Direct deposit' },
  { id: 't6', type: 'expense', amount: 450, category: 'Food', merchant: 'KFC Durbar Marg', date: '2026-11-28', note: 'Lunch' },
  { id: 't7', type: 'expense', amount: 3200, category: 'Bills', merchant: 'Worldlink Internet', date: '2026-11-25', note: 'Internet plan' },
  { id: 't8', type: 'expense', amount: 900, category: 'Transport', merchant: 'Yatayat', date: '2026-11-22', note: 'Weekly commute' },
];

export const seedBudgets: Budget[] = [
  { category: 'Food', limit: 6000 },
  { category: 'Transport', limit: 3000 },
  { category: 'Shopping', limit: 5000 },
  { category: 'Bills', limit: 4000 },
  { category: 'Others', limit: 2000 },
];

export const seedGoals: SavingsGoal[] = [
  { id: 'g1', name: 'Emergency Fund', target: 50000, current: 18500, deadline: '2027-06-01', icon: 'savings' },
  { id: 'g2', name: 'New Laptop', target: 120000, current: 45000, deadline: '2027-03-01', icon: 'laptop_mac' },
  { id: 'g3', name: 'Dashain Travel', target: 25000, current: 12000, deadline: '2027-10-01', icon: 'flight' },
];

export const categories: { id: CategoryId; icon: string; color: string }[] = [
  { id: 'Food', icon: 'restaurant', color: '#0D9488' },
  { id: 'Transport', icon: 'directions_car', color: '#2563EB' },
  { id: 'Shopping', icon: 'shopping_bag', color: '#F59E0B' },
  { id: 'Bills', icon: 'receipt_long', color: '#E11D48' },
  { id: 'Others', icon: 'category', color: '#64748B' },
  { id: 'Income', icon: 'payments', color: '#0F8B5F' },
];
