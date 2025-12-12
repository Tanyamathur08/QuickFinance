export type RecurringType = 'bill' | 'emi' | 'invest' | 'subscription';

export interface RecurringItem {
  name: string;
  amount: number;
  date: number; // Day of month (1-31)
  type: RecurringType;
}

export interface CustomReminder {
  id: string;
  title: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  priority: 'high' | 'medium';
  isPaid: boolean;
}

export interface Goal {
  name: string;
  months?: number;
  targetAmount?: number;
  savedAmount?: number;
}

export interface FinancialPreferences {
  risk: 'conservative' | 'balanced' | 'growth';
}

export interface FinancialData {
  userName?: string;
  income: number;
  payday: string | number;
  recurring: RecurringItem[];
  customReminders: CustomReminder[];
  goals: Goal[];
  preferences: FinancialPreferences;
}