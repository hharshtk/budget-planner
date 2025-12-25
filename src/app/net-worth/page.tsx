'use client';

import { useState } from 'react';
import { useApp } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { AssetDialog, LiabilityDialog } from '@/components/net-worth/dialogs';
import { LoadingState, EmptyState } from '@/components/ui/states';
import { Asset, Liability } from '@/lib/types';
import { formatCurrency } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import {
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Wallet,
  TrendingUp,
  TrendingDown,
  Building,
  Car,
  Banknote,
  CreditCard,
  Home,
  HelpCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { ASSET_TYPE_COLORS, LIABILITY_TYPE_COLORS } from '@/lib/constants';
import { format, parseISO } from 'date-fns';

export default function NetWorthPage() {
  const {
    isLoading,
    assets,
    liabilities,
    netWorthHistory,
    getNetWorth,
    deleteAsset,
    deleteLiability,
    recordNetWorthSnapshot,
  } = useApp();

  const [assetDialogOpen, setAssetDialogOpen] = useState(false);
  const [liabilityDialogOpen, setLiabilityDialogOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [editingLiability, setEditingLiability] = useState<Liability | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{ type: 'asset' | 'liability'; id: string } | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const { totalAssets, totalLiabilities, netWorth } = getNetWorth();

  // Prepare chart data
  const assetAllocation = Object.entries(
    assets.reduce((acc, asset) => {
      acc[asset.type] = (acc[asset.type] || 0) + asset.value;
      return acc;
    }, {} as Record<string, number>)
  ).map(([type, value]) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' '),
    value,
    color: ASSET_TYPE_COLORS[type] || '#gray',
  }));

  const liabilityAllocation = Object.entries(
    liabilities.reduce((acc, liability) => {
      acc[liability.type] = (acc[liability.type] || 0) + liability.value;
      return acc;
    }, {} as Record<string, number>)
  ).map(([type, value]) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' '),
    value,
    color: LIABILITY_TYPE_COLORS[type] || '#gray',
  }));

  const netWorthTrendData = netWorthHistory
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((snapshot) => ({
      date: format(parseISO(snapshot.date), 'MMM dd'),
      netWorth: snapshot.netWorth,
      assets: snapshot.totalAssets,
      liabilities: snapshot.totalLiabilities,
    }));

  const handleAddAsset = () => {
    setEditingAsset(null);
    setAssetDialogOpen(true);
  };

  const handleEditAsset = (asset: Asset) => {
    setEditingAsset(asset);
    setAssetDialogOpen(true);
  };

  const handleAddLiability = () => {
    setEditingLiability(null);
    setLiabilityDialogOpen(true);
  };

  const handleEditLiability = (liability: Liability) => {
    setEditingLiability(liability);
    setLiabilityDialogOpen(true);
  };

  const handleDeleteClick = (type: 'asset' | 'liability', id: string) => {
    setDeletingItem({ type, id });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;

    try {
      if (deletingItem.type === 'asset') {
        await deleteAsset(deletingItem.id);
        toast.success('Asset deleted successfully');
      } else {
        await deleteLiability(deletingItem.id);
        toast.success('Liability deleted successfully');
      }
    } catch (error) {
      toast.error('Failed to delete');
      console.error(error);
    } finally {
      setDeleteConfirmOpen(false);
      setDeletingItem(null);
    }
  };

  const handleRecordSnapshot = async () => {
    setIsRecording(true);
    try {
      await recordNetWorthSnapshot();
      toast.success('Net worth snapshot recorded');
    } catch (error) {
      toast.error('Failed to record snapshot');
      console.error(error);
    } finally {
      setIsRecording(false);
    }
  };

  const getAssetIcon = (type: string) => {
    switch (type) {
      case 'cash':
        return <Banknote className="h-4 w-4" />;
      case 'investment':
        return <TrendingUp className="h-4 w-4" />;
      case 'property':
        return <Building className="h-4 w-4" />;
      case 'vehicle':
        return <Car className="h-4 w-4" />;
      default:
        return <Wallet className="h-4 w-4" />;
    }
  };

  const getLiabilityIcon = (type: string) => {
    switch (type) {
      case 'credit_card':
        return <CreditCard className="h-4 w-4" />;
      case 'mortgage':
        return <Home className="h-4 w-4" />;
      case 'loan':
        return <Banknote className="h-4 w-4" />;
      default:
        return <HelpCircle className="h-4 w-4" />;
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: any[] }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as { name: string; value: number };
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{data.name}</p>
          <p className="text-sm text-muted-foreground">{formatCurrency(data.value)}</p>
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return <LoadingState message="Loading net worth data..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Net Worth</h1>
          <p className="text-muted-foreground">Track your assets and liabilities</p>
        </div>
        <Button onClick={handleRecordSnapshot} disabled={isRecording} variant="outline">
          {isRecording ? 'Recording...' : 'Record Snapshot'}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              Total Assets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(totalAssets)}
            </div>
            <p className="text-xs text-muted-foreground">{assets.length} assets</p>
          </CardContent>
        </Card>

        <Card className="border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-600" />
              Total Liabilities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(totalLiabilities)}
            </div>
            <p className="text-xs text-muted-foreground">{liabilities.length} liabilities</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Wallet className="h-4 w-4 text-blue-600" />
              Net Worth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn(
              'text-2xl font-bold',
              netWorth >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-red-600 dark:text-red-400'
            )}>
              {formatCurrency(netWorth)}
            </div>
            <p className="text-xs text-muted-foreground">Assets - Liabilities</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Asset Allocation */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Asset Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            {assetAllocation.length === 0 ? (
              <EmptyState
                icon={<Wallet className="h-8 w-8 text-muted-foreground" />}
                title="No assets yet"
                description="Add assets to see your allocation."
              />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={assetAllocation}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {assetAllocation.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Net Worth Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Net Worth Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {netWorthTrendData.length < 2 ? (
              <EmptyState
                icon={<TrendingUp className="h-8 w-8 text-muted-foreground" />}
                title="Not enough data"
                description="Record snapshots over time to see your trend."
              />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={netWorthTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-background border rounded-lg p-3 shadow-lg">
                            <p className="font-medium mb-2">{label}</p>
                            {payload.map((entry, index) => (
                              <p key={index} className="text-sm" style={{ color: entry.color }}>
                                {entry.name}: {formatCurrency(entry.value as number)}
                              </p>
                            ))}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="netWorth"
                    name="Net Worth"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Assets and Liabilities Lists */}
      <Tabs defaultValue="assets" className="space-y-4">
        <TabsList>
          <TabsTrigger value="assets">Assets ({assets.length})</TabsTrigger>
          <TabsTrigger value="liabilities">Liabilities ({liabilities.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="assets" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={handleAddAsset}>
              <Plus className="h-4 w-4 mr-2" />
              Add Asset
            </Button>
          </div>

          {assets.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <EmptyState
                  icon={<Wallet className="h-8 w-8 text-muted-foreground" />}
                  title="No assets yet"
                  description="Start tracking your assets to calculate your net worth."
                  action={
                    <Button onClick={handleAddAsset}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Asset
                    </Button>
                  }
                />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {assets.map((asset) => (
                <Card key={asset.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-full"
                          style={{ backgroundColor: `${asset.color}20` }}
                        >
                          <span style={{ color: asset.color }}>{getAssetIcon(asset.type)}</span>
                        </div>
                        <div>
                          <p className="font-medium">{asset.name}</p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {asset.type.replace('_', ' ')}
                          </p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditAsset(asset)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteClick('asset', asset.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-3">
                      {formatCurrency(asset.value)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="liabilities" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={handleAddLiability}>
              <Plus className="h-4 w-4 mr-2" />
              Add Liability
            </Button>
          </div>

          {liabilities.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <EmptyState
                  icon={<CreditCard className="h-8 w-8 text-muted-foreground" />}
                  title="No liabilities"
                  description="Track your debts to get an accurate net worth calculation."
                  action={
                    <Button onClick={handleAddLiability}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Liability
                    </Button>
                  }
                />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {liabilities.map((liability) => (
                <Card key={liability.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-full"
                          style={{ backgroundColor: `${liability.color}20` }}
                        >
                          <span style={{ color: liability.color }}>
                            {getLiabilityIcon(liability.type)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{liability.name}</p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {liability.type.replace('_', ' ')}
                          </p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditLiability(liability)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteClick('liability', liability.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="mt-3">
                      <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                        {formatCurrency(liability.value)}
                      </p>
                      {liability.interestRate && (
                        <p className="text-xs text-muted-foreground">
                          {liability.interestRate}% APR
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <AssetDialog
        open={assetDialogOpen}
        onOpenChange={setAssetDialogOpen}
        asset={editingAsset}
      />

      <LiabilityDialog
        open={liabilityDialogOpen}
        onOpenChange={setLiabilityDialogOpen}
        liability={editingLiability}
      />

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deletingItem?.type === 'asset' ? 'Asset' : 'Liability'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this {deletingItem?.type}? This action
              cannot be undone.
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
