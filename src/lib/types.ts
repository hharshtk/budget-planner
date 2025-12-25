// Core types for the expense tracker app

export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
  icon: string;
  isCustom: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  description: string;
  date: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  period: 'monthly' | 'yearly';
  alertThreshold: number; // percentage (0-100)
  createdAt: string;
  updatedAt: string;
}

export type AssetType = 'cash' | 'investment' | 'property' | 'vehicle' | 'other';
export type LiabilityType = 'credit_card' | 'loan' | 'mortgage' | 'other';

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  value: number;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Liability {
  id: string;
  name: string;
  type: LiabilityType;
  value: number;
  interestRate?: number;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface NetWorthSnapshot {
  id: string;
  date: string;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
}

export interface AppData {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  assets: Asset[];
  liabilities: Liability[];
  netWorthHistory: NetWorthSnapshot[];
}

// Filter types
export interface TransactionFilters {
  type?: TransactionType | 'all';
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  minAmount?: number;
  maxAmount?: number;
}

// Dashboard summary
export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  savings: number;
  savingsRate: number;
  netWorth: number;
  topExpenseCategories: { categoryId: string; amount: number; percentage: number }[];
  monthlyTrends: { month: string; income: number; expenses: number }[];
}

// Budget status
export interface BudgetStatus {
  budget: Budget;
  category: Category;
  spent: number;
  remaining: number;
  percentage: number;
  isOverBudget: boolean;
  isNearLimit: boolean;
}
