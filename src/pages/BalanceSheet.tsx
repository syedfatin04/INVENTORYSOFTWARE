import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileSpreadsheet, Download, Calendar, TrendingUp, TrendingDown, Scale } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getBalanceSheetData, formatCurrency, getCompanySettings, initializeSampleData } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

export default function BalanceSheet() {
  const [asOfDate, setAsOfDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    initializeSampleData();
  }, []);

  const data = useMemo(() => getBalanceSheetData(), []);
  const company = useMemo(() => getCompanySettings(), []);

  const totalCurrentAssets = Object.values(data.assets.current).reduce((a, b) => a + b, 0);
  const totalFixedAssets = data.assets.fixed.propertyPlantEquipment - data.assets.fixed.accumulatedDepreciation;
  const totalCurrentLiabilities = Object.values(data.liabilities.current).reduce((a, b) => a + b, 0);
  const totalLongTermLiabilities = data.liabilities.longTerm.longTermLoans;

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Scale className="w-5 h-5 text-info" />
              </div>
              Balance Sheet
            </h1>
            <p className="text-muted-foreground mt-1">Statement of Financial Position</p>
          </motion.div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <Input type="date" value={asOfDate} onChange={(e) => setAsOfDate(e.target.value)} className="w-40" />
            </div>
            <Button variant="outline"><Download className="w-4 h-4 mr-2" />Export PDF</Button>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border p-6">
          <div className="text-center mb-6 pb-6 border-b">
            <h2 className="text-xl font-bold">{company.name}</h2>
            <p className="text-muted-foreground">Balance Sheet</p>
            <p className="text-sm text-muted-foreground">As of {new Date(asOfDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-success" />
                <h3 className="text-lg font-bold">ASSETS</h3>
              </div>

              <div className="space-y-4">
                <div className="bg-muted/30 rounded-lg p-4">
                  <h4 className="font-semibold mb-3">Current Assets</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span>Cash</span><span>{formatCurrency(data.assets.current.cash)}</span></div>
                    <div className="flex justify-between"><span>Bank</span><span>{formatCurrency(data.assets.current.bank)}</span></div>
                    <div className="flex justify-between"><span>Accounts Receivable</span><span>{formatCurrency(data.assets.current.accountsReceivable)}</span></div>
                    <div className="flex justify-between"><span>Inventory</span><span>{formatCurrency(data.assets.current.inventory)}</span></div>
                    <div className="flex justify-between"><span>Prepaid Expenses</span><span>{formatCurrency(data.assets.current.prepaidExpenses)}</span></div>
                    <div className="flex justify-between font-semibold pt-2 border-t"><span>Total Current Assets</span><span>{formatCurrency(totalCurrentAssets)}</span></div>
                  </div>
                </div>

                <div className="bg-muted/30 rounded-lg p-4">
                  <h4 className="font-semibold mb-3">Fixed Assets</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span>Property, Plant & Equipment</span><span>{formatCurrency(data.assets.fixed.propertyPlantEquipment)}</span></div>
                    <div className="flex justify-between"><span>Less: Accumulated Depreciation</span><span>({formatCurrency(data.assets.fixed.accumulatedDepreciation)})</span></div>
                    <div className="flex justify-between font-semibold pt-2 border-t"><span>Total Fixed Assets</span><span>{formatCurrency(totalFixedAssets)}</span></div>
                  </div>
                </div>

                <div className="bg-success/10 rounded-lg p-4 border border-success/20">
                  <div className="flex justify-between text-lg font-bold text-success">
                    <span>TOTAL ASSETS</span>
                    <span>{formatCurrency(data.totalAssets)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-4">
                <TrendingDown className="w-5 h-5 text-destructive" />
                <h3 className="text-lg font-bold">LIABILITIES & EQUITY</h3>
              </div>

              <div className="space-y-4">
                <div className="bg-muted/30 rounded-lg p-4">
                  <h4 className="font-semibold mb-3">Current Liabilities</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span>Accounts Payable</span><span>{formatCurrency(data.liabilities.current.accountsPayable)}</span></div>
                    <div className="flex justify-between"><span>Accrued Expenses</span><span>{formatCurrency(data.liabilities.current.accruedExpenses)}</span></div>
                    <div className="flex justify-between"><span>Short-term Loans</span><span>{formatCurrency(data.liabilities.current.shortTermLoans)}</span></div>
                    <div className="flex justify-between"><span>Tax Payable</span><span>{formatCurrency(data.liabilities.current.taxPayable)}</span></div>
                    <div className="flex justify-between font-semibold pt-2 border-t"><span>Total Current Liabilities</span><span>{formatCurrency(totalCurrentLiabilities)}</span></div>
                  </div>
                </div>

                <div className="bg-muted/30 rounded-lg p-4">
                  <h4 className="font-semibold mb-3">Long-term Liabilities</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span>Long-term Loans</span><span>{formatCurrency(data.liabilities.longTerm.longTermLoans)}</span></div>
                    <div className="flex justify-between font-semibold pt-2 border-t"><span>Total Long-term Liabilities</span><span>{formatCurrency(totalLongTermLiabilities)}</span></div>
                  </div>
                </div>

                <div className="bg-destructive/10 rounded-lg p-4 border border-destructive/20">
                  <div className="flex justify-between font-bold text-destructive">
                    <span>TOTAL LIABILITIES</span>
                    <span>{formatCurrency(data.totalLiabilities)}</span>
                  </div>
                </div>

                <div className="bg-muted/30 rounded-lg p-4">
                  <h4 className="font-semibold mb-3">Equity</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span>Owner's Equity / Retained Earnings</span><span>{formatCurrency(data.equity)}</span></div>
                    <div className="flex justify-between font-semibold pt-2 border-t"><span>Total Equity</span><span>{formatCurrency(data.equity)}</span></div>
                  </div>
                </div>

                <div className="bg-primary/10 rounded-lg p-4 border border-primary/20">
                  <div className="flex justify-between text-lg font-bold text-primary">
                    <span>TOTAL LIABILITIES & EQUITY</span>
                    <span>{formatCurrency(data.totalLiabilities + data.equity)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={cn("mt-6 p-4 rounded-lg text-center", Math.abs(data.totalAssets - (data.totalLiabilities + data.equity)) < 0.01 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
            {Math.abs(data.totalAssets - (data.totalLiabilities + data.equity)) < 0.01 ? 'Balance Sheet is balanced' : `Out of balance by ${formatCurrency(Math.abs(data.totalAssets - (data.totalLiabilities + data.equity)))}`}
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
