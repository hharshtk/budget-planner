'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useApp } from '@/lib/context';
import { formatCurrency } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import { AlertTriangle, PiggyBank } from 'lucide-react';
import { EmptyState } from '@/components/ui/states';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function BudgetOverview() {
  const { getBudgetStatuses } = useApp();
  const budgetStatuses = getBudgetStatuses();

  if (budgetStatuses.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Budget Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={<PiggyBank className="h-8 w-8 text-muted-foreground" />}
            title="No budgets set"
            description="Create budgets to track your spending limits."
            action={
              <Link href="/budgets">
                <Button>Set Budget</Button>
              </Link>
            }
          />
        </CardContent>
      </Card>
    );
  }

  const topBudgets = budgetStatuses.slice(0, 4);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Budget Overview</CardTitle>
        <Link href="/budgets">
          <Button variant="ghost" size="sm">
            View all
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topBudgets.map((status) => (
            <div key={status.budget.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: status.category.color }}
                  />
                  <span className="text-sm font-medium">{status.category.name}</span>
                  {status.isOverBudget && (
                    <Badge variant="destructive" className="text-xs px-1.5 py-0">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Over
                    </Badge>
                  )}
                  {status.isNearLimit && !status.isOverBudget && (
                    <Badge variant="secondary" className="text-xs px-1.5 py-0 bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Near limit
                    </Badge>
                  )}
                </div>
                <span className="text-sm text-muted-foreground">
                  {formatCurrency(status.spent)} / {formatCurrency(status.budget.amount)}
                </span>
              </div>
              <Progress
                value={Math.min(status.percentage, 100)}
                className={cn(
                  'h-2',
                  status.isOverBudget && '[&>div]:bg-red-500',
                  status.isNearLimit && !status.isOverBudget && '[&>div]:bg-yellow-500'
                )}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
