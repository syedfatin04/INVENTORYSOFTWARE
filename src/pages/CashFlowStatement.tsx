import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Download, Calendar, Wallet, Building, Briefcase } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getCashFlowData, formatCurrency, getCompanySettings, getAccountBalances, initializeSampleData } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

export default function CashFlowStatement() {
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    initializeSampleData();
  }, []);

  const data = useMemo(() => getCashFlowData(startDate, endDate), [startDate, endDate]);
  const company = useMemo(() => getCompanySettings(), []);
  const balances = useMemo(() => getAccountBalances(), []);

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-success" />
              </div>
              Cash Flow Statement
            </h1>
            <p className="text-muted-foreground mt-1">Track cash inflows and outflows</p>
          </motion.div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-36" />
              <span className="text-muted-foreground">to</span>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-36" />
            </div>
            <Button variant="outline"><Download className="w-4 h-4 mr-2" />Export PDF</Button>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className={cn("rounded-xl p-4 border", data.netOperating >= 0 ? "bg-success/10 border-success/20" : "bg-destructive/10 border-destructive/20")}>
            <p className="text-sm text-muted-foreground">Operating Activities</p>
            <p className={cn("text-2xl font-bold", data.netOperating >= 0 ? "text-success" : "text-destructive")}>{formatCurrency(data.netOperating)}</p>
          </div>
          <div className={cn("rounded-xl p-4 border", data.netInvesting >= 0 ? "bg-info/10 border-info/20" : "bg-warning/10 border-warning/20")}>
            <p className="text-sm text-muted-foreground">Investing Activities</p>
            <p className={cn("text-2xl font-bold", data.netInvesting >= 0 ? "text-info" : "text-warning")}>{formatCurrency(data.netInvesting)}</p>
          </div>
          <div className={cn("rounded-xl p-4 border", data.netFinancing >= 0 ? "bg-purple-500/10 border-purple-500/20" : "bg-orange-500/10 border-orange-500/20")}>
            <p className="text-sm text-muted-foreground">Financing Activities</p>
            <p className={cn("text-2xl font-bold", data.netFinancing >= 0 ? "text-purple-500" : "text-orange-500")}>{formatCurrency(data.netFinancing)}</p>
          </div>
          <div className={cn("rounded-xl p-4 border", data.netChange >= 0 ? "bg-success/10 border-success/20" : "bg-destructive/10 border-destructive/20")}>
            <p className="text-sm text-muted-foreground">Net Change in Cash</p>
            <p className={cn("text-2xl font-bold", data.netChange >= 0 ? "text-success" : "text-destructive")}>{formatCurrency(data.netChange)}</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card rounded-xl border border-border p-6">
          <div className="text-center mb-6 pb-6 border-b">
            <h2 className="text-xl font-bold">{company.name}</h2>
            <p className="text-muted-foreground">Statement of Cash Flows</p>
            <p className="text-sm text-muted-foreground">For the period {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}</p>
          </div>

          <div className="space-y-6">
            <div className="bg-muted/30 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-4">
                <Building className="w-5 h-5 text-success" />
                <h3 className="text-lg font-bold">Cash Flows from Operating Activities</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowDownLeft className="w-4 h-4 text-success" />Receipts from Customers</span>
                  <span className="text-success font-medium">{formatCurrency(data.operating.receiptsFromCustomers)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowUpRight className="w-4 h-4 text-destructive" />Payments to Suppliers</span>
                  <span className="text-destructive font-medium">({formatCurrency(data.operating.paymentsToSuppliers)})</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowDownLeft className="w-4 h-4 text-success" />Other Income</span>
                  <span className="text-success font-medium">{formatCurrency(data.operating.otherIncome)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowUpRight className="w-4 h-4 text-destructive" />Operating Expenses</span>
                  <span className="text-destructive font-medium">({formatCurrency(data.operating.operatingExpenses)})</span>
                </div>
                <div className={cn("flex justify-between font-bold pt-3 mt-3 border-t text-base", data.netOperating >= 0 ? "text-success" : "text-destructive")}>
                  <span>Net Cash from Operating Activities</span>
                  <span>{formatCurrency(data.netOperating)}</span>
                </div>
              </div>
            </div>

            <div className="bg-muted/30 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase className="w-5 h-5 text-info" />
                <h3 className="text-lg font-bold">Cash Flows from Investing Activities</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowUpRight className="w-4 h-4 text-destructive" />Purchase of Assets</span>
                  <span className="text-destructive font-medium">({formatCurrency(data.investing.purchaseOfAssets)})</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowDownLeft className="w-4 h-4 text-success" />Sale of Assets</span>
                  <span className="text-success font-medium">{formatCurrency(data.investing.saleOfAssets)}</span>
                </div>
                <div className={cn("flex justify-between font-bold pt-3 mt-3 border-t text-base", data.netInvesting >= 0 ? "text-info" : "text-warning")}>
                  <span>Net Cash from Investing Activities</span>
                  <span>{formatCurrency(data.netInvesting)}</span>
                </div>
              </div>
            </div>

            <div className="bg-muted/30 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-4">
                <Wallet className="w-5 h-5 text-purple-500" />
                <h3 className="text-lg font-bold">Cash Flows from Financing Activities</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowDownLeft className="w-4 h-4 text-success" />Loan Proceeds</span>
                  <span className="text-success font-medium">{formatCurrency(data.financing.loanProceeds)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowUpRight className="w-4 h-4 text-destructive" />Loan Repayments</span>
                  <span className="text-destructive font-medium">({formatCurrency(data.financing.loanRepayments)})</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowDownLeft className="w-4 h-4 text-success" />Capital Contributions</span>
                  <span className="text-success font-medium">{formatCurrency(data.financing.capitalContributions)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><ArrowUpRight className="w-4 h-4 text-destructive" />Owner Withdrawals</span>
                  <span className="text-destructive font-medium">({formatCurrency(data.financing.ownerWithdrawals)})</span>
                </div>
                <div className={cn("flex justify-between font-bold pt-3 mt-3 border-t text-base", data.netFinancing >= 0 ? "text-purple-500" : "text-orange-500")}>
                  <span>Net Cash from Financing Activities</span>
                  <span>{formatCurrency(data.netFinancing)}</span>
                </div>
              </div>
            </div>

            <div className={cn("rounded-lg p-5 border-2", data.netChange >= 0 ? "bg-success/10 border-success" : "bg-destructive/10 border-destructive")}>
              <div className={cn("flex justify-between text-xl font-bold", data.netChange >= 0 ? "text-success" : "text-destructive")}>
                <span>Net Increase (Decrease) in Cash</span>
                <span>{formatCurrency(data.netChange)}</span>
              </div>
            </div>

            <div className="bg-primary/10 rounded-lg p-5 border border-primary/20">
              <div className="flex justify-between text-lg font-bold text-primary">
                <span>Cash and Cash Equivalents at End of Period</span>
                <span>{formatCurrency(balances.totalBalance)}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
