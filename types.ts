
export enum ExpenseCategory {
  Food = 'Food',
  Travel = 'Travel',
  Utilities = 'Utilities',
  Rent = 'Rent',
  Entertainment = 'Entertainment',
  Shopping = 'Shopping',
  Health = 'Health',
  Income = 'Income',
  Other = 'Other',
}

export interface Transaction {
  id: string;
  date: string; // Keep as string for simplicity, can be Date object if needed
  description: string;
  amount: number;
  type: 'Credit' | 'Debit';
  category: ExpenseCategory;
}

export interface AnalysisResult {
  transactions: Transaction[];
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  expenseByCategory: { name: string; value: number }[];
  monthlySpending: { name: string; expenses: number }[];
}
