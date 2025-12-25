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
import { Category, TransactionType } from '@/lib/types';
import { CATEGORY_COLORS } from '@/lib/constants';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category | null;
}

export function CategoryDialog({ open, onOpenChange, category }: CategoryDialogProps) {
  const { addCategory, updateCategory } = useApp();
  const isEditing = !!category;

  const [name, setName] = useState(category?.name || '');
  const [type, setType] = useState<TransactionType>(category?.type || 'expense');
  const [color, setColor] = useState(category?.color || CATEGORY_COLORS[0]);
  const [icon, setIcon] = useState(category?.icon || 'Tag');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setName('');
    setType('expense');
    setColor(CATEGORY_COLORS[0]);
    setIcon('Tag');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Please enter a category name');
      return;
    }

    setIsSubmitting(true);

    try {
      const categoryData = {
        name: name.trim(),
        type,
        color,
        icon,
        isCustom: true,
      };

      if (isEditing && category) {
        await updateCategory(category.id, categoryData);
        toast.success('Category updated successfully');
      } else {
        await addCategory(categoryData);
        toast.success('Category created successfully');
      }

      resetForm();
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to save category');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const icons = [
    'Tag', 'Utensils', 'Car', 'ShoppingBag', 'Film', 'FileText',
    'Heart', 'GraduationCap', 'Sparkles', 'Home', 'Shield', 'Plane',
    'Gift', 'CreditCard', 'MoreHorizontal', 'Briefcase', 'Laptop',
    'TrendingUp', 'Building', 'PieChart', 'Percent', 'RotateCcw',
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Category' : 'Create Category'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the details of this category.'
              : 'Create a custom category for your transactions.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {/* Name */}
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g., Groceries, Gym, Coffee"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Type */}
            <div className="grid gap-2">
              <Label>Type</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={type === 'expense' ? 'default' : 'outline'}
                  className={cn(
                    'flex-1',
                    type === 'expense' && 'bg-red-600 hover:bg-red-700'
                  )}
                  onClick={() => setType('expense')}
                >
                  Expense
                </Button>
                <Button
                  type="button"
                  variant={type === 'income' ? 'default' : 'outline'}
                  className={cn(
                    'flex-1',
                    type === 'income' && 'bg-green-600 hover:bg-green-700'
                  )}
                  onClick={() => setType('income')}
                >
                  Income
                </Button>
              </div>
            </div>

            {/* Color */}
            <div className="grid gap-2">
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2">
                {CATEGORY_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={cn(
                      'h-8 w-8 rounded-full transition-all',
                      color === c
                        ? 'ring-2 ring-offset-2 ring-offset-background ring-primary scale-110'
                        : 'hover:scale-105'
                    )}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>

            {/* Icon */}
            <div className="grid gap-2">
              <Label htmlFor="icon">Icon</Label>
              <Select value={icon} onValueChange={setIcon}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {icons.map((i) => (
                    <SelectItem key={i} value={i}>
                      {i}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Preview */}
            <div className="grid gap-2">
              <Label>Preview</Label>
              <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/50">
                <div
                  className="h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                  style={{ backgroundColor: color }}
                >
                  {name.charAt(0).toUpperCase() || '?'}
                </div>
                <div>
                  <p className="font-medium">{name || 'Category Name'}</p>
                  <p className="text-xs text-muted-foreground capitalize">{type}</p>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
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
