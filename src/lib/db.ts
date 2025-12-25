import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { v4 as uuidv4 } from 'uuid';
import { 
  AppData, 
  Transaction, 
  Category, 
  Budget, 
  Asset, 
  Liability,
  NetWorthSnapshot 
} from './types';
import { 
  DEFAULT_EXPENSE_CATEGORIES, 
  DEFAULT_INCOME_CATEGORIES,
  STORAGE_KEY 
} from './constants';

interface BudgetPlannerDB extends DBSchema {
  transactions: {
    key: string;
    value: Transaction;
    indexes: { 'by-date': string; 'by-category': string; 'by-type': string };
  };
  categories: {
    key: string;
    value: Category;
    indexes: { 'by-type': string };
  };
  budgets: {
    key: string;
    value: Budget;
    indexes: { 'by-category': string };
  };
  assets: {
    key: string;
    value: Asset;
  };
  liabilities: {
    key: string;
    value: Liability;
  };
  netWorthHistory: {
    key: string;
    value: NetWorthSnapshot;
    indexes: { 'by-date': string };
  };
}

let dbInstance: IDBPDatabase<BudgetPlannerDB> | null = null;

async function getDB(): Promise<IDBPDatabase<BudgetPlannerDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<BudgetPlannerDB>('budget-planner', 1, {
    upgrade(db) {
      // Transactions store
      const transactionStore = db.createObjectStore('transactions', { keyPath: 'id' });
      transactionStore.createIndex('by-date', 'date');
      transactionStore.createIndex('by-category', 'categoryId');
      transactionStore.createIndex('by-type', 'type');

      // Categories store
      const categoryStore = db.createObjectStore('categories', { keyPath: 'id' });
      categoryStore.createIndex('by-type', 'type');

      // Budgets store
      const budgetStore = db.createObjectStore('budgets', { keyPath: 'id' });
      budgetStore.createIndex('by-category', 'categoryId');

      // Assets store
      db.createObjectStore('assets', { keyPath: 'id' });

      // Liabilities store
      db.createObjectStore('liabilities', { keyPath: 'id' });

      // Net worth history store
      const netWorthStore = db.createObjectStore('netWorthHistory', { keyPath: 'id' });
      netWorthStore.createIndex('by-date', 'date');
    },
  });

  return dbInstance;
}

// Initialize default categories
export async function initializeDefaultData(): Promise<void> {
  const db = await getDB();
  const existingCategories = await db.getAll('categories');
  
  if (existingCategories.length === 0) {
    const allCategories = [
      ...DEFAULT_EXPENSE_CATEGORIES.map(cat => ({ ...cat, id: uuidv4() })),
      ...DEFAULT_INCOME_CATEGORIES.map(cat => ({ ...cat, id: uuidv4() })),
    ];

    const tx = db.transaction('categories', 'readwrite');
    await Promise.all([
      ...allCategories.map(cat => tx.store.add(cat)),
      tx.done,
    ]);
  }
}

// Transaction operations
export async function getTransactions(): Promise<Transaction[]> {
  const db = await getDB();
  return db.getAll('transactions');
}

export async function getTransaction(id: string): Promise<Transaction | undefined> {
  const db = await getDB();
  return db.get('transactions', id);
}

export async function addTransaction(transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
  const db = await getDB();
  const now = new Date().toISOString();
  const newTransaction: Transaction = {
    ...transaction,
    id: uuidv4(),
    createdAt: now,
    updatedAt: now,
  };
  await db.add('transactions', newTransaction);
  return newTransaction;
}

export async function updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction> {
  const db = await getDB();
  const existing = await db.get('transactions', id);
  if (!existing) throw new Error('Transaction not found');
  
  const updated: Transaction = {
    ...existing,
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };
  await db.put('transactions', updated);
  return updated;
}

export async function deleteTransaction(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('transactions', id);
}

export async function bulkAddTransactions(transactions: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<Transaction[]> {
  const db = await getDB();
  const now = new Date().toISOString();
  const newTransactions: Transaction[] = transactions.map(t => ({
    ...t,
    id: uuidv4(),
    createdAt: now,
    updatedAt: now,
  }));
  
  const tx = db.transaction('transactions', 'readwrite');
  await Promise.all([
    ...newTransactions.map(t => tx.store.add(t)),
    tx.done,
  ]);
  
  return newTransactions;
}

// Category operations
export async function getCategories(): Promise<Category[]> {
  const db = await getDB();
  return db.getAll('categories');
}

export async function getCategory(id: string): Promise<Category | undefined> {
  const db = await getDB();
  return db.get('categories', id);
}

export async function addCategory(category: Omit<Category, 'id'>): Promise<Category> {
  const db = await getDB();
  const newCategory: Category = {
    ...category,
    id: uuidv4(),
  };
  await db.add('categories', newCategory);
  return newCategory;
}

export async function updateCategory(id: string, updates: Partial<Category>): Promise<Category> {
  const db = await getDB();
  const existing = await db.get('categories', id);
  if (!existing) throw new Error('Category not found');
  
  const updated: Category = {
    ...existing,
    ...updates,
    id,
  };
  await db.put('categories', updated);
  return updated;
}

export async function deleteCategory(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('categories', id);
}

// Budget operations
export async function getBudgets(): Promise<Budget[]> {
  const db = await getDB();
  return db.getAll('budgets');
}

export async function getBudget(id: string): Promise<Budget | undefined> {
  const db = await getDB();
  return db.get('budgets', id);
}

export async function addBudget(budget: Omit<Budget, 'id' | 'createdAt' | 'updatedAt'>): Promise<Budget> {
  const db = await getDB();
  const now = new Date().toISOString();
  const newBudget: Budget = {
    ...budget,
    id: uuidv4(),
    createdAt: now,
    updatedAt: now,
  };
  await db.add('budgets', newBudget);
  return newBudget;
}

export async function updateBudget(id: string, updates: Partial<Budget>): Promise<Budget> {
  const db = await getDB();
  const existing = await db.get('budgets', id);
  if (!existing) throw new Error('Budget not found');
  
  const updated: Budget = {
    ...existing,
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };
  await db.put('budgets', updated);
  return updated;
}

export async function deleteBudget(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('budgets', id);
}

// Asset operations
export async function getAssets(): Promise<Asset[]> {
  const db = await getDB();
  return db.getAll('assets');
}

export async function addAsset(asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>): Promise<Asset> {
  const db = await getDB();
  const now = new Date().toISOString();
  const newAsset: Asset = {
    ...asset,
    id: uuidv4(),
    createdAt: now,
    updatedAt: now,
  };
  await db.add('assets', newAsset);
  return newAsset;
}

export async function updateAsset(id: string, updates: Partial<Asset>): Promise<Asset> {
  const db = await getDB();
  const existing = await db.get('assets', id);
  if (!existing) throw new Error('Asset not found');
  
  const updated: Asset = {
    ...existing,
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };
  await db.put('assets', updated);
  return updated;
}

export async function deleteAsset(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('assets', id);
}

// Liability operations
export async function getLiabilities(): Promise<Liability[]> {
  const db = await getDB();
  return db.getAll('liabilities');
}

export async function addLiability(liability: Omit<Liability, 'id' | 'createdAt' | 'updatedAt'>): Promise<Liability> {
  const db = await getDB();
  const now = new Date().toISOString();
  const newLiability: Liability = {
    ...liability,
    id: uuidv4(),
    createdAt: now,
    updatedAt: now,
  };
  await db.add('liabilities', newLiability);
  return newLiability;
}

export async function updateLiability(id: string, updates: Partial<Liability>): Promise<Liability> {
  const db = await getDB();
  const existing = await db.get('liabilities', id);
  if (!existing) throw new Error('Liability not found');
  
  const updated: Liability = {
    ...existing,
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };
  await db.put('liabilities', updated);
  return updated;
}

export async function deleteLiability(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('liabilities', id);
}

// Net worth history operations
export async function getNetWorthHistory(): Promise<NetWorthSnapshot[]> {
  const db = await getDB();
  return db.getAll('netWorthHistory');
}

export async function addNetWorthSnapshot(snapshot: Omit<NetWorthSnapshot, 'id'>): Promise<NetWorthSnapshot> {
  const db = await getDB();
  const newSnapshot: NetWorthSnapshot = {
    ...snapshot,
    id: uuidv4(),
  };
  await db.add('netWorthHistory', newSnapshot);
  return newSnapshot;
}

// Export all data
export async function exportAllData(): Promise<AppData> {
  const db = await getDB();
  return {
    transactions: await db.getAll('transactions'),
    categories: await db.getAll('categories'),
    budgets: await db.getAll('budgets'),
    assets: await db.getAll('assets'),
    liabilities: await db.getAll('liabilities'),
    netWorthHistory: await db.getAll('netWorthHistory'),
  };
}

// Import all data
export async function importAllData(data: AppData): Promise<void> {
  const db = await getDB();
  
  // Clear existing data
  const stores = ['transactions', 'categories', 'budgets', 'assets', 'liabilities', 'netWorthHistory'] as const;
  
  for (const store of stores) {
    const tx = db.transaction(store, 'readwrite');
    await tx.store.clear();
    await tx.done;
  }
  
  // Import new data
  if (data.categories.length > 0) {
    const tx = db.transaction('categories', 'readwrite');
    await Promise.all([...data.categories.map(c => tx.store.add(c)), tx.done]);
  }
  
  if (data.transactions.length > 0) {
    const tx = db.transaction('transactions', 'readwrite');
    await Promise.all([...data.transactions.map(t => tx.store.add(t)), tx.done]);
  }
  
  if (data.budgets.length > 0) {
    const tx = db.transaction('budgets', 'readwrite');
    await Promise.all([...data.budgets.map(b => tx.store.add(b)), tx.done]);
  }
  
  if (data.assets.length > 0) {
    const tx = db.transaction('assets', 'readwrite');
    await Promise.all([...data.assets.map(a => tx.store.add(a)), tx.done]);
  }
  
  if (data.liabilities.length > 0) {
    const tx = db.transaction('liabilities', 'readwrite');
    await Promise.all([...data.liabilities.map(l => tx.store.add(l)), tx.done]);
  }
  
  if (data.netWorthHistory.length > 0) {
    const tx = db.transaction('netWorthHistory', 'readwrite');
    await Promise.all([...data.netWorthHistory.map(n => tx.store.add(n)), tx.done]);
  }
}

// Clear all data
export async function clearAllData(): Promise<void> {
  const db = await getDB();
  const stores = ['transactions', 'categories', 'budgets', 'assets', 'liabilities', 'netWorthHistory'] as const;
  
  for (const store of stores) {
    const tx = db.transaction(store, 'readwrite');
    await tx.store.clear();
    await tx.done;
  }
  
  // Re-initialize default categories
  await initializeDefaultData();
}
