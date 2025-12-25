import { format, parseISO } from 'date-fns';
import { Transaction, Category } from './types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString: string, formatStr: string = 'MMM dd, yyyy'): string {
  return format(parseISO(dateString), formatStr);
}

export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function getTransactionSign(type: 'income' | 'expense'): string {
  return type === 'income' ? '+' : '-';
}

export function getTransactionColor(type: 'income' | 'expense'): string {
  return type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
}

export function getAmountColor(amount: number): string {
  if (amount > 0) return 'text-green-600 dark:text-green-400';
  if (amount < 0) return 'text-red-600 dark:text-red-400';
  return 'text-muted-foreground';
}

// CSV Export
export function exportTransactionsToCSV(
  transactions: Transaction[],
  categories: Category[]
): string {
  const headers = ['Date', 'Type', 'Category', 'Description', 'Amount'];
  const rows = transactions.map(t => {
    const category = categories.find(c => c.id === t.categoryId);
    return [
      formatDate(t.date, 'yyyy-MM-dd'),
      t.type,
      category?.name || 'Unknown',
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount.toString(),
    ].join(',');
  });
  
  return [headers.join(','), ...rows].join('\n');
}

// CSV Import
export function parseCSVTransactions(
  csvContent: string,
  categories: Category[]
): Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>[] {
  const lines = csvContent.trim().split('\n');
  if (lines.length < 2) return [];
  
  // Skip header
  const dataLines = lines.slice(1);
  
  return dataLines.map(line => {
    // Handle quoted fields
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        fields.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    fields.push(current.trim());
    
    const [date, type, categoryName, description, amountStr] = fields;
    
    // Find or create category
    const normalizedType = type.toLowerCase() === 'income' ? 'income' : 'expense';
    let category = categories.find(
      c => c.name.toLowerCase() === categoryName.toLowerCase() && c.type === normalizedType
    );
    
    // If no category found, use "Other"
    if (!category) {
      category = categories.find(
        c => c.name.includes('Other') && c.type === normalizedType
      );
    }
    
    return {
      date: new Date(date).toISOString(),
      type: normalizedType as 'income' | 'expense',
      categoryId: category?.id || '',
      description: description.replace(/^"|"$/g, ''),
      amount: Math.abs(parseFloat(amountStr) || 0),
    };
  }).filter(t => t.categoryId && t.amount > 0);
}

// Download helper
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Debounce helper
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}
