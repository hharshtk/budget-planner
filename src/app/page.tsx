'use client';

import { useApp } from '@/lib/context';
import { StatCard } from '@/components/dashboard/stat-card';
import { CategoryBreakdownChart } from '@/components/dashboard/category-breakdown-chart';
import { MonthlyTrendsChart } from '@/components/dashboard/monthly-trends-chart';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { BudgetOverview } from '@/components/dashboard/budget-overview';
import { LoadingState } from '@/components/ui/states';
import { formatCurrency, formatPercentage } from '@/lib/helpers';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Wallet,
} from 'lucide-react';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { isLoading, getDashboardSummary } = useApp();
  const summary = getDashboardSummary();

  if (isLoading) {
    return <LoadingState message="Loading your financial data..." />;
  }

  const currentMonth = format(new Date(), 'MMMM yyyy');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">{currentMonth} Overview</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Income"
          value={formatCurrency(summary.totalIncome)}
          icon={<TrendingUp className="h-5 w-5" />}
          variant="income"
          description="This month"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(summary.totalExpenses)}
          icon={<TrendingDown className="h-5 w-5" />}
          variant="expense"
          description="This month"
        />
        <StatCard
          title="Savings"
          value={formatCurrency(summary.savings)}
          icon={<PiggyBank className="h-5 w-5" />}
          variant={summary.savings >= 0 ? 'income' : 'expense'}
          description={`${formatPercentage(summary.savingsRate)} of income`}
        />
        <StatCard
          title="Net Worth"
          value={formatCurrency(summary.netWorth)}
          icon={<Wallet className="h-5 w-5" />}
          variant="neutral"
          description="Total assets - liabilities"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <CategoryBreakdownChart data={summary.topExpenseCategories} />
        <MonthlyTrendsChart data={summary.monthlyTrends} />
      </div>

      {/* Transactions and Budget Overview */}
      <div className="grid gap-4 md:grid-cols-2">
        <RecentTransactions />
        <BudgetOverview />
      </div>
    </div>
  );
}
