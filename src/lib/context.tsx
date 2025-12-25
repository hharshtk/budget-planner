'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  Transaction, 
  Category, 
  Budget, 
  Asset, 
  Liability,
  NetWorthSnapshot,
  TransactionFilters,
  DashboardSummary,
  BudgetStatus,
} from '@/lib/types';
import * as db from '@/lib/db';
import { 
  startOfMonth, 
  endOfMonth, 
  format, 
  parseISO, 
  isWithinInterval,
  subMonths,
  startOfYear,
  endOfYear,
} from 'date-fns';

interface AppContextType {
  // State
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  assets: Asset[];
  liabilities: Liability[];
  netWorthHistory: NetWorthSnapshot[];
  isLoading: boolean;
  
  // Transaction actions
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  bulkAddTransactions: (transactions: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>[]) => Promise<void>;
  
  // Category actions
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  
  // Budget actions
  addBudget: (budget: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  
  // Asset actions
  addAsset: (asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateAsset: (id: string, updates: Partial<Asset>) => Promise<void>;
  deleteAsset: (id: string) => Promise<void>;
  
  // Liability actions
  addLiability: (liability: Omit<Liability, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateLiability: (id: string, updates: Partial<Liability>) => Promise<void>;
  deleteLiability: (id: string) => Promise<void>;
  
  // Net worth actions
  recordNetWorthSnapshot: () => Promise<void>;
  
  // Computed data
  getFilteredTransactions: (filters: TransactionFilters) => Transaction[];
  getDashboardSummary: (month?: Date) => DashboardSummary;
  getBudgetStatuses: (month?: Date) => BudgetStatus[];
  getCategoryById: (id: string) => Category | undefined;
  getNetWorth: () => { totalAssets: number; totalLiabilities: number; netWorth: number };
  
  // Data management
  refreshData: () => Promise<void>;
  clearAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [liabilities, setLiabilities] = useState<Liability[]>([]);
  const [netWorthHistory, setNetWorthHistory] = useState<NetWorthSnapshot[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      await db.initializeDefaultData();
      const [txns, cats, budgs, assets, liabs, netWorth] = await Promise.all([
        db.getTransactions(),
        db.getCategories(),
        db.getBudgets(),
        db.getAssets(),
        db.getLiabilities(),
        db.getNetWorthHistory(),
      ]);
      setTransactions(txns);
      setCategories(cats);
      setBudgets(budgs);
      setAssets(assets);
      setLiabilities(liabs);
      setNetWorthHistory(netWorth);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Transaction actions
  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTransaction = await db.addTransaction(transaction);
    setTransactions(prev => [...prev, newTransaction]);
  };

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    const updated = await db.updateTransaction(id, updates);
    setTransactions(prev => prev.map(t => t.id === id ? updated : t));
  };

  const deleteTransaction = async (id: string) => {
    await db.deleteTransaction(id);
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const bulkAddTransactions = async (txns: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>[]) => {
    const newTransactions = await db.bulkAddTransactions(txns);
    setTransactions(prev => [...prev, ...newTransactions]);
  };

  // Category actions
  const addCategory = async (category: Omit<Category, 'id'>) => {
    const newCategory = await db.addCategory(category);
    setCategories(prev => [...prev, newCategory]);
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    const updated = await db.updateCategory(id, updates);
    setCategories(prev => prev.map(c => c.id === id ? updated : c));
  };

  const deleteCategory = async (id: string) => {
    await db.deleteCategory(id);
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  // Budget actions
  const addBudget = async (budget: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newBudget = await db.addBudget(budget);
    setBudgets(prev => [...prev, newBudget]);
  };

  const updateBudget = async (id: string, updates: Partial<Budget>) => {
    const updated = await db.updateBudget(id, updates);
    setBudgets(prev => prev.map(b => b.id === id ? updated : b));
  };

  const deleteBudget = async (id: string) => {
    await db.deleteBudget(id);
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  // Asset actions
  const addAsset = async (asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newAsset = await db.addAsset(asset);
    setAssets(prev => [...prev, newAsset]);
  };

  const updateAsset = async (id: string, updates: Partial<Asset>) => {
    const updated = await db.updateAsset(id, updates);
    setAssets(prev => prev.map(a => a.id === id ? updated : a));
  };

  const deleteAsset = async (id: string) => {
    await db.deleteAsset(id);
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  // Liability actions
  const addLiability = async (liability: Omit<Liability, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newLiability = await db.addLiability(liability);
    setLiabilities(prev => [...prev, newLiability]);
  };

  const updateLiability = async (id: string, updates: Partial<Liability>) => {
    const updated = await db.updateLiability(id, updates);
    setLiabilities(prev => prev.map(l => l.id === id ? updated : l));
  };

  const deleteLiability = async (id: string) => {
    await db.deleteLiability(id);
    setLiabilities(prev => prev.filter(l => l.id !== id));
  };

  // Net worth
  const getNetWorth = useCallback(() => {
    const totalAssets = assets.reduce((sum, a) => sum + a.value, 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + l.value, 0);
    return { totalAssets, totalLiabilities, netWorth: totalAssets - totalLiabilities };
  }, [assets, liabilities]);

  const recordNetWorthSnapshot = async () => {
    const { totalAssets, totalLiabilities, netWorth } = getNetWorth();
    const snapshot = await db.addNetWorthSnapshot({
      date: new Date().toISOString(),
      totalAssets,
      totalLiabilities,
      netWorth,
    });
    setNetWorthHistory(prev => [...prev, snapshot]);
  };

  // Computed data
  const getCategoryById = useCallback((id: string) => {
    return categories.find(c => c.id === id);
  }, [categories]);

  const getFilteredTransactions = useCallback((filters: TransactionFilters): Transaction[] => {
    return transactions.filter(t => {
      if (filters.type && filters.type !== 'all' && t.type !== filters.type) return false;
      if (filters.categoryId && t.categoryId !== filters.categoryId) return false;
      if (filters.startDate && t.date < filters.startDate) return false;
      if (filters.endDate && t.date > filters.endDate) return false;
      if (filters.minAmount && t.amount < filters.minAmount) return false;
      if (filters.maxAmount && t.amount > filters.maxAmount) return false;
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const category = getCategoryById(t.categoryId);
        const categoryName = category?.name.toLowerCase() || '';
        if (!t.description.toLowerCase().includes(searchLower) && 
            !categoryName.includes(searchLower)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, getCategoryById]);

  const getDashboardSummary = useCallback((month?: Date): DashboardSummary => {
    const targetMonth = month || new Date();
    const monthStart = startOfMonth(targetMonth);
    const monthEnd = endOfMonth(targetMonth);

    const monthlyTransactions = transactions.filter(t => {
      const date = parseISO(t.date);
      return isWithinInterval(date, { start: monthStart, end: monthEnd });
    });

    const totalIncome = monthlyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const savings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

    // Top expense categories
    const expensesByCategory = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.categoryId] = (acc[t.categoryId] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const topExpenseCategories = Object.entries(expensesByCategory)
      .map(([categoryId, amount]) => ({
        categoryId,
        amount,
        percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    // Monthly trends (last 6 months)
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i--) {
      const m = subMonths(targetMonth, i);
      const mStart = startOfMonth(m);
      const mEnd = endOfMonth(m);
      
      const mTransactions = transactions.filter(t => {
        const date = parseISO(t.date);
        return isWithinInterval(date, { start: mStart, end: mEnd });
      });

      const income = mTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expenses = mTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      monthlyTrends.push({
        month: format(m, 'MMM yyyy'),
        income,
        expenses,
      });
    }

    const { netWorth } = getNetWorth();

    return {
      totalIncome,
      totalExpenses,
      savings,
      savingsRate,
      netWorth,
      topExpenseCategories,
      monthlyTrends,
    };
  }, [transactions, getNetWorth]);

  const getBudgetStatuses = useCallback((month?: Date): BudgetStatus[] => {
    const targetMonth = month || new Date();
    const monthStart = startOfMonth(targetMonth);
    const monthEnd = endOfMonth(targetMonth);
    const yearStart = startOfYear(targetMonth);
    const yearEnd = endOfYear(targetMonth);

    return budgets.map(budget => {
      const category = getCategoryById(budget.categoryId);
      if (!category) {
        return {
          budget,
          category: { id: '', name: 'Unknown', type: 'expense' as const, color: '#gray', icon: '', isCustom: false },
          spent: 0,
          remaining: budget.amount,
          percentage: 0,
          isOverBudget: false,
          isNearLimit: false,
        };
      }

      const periodStart = budget.period === 'monthly' ? monthStart : yearStart;
      const periodEnd = budget.period === 'monthly' ? monthEnd : yearEnd;

      const spent = transactions
        .filter(t => {
          if (t.categoryId !== budget.categoryId || t.type !== 'expense') return false;
          const date = parseISO(t.date);
          return isWithinInterval(date, { start: periodStart, end: periodEnd });
        })
        .reduce((sum, t) => sum + t.amount, 0);

      const remaining = Math.max(0, budget.amount - spent);
      const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
      const isOverBudget = spent > budget.amount;
      const isNearLimit = !isOverBudget && percentage >= budget.alertThreshold;

      return {
        budget,
        category,
        spent,
        remaining,
        percentage,
        isOverBudget,
        isNearLimit,
      };
    });
  }, [budgets, transactions, getCategoryById]);

  const clearAllData = async () => {
    await db.clearAllData();
    await refreshData();
  };

  return (
    <AppContext.Provider
      value={{
        transactions,
        categories,
        budgets,
        assets,
        liabilities,
        netWorthHistory,
        isLoading,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        bulkAddTransactions,
        addCategory,
        updateCategory,
        deleteCategory,
        addBudget,
        updateBudget,
        deleteBudget,
        addAsset,
        updateAsset,
        deleteAsset,
        addLiability,
        updateLiability,
        deleteLiability,
        recordNetWorthSnapshot,
        getFilteredTransactions,
        getDashboardSummary,
        getBudgetStatuses,
        getCategoryById,
        getNetWorth,
        refreshData,
        clearAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
