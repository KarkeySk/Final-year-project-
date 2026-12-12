export type TransactionType = 'income' | 'expense';

export type CategoryId = 'Food' | 'Transport' | 'Shopping' | 'Bills' | 'Others' | 'Income';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: CategoryId;
  merchant: string;
  date: string; // ISO
  note?: string;
  receiptUri?: string;
  unusual?: boolean;
}

export interface Budget {
  category: CategoryId;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline?: string;
  icon: string;
}

export interface UserProfile {
  name: string;
  email: string;
  currency: string;
  monthlyIncome: number;
  monthlyBudget: number;
  notifications: {
    budgetAlerts: boolean;
    unusualSpending: boolean;
    weeklySummary: boolean;
  };
}
