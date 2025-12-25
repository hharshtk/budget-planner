'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { BudgetDialog } from '@/components/budgets/budget-dialog';
import { LoadingState, EmptyState } from '@/components/ui/states';
import { Budget, BudgetStatus } from '@/lib/types';
import { formatCurrency, formatPercentage } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import {
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  PiggyBank,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts';

export default function BudgetsPage() {
  const { isLoading, budgets, getBudgetStatuses, deleteBudget, getCategoryById } = useApp();

  const [budgetDialogOpen, setBudgetDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const budgetStatuses = getBudgetStatuses();

  // Calculate summary stats
  const totalBudget = budgetStatuses.reduce((sum, s) => sum + s.budget.amount, 0);
  const totalSpent = budgetStatuses.reduce((sum, s) => sum + s.spent, 0);
  const overBudgetCount = budgetStatuses.filter((s) => s.isOverBudget).length;
  const nearLimitCount = budgetStatuses.filter((s) => s.isNearLimit).length;

  // Prepare chart data
  const chartData = budgetStatuses.map((status) => ({
    name: status.category.name,
    budget: status.budget.amount,
    spent: status.spent,
    color: status.category.color,
  }));

  const handleAddBudget = () => {
    setEditingBudget(null);
    setBudgetDialogOpen(true);
  };

  const handleEditBudget = (budget: Budget) => {
    setEditingBudget(budget);
    setBudgetDialogOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;

    try {
      await deleteBudget(deletingId);
      toast.success('Budget deleted successfully');
    } catch (error) {
      toast.error('Failed to delete budget');
      console.error(error);
    } finally {
      setDeleteConfirmOpen(false);
      setDeletingId(null);
    }
  };

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.name === 'spent' ? '#ef4444' : '#3b82f6' }}>
              {entry.name === 'spent' ? 'Spent' : 'Budget'}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return <LoadingState message="Loading budgets..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Budgets</h1>
          <p className="text-muted-foreground">
            Set and track spending limits by category
          </p>
        </div>
        <Button onClick={handleAddBudget}>
          <Plus className="h-4 w-4 mr-2" />
          Add Budget
        </Button>
      </div>

      {budgetStatuses.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              icon={<PiggyBank className="h-8 w-8 text-muted-foreground" />}
              title="No budgets yet"
              description="Create budgets to track your spending limits by category."
              action={
                <Button onClick={handleAddBudget}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Budget
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Budget
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalBudget)}</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Spent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalSpent)}</div>
                <p className="text-xs text-muted-foreground">
                  {formatPercentage((totalSpent / totalBudget) * 100)} of budget
                </p>
              </CardContent>
            </Card>
            <Card className={cn(overBudgetCount > 0 && 'border-red-200 dark:border-red-900')}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Over Budget
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={cn('text-2xl font-bold', overBudgetCount > 0 && 'text-red-600')}>
                  {overBudgetCount}
                </div>
                <p className="text-xs text-muted-foreground">Categories</p>
              </CardContent>
            </Card>
            <Card className={cn(nearLimitCount > 0 && 'border-yellow-200 dark:border-yellow-900')}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Near Limit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={cn('text-2xl font-bold', nearLimitCount > 0 && 'text-yellow-600')}>
                  {nearLimitCount}
                </div>
                <p className="text-xs text-muted-foreground">Categories</p>
              </CardContent>
            </Card>
          </div>

          {/* Budget vs Actual Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Budget vs Actual</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} layout="vertical" margin={{ left: 80, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" tickFormatter={(value) => formatCurrency(value)} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={75} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar dataKey="budget" name="Budget" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="spent" name="Spent" radius={[0, 4, 4, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={
                          budgetStatuses[index]?.isOverBudget
                            ? '#ef4444'
                            : budgetStatuses[index]?.isNearLimit
                            ? '#eab308'
                            : '#22c55e'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Budget Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {budgetStatuses.map((status) => (
              <BudgetCard
                key={status.budget.id}
                status={status}
                onEdit={() => handleEditBudget(status.budget)}
                onDelete={() => handleDeleteClick(status.budget.id)}
              />
            ))}
          </div>
        </>
      )}

      {/* Dialogs */}
      <BudgetDialog
        open={budgetDialogOpen}
        onOpenChange={setBudgetDialogOpen}
        budget={editingBudget}
      />

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Budget</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this budget? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function BudgetCard({
  status,
  onEdit,
  onDelete,
}: {
  status: BudgetStatus;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const getStatusIcon = () => {
    if (status.isOverBudget) {
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    }
    if (status.isNearLimit) {
      return <TrendingUp className="h-4 w-4 text-yellow-500" />;
    }
    return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  };

  const getStatusBadge = () => {
    if (status.isOverBudget) {
      return (
        <Badge variant="destructive" className="text-xs">
          Over Budget
        </Badge>
      );
    }
    if (status.isNearLimit) {
      return (
        <Badge className="text-xs bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
          Near Limit
        </Badge>
      );
    }
    return (
      <Badge className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
        On Track
      </Badge>
    );
  };

  return (
    <Card className={cn(
      status.isOverBudget && 'border-red-200 dark:border-red-900',
      status.isNearLimit && !status.isOverBudget && 'border-yellow-200 dark:border-yellow-900'
    )}>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div className="flex items-center gap-2">
          <div
            className="h-4 w-4 rounded-full"
            style={{ backgroundColor: status.category.color }}
          />
          <CardTitle className="text-sm font-medium">
            {status.category.name}
          </CardTitle>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-red-600">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            {getStatusBadge()}
          </div>
          <Badge variant="outline" className="text-xs">
            {status.budget.period}
          </Badge>
        </div>

        <div>
          <div className="flex items-baseline justify-between mb-1">
            <span className="text-2xl font-bold">
              {formatCurrency(status.spent)}
            </span>
            <span className="text-sm text-muted-foreground">
              of {formatCurrency(status.budget.amount)}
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
          <p className="text-xs text-muted-foreground mt-1">
            {status.isOverBudget
              ? `${formatCurrency(status.spent - status.budget.amount)} over budget`
              : `${formatCurrency(status.remaining)} remaining`}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
