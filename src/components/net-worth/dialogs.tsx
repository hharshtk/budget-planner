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
import { Asset, Liability, AssetType, LiabilityType } from '@/lib/types';
import { ASSET_TYPE_COLORS, LIABILITY_TYPE_COLORS } from '@/lib/constants';
import { toast } from 'sonner';

interface AssetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  asset?: Asset | null;
}

export function AssetDialog({ open, onOpenChange, asset }: AssetDialogProps) {
  const { addAsset, updateAsset } = useApp();
  const isEditing = !!asset;

  const [name, setName] = useState(asset?.name || '');
  const [type, setType] = useState<AssetType>(asset?.type || 'cash');
  const [value, setValue] = useState(asset?.value?.toString() || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setName('');
    setType('cash');
    setValue('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    if (!value || parseFloat(value) < 0) {
      toast.error('Please enter a valid value');
      return;
    }

    setIsSubmitting(true);

    try {
      const assetData = {
        name: name.trim(),
        type,
        value: parseFloat(value),
        color: ASSET_TYPE_COLORS[type],
      };

      if (isEditing && asset) {
        await updateAsset(asset.id, assetData);
        toast.success('Asset updated successfully');
      } else {
        await addAsset(assetData);
        toast.success('Asset added successfully');
      }

      resetForm();
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to save asset');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const assetTypes: { value: AssetType; label: string }[] = [
    { value: 'cash', label: 'Cash & Savings' },
    { value: 'investment', label: 'Investments' },
    { value: 'property', label: 'Real Estate' },
    { value: 'vehicle', label: 'Vehicles' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Asset' : 'Add Asset'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the details of this asset.'
              : 'Add a new asset to track your net worth.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g., Savings Account, 401k, House"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="type">Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as AssetType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {assetTypes.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: ASSET_TYPE_COLORS[t.value] }}
                        />
                        {t.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="value">Current Value</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  $
                </span>
                <Input
                  id="value"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="pl-7"
                  required
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface LiabilityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  liability?: Liability | null;
}

export function LiabilityDialog({ open, onOpenChange, liability }: LiabilityDialogProps) {
  const { addLiability, updateLiability } = useApp();
  const isEditing = !!liability;

  const [name, setName] = useState(liability?.name || '');
  const [type, setType] = useState<LiabilityType>(liability?.type || 'loan');
  const [value, setValue] = useState(liability?.value?.toString() || '');
  const [interestRate, setInterestRate] = useState(liability?.interestRate?.toString() || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setName('');
    setType('loan');
    setValue('');
    setInterestRate('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    if (!value || parseFloat(value) < 0) {
      toast.error('Please enter a valid value');
      return;
    }

    setIsSubmitting(true);

    try {
      const liabilityData = {
        name: name.trim(),
        type,
        value: parseFloat(value),
        interestRate: interestRate ? parseFloat(interestRate) : undefined,
        color: LIABILITY_TYPE_COLORS[type],
      };

      if (isEditing && liability) {
        await updateLiability(liability.id, liabilityData);
        toast.success('Liability updated successfully');
      } else {
        await addLiability(liabilityData);
        toast.success('Liability added successfully');
      }

      resetForm();
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to save liability');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const liabilityTypes: { value: LiabilityType; label: string }[] = [
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'loan', label: 'Personal Loan' },
    { value: 'mortgage', label: 'Mortgage' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Liability' : 'Add Liability'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the details of this liability.'
              : 'Add a new liability to track your net worth.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g., Credit Card, Car Loan, Mortgage"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="type">Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as LiabilityType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {liabilityTypes.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: LIABILITY_TYPE_COLORS[t.value] }}
                        />
                        {t.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="value">Current Balance</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  $
                </span>
                <Input
                  id="value"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="pl-7"
                  required
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="interestRate">Interest Rate (Optional)</Label>
              <div className="relative">
                <Input
                  id="interestRate"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  placeholder="0.00"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  className="pr-8"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  %
                </span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
