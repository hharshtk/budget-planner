import { Category } from './types';

// Predefined expense categories
export const DEFAULT_EXPENSE_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'Food & Dining', type: 'expense', color: '#ef4444', icon: 'Utensils', isCustom: false },
  { name: 'Transportation', type: 'expense', color: '#f97316', icon: 'Car', isCustom: false },
  { name: 'Shopping', type: 'expense', color: '#eab308', icon: 'ShoppingBag', isCustom: false },
  { name: 'Entertainment', type: 'expense', color: '#84cc16', icon: 'Film', isCustom: false },
  { name: 'Bills & Utilities', type: 'expense', color: '#22c55e', icon: 'FileText', isCustom: false },
  { name: 'Healthcare', type: 'expense', color: '#14b8a6', icon: 'Heart', isCustom: false },
  { name: 'Education', type: 'expense', color: '#06b6d4', icon: 'GraduationCap', isCustom: false },
  { name: 'Personal Care', type: 'expense', color: '#3b82f6', icon: 'Sparkles', isCustom: false },
  { name: 'Housing', type: 'expense', color: '#6366f1', icon: 'Home', isCustom: false },
  { name: 'Insurance', type: 'expense', color: '#8b5cf6', icon: 'Shield', isCustom: false },
  { name: 'Travel', type: 'expense', color: '#a855f7', icon: 'Plane', isCustom: false },
  { name: 'Gifts & Donations', type: 'expense', color: '#d946ef', icon: 'Gift', isCustom: false },
  { name: 'Subscriptions', type: 'expense', color: '#ec4899', icon: 'CreditCard', isCustom: false },
  { name: 'Other Expenses', type: 'expense', color: '#78716c', icon: 'MoreHorizontal', isCustom: false },
];

// Predefined income categories
export const DEFAULT_INCOME_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'Salary', type: 'income', color: '#22c55e', icon: 'Briefcase', isCustom: false },
  { name: 'Freelance', type: 'income', color: '#10b981', icon: 'Laptop', isCustom: false },
  { name: 'Investments', type: 'income', color: '#14b8a6', icon: 'TrendingUp', isCustom: false },
  { name: 'Business', type: 'income', color: '#06b6d4', icon: 'Building', isCustom: false },
  { name: 'Rental Income', type: 'income', color: '#0ea5e9', icon: 'Home', isCustom: false },
  { name: 'Dividends', type: 'income', color: '#3b82f6', icon: 'PieChart', isCustom: false },
  { name: 'Interest', type: 'income', color: '#6366f1', icon: 'Percent', isCustom: false },
  { name: 'Gifts Received', type: 'income', color: '#8b5cf6', icon: 'Gift', isCustom: false },
  { name: 'Refunds', type: 'income', color: '#a855f7', icon: 'RotateCcw', isCustom: false },
  { name: 'Other Income', type: 'income', color: '#78716c', icon: 'MoreHorizontal', isCustom: false },
];

// Category colors for custom categories
export const CATEGORY_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e',
  '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6',
  '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#78716c',
];

// Asset type colors
export const ASSET_TYPE_COLORS: Record<string, string> = {
  cash: '#22c55e',
  investment: '#3b82f6',
  property: '#8b5cf6',
  vehicle: '#f97316',
  other: '#78716c',
};

// Liability type colors
export const LIABILITY_TYPE_COLORS: Record<string, string> = {
  credit_card: '#ef4444',
  loan: '#f97316',
  mortgage: '#eab308',
  other: '#78716c',
};

// Chart colors
export const CHART_COLORS = {
  income: '#22c55e',
  expense: '#ef4444',
  savings: '#3b82f6',
  neutral: '#6b7280',
};

// Date format
export const DATE_FORMAT = 'MMM dd, yyyy';
export const MONTH_FORMAT = 'MMM yyyy';

// Local storage keys
export const STORAGE_KEY = 'budget-planner-data';
