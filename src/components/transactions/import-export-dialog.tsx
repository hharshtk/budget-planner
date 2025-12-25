'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useApp } from '@/lib/context';
import { parseCSVTransactions, exportTransactionsToCSV, downloadFile } from '@/lib/helpers';
import { toast } from 'sonner';
import { Upload, Download, FileSpreadsheet } from 'lucide-react';
import { TransactionType } from '@/lib/types';

interface ImportExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'import' | 'export';
}

interface PreviewTransaction {
  date: string;
  type: TransactionType;
  categoryId: string;
  description: string;
  amount: number;
}

export function ImportExportDialog({
  open,
  onOpenChange,
  mode,
}: ImportExportDialogProps) {
  const { transactions, categories, bulkAddTransactions } = useApp();
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewData, setPreviewData] = useState<PreviewTransaction[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      const parsed = parseCSVTransactions(content, categories);
      setPreviewData(parsed);
      
      if (parsed.length === 0) {
        toast.error('No valid transactions found in the file');
      } else {
        toast.info(`Found ${parsed.length} transactions to import`);
      }
    } catch (error) {
      toast.error('Failed to parse CSV file');
      console.error(error);
    }
  };

  const handleImport = async () => {
    if (previewData.length === 0) {
      toast.error('No transactions to import');
      return;
    }

    setIsProcessing(true);
    try {
      await bulkAddTransactions(previewData);
      toast.success(`Successfully imported ${previewData.length} transactions`);
      setPreviewData([]);
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to import transactions');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExport = () => {
    if (transactions.length === 0) {
      toast.error('No transactions to export');
      return;
    }

    setIsProcessing(true);
    try {
      const csv = exportTransactionsToCSV(transactions, categories);
      const filename = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
      downloadFile(csv, filename, 'text/csv');
      toast.success(`Exported ${transactions.length} transactions`);
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to export transactions');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {mode === 'import' ? (
              <>
                <Upload className="h-5 w-5" />
                Import Transactions
              </>
            ) : (
              <>
                <Download className="h-5 w-5" />
                Export Transactions
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {mode === 'import'
              ? 'Upload a CSV file with your transactions. The file should have columns: Date, Type, Category, Description, Amount.'
              : `Export ${transactions.length} transactions to a CSV file.`}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {mode === 'import' ? (
            <div className="space-y-4">
              <div
                className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <FileSpreadsheet className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  Click to select a CSV file
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {previewData.length > 0 && (
                <div className="bg-muted rounded-lg p-4">
                  <p className="text-sm font-medium mb-2">
                    Preview ({previewData.length} transactions)
                  </p>
                  <div className="max-h-40 overflow-auto text-xs space-y-1">
                    {previewData.slice(0, 5).map((t, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{t.description || 'No description'}</span>
                        <span className={t.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                          ${t.amount.toFixed(2)}
                        </span>
                      </div>
                    ))}
                    {previewData.length > 5 && (
                      <p className="text-muted-foreground">
                        ...and {previewData.length - 5} more
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-muted rounded-lg p-4">
              <p className="text-sm">
                Your transactions will be exported as a CSV file with the following columns:
              </p>
              <ul className="text-sm text-muted-foreground mt-2 list-disc list-inside">
                <li>Date</li>
                <li>Type (income/expense)</li>
                <li>Category</li>
                <li>Description</li>
                <li>Amount</li>
              </ul>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {mode === 'import' ? (
            <Button
              onClick={handleImport}
              disabled={previewData.length === 0 || isProcessing}
            >
              {isProcessing ? 'Importing...' : `Import ${previewData.length} Transactions`}
            </Button>
          ) : (
            <Button onClick={handleExport} disabled={isProcessing}>
              {isProcessing ? 'Exporting...' : 'Export CSV'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
