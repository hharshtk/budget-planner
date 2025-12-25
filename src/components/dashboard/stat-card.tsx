'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'income' | 'expense' | 'neutral';
}

export function StatCard({
  title,
  value,
  icon,
  description,
  trend,
  variant = 'default',
}: StatCardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'income':
        return 'border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20';
      case 'expense':
        return 'border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20';
      case 'neutral':
        return 'border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20';
      default:
        return '';
    }
  };

  const getIconStyles = () => {
    switch (variant) {
      case 'income':
        return 'text-green-600 dark:text-green-400';
      case 'expense':
        return 'text-red-600 dark:text-red-400';
      case 'neutral':
        return 'text-blue-600 dark:text-blue-400';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <Card className={cn('transition-all hover:shadow-md', getVariantStyles())}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={cn('h-5 w-5', getIconStyles())}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        {trend && (
          <div
            className={cn(
              'flex items-center text-xs mt-1',
              trend.isPositive ? 'text-green-600' : 'text-red-600'
            )}
          >
            <span>{trend.isPositive ? '↑' : '↓'}</span>
            <span className="ml-1">{Math.abs(trend.value).toFixed(1)}% from last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
