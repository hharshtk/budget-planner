'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Budget } from '@/lib/types';
import { toast } from 'sonner';
import { Slider } from '@/components/ui/slider';

interface BudgetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget?: Budget | null;
}

export function BudgetDialog({ open, onOpenChange, budget }: BudgetDialogProps) {
  const { categories, budgets, addBudget, updateBudget } = useApp();
  const isEditing = !!budget;

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const usedCategoryIds = budgets.map((b) => b.categoryId);
  const availableCategories = isEditing 
    ? expenseCategories 
    : expenseCategories.filter((c) => !usedCategoryIds.includes(c.id));

  const [categoryId, setCategoryId] = useState(budget?.categoryId || '');
  const [amount, setAmount] = useState(budget?.amount?.toString() || '');
  const [period, setPeriod] = useState<'monthly' | 'yearly'>(budget?.period || 'monthly');
  const [alertThreshold, setAlertThreshold] = useState(budget?.alertThreshold || 80);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setCategoryId('');
    setAmount('');
    setPeriod('monthly');
    setAlertThreshold(80);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!categoryId) {
      toast.error('Please select a category');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setIsSubmitting(true);

    try {
      const budgetData = {
        categoryId,
        amount: parseFloat(amount),
        period,
        alertThreshold,
      };

      if (isEditing && budget) {
        await updateBudget(budget.id, budgetData);
        toast.success('Budget updated successfully');
      } else {
        await addBudget(budgetData);
        toast.success('Budget created successfully');
      }

      resetForm();
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to save budget');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Budget' : 'Create Budget'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update your spending limit for this category.'
              : 'Set a spending limit for a category.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {/* Category */}
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={categoryId}
                onValueChange={setCategoryId}
                disabled={isEditing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {availableCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        {category.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {availableCategories.length === 0 && !isEditing && (
                <p className="text-xs text-muted-foreground">
                  All expense categories have budgets. Edit existing ones or create new categories.
                </p>
              )}
            </div>

            {/* Amount */}
            <div className="grid gap-2">
              <Label htmlFor="amount">Budget Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  $
                </span>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-7"
                  required
                />
              </div>
            </div>

            {/* Period */}
            <div className="grid gap-2">
              <Label>Period</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={period === 'monthly' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setPeriod('monthly')}
                >
                  Monthly
                </Button>
                <Button
                  type="button"
                  variant={period === 'yearly' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setPeriod('yearly')}
                >
                  Yearly
                </Button>
              </div>
            </div>

            {/* Alert Threshold */}
            <div className="grid gap-2">
              <Label>Alert Threshold: {alertThreshold}%</Label>
              <Slider
                value={[alertThreshold]}
                onValueChange={(value) => setAlertThreshold(value[0])}
                min={50}
                max={100}
                step={5}
                className="py-2"
              />
              <p className="text-xs text-muted-foreground">
                You&apos;ll be alerted when spending reaches {alertThreshold}% of your budget.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
