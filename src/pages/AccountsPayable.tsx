import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Truck, DollarSign, AlertTriangle, Search, FileText, CreditCard } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSuppliers, getInvoices, getPayablesAging, formatCurrency, formatDate, initializeSampleData } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

export default function AccountsPayable() {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    initializeSampleData();
  }, []);

  const suppliers = useMemo(() => getSuppliers(), []);
  const invoices = useMemo(() => getInvoices().filter(i => i.type === 'purchase'), []);
  const agingData = useMemo(() => getPayablesAging(), []);

  const suppliersWithOutstanding = useMemo(() => {
    return suppliers
      .filter(s => s.outstanding > 0)
      .map(s => {
        const supplierInvoices = invoices.filter(i => i.supplierId === s.id && i.status !== 'paid' && i.status !== 'cancelled');
        return { ...s, invoices: supplierInvoices };
      })
      .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [suppliers, invoices, searchQuery]);

  const totalPayables = agingData.total;

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
              <Truck className="w-5 h-5 text-destructive" />
            </div>
            Accounts Payable
          </h1>
          <p className="text-muted-foreground mt-1">Manage supplier outstanding balances</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="bg-gradient-to-br from-destructive/10 to-destructive/5 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Total Payables</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(totalPayables)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Current</p>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(agingData.aging.current)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">1-30 Days</p>
            <p className="text-2xl font-bold text-warning">{formatCurrency(agingData.aging.days1to30)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">31-60 Days</p>
            <p className="text-2xl font-bold text-orange-500">{formatCurrency(agingData.aging.days31to60)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">61-90 Days</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(agingData.aging.days61to90)}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Over 90 Days</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(agingData.aging.over90)}</p>
          </div>
        </motion.div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search suppliers..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-4">
          {suppliersWithOutstanding.map((supplier) => (
            <div key={supplier.id} className="bg-card rounded-xl border border-border p-5">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{supplier.name}</h3>
                  <p className="text-sm text-muted-foreground">{supplier.email} | {supplier.phone}</p>
                  {supplier.advanceBalance > 0 && (
                    <p className="text-xs text-success mt-1">Advance Balance: {formatCurrency(supplier.advanceBalance)}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Outstanding Balance</p>
                  <p className="text-2xl font-bold text-destructive">{formatCurrency(supplier.outstanding)}</p>
                </div>
              </div>
              {supplier.invoices.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-sm font-medium mb-2">Pending Invoices</p>
                  <div className="space-y-2">
                    {supplier.invoices.map((inv) => {
                      const dueDate = new Date(inv.dueDate);
                      const isOverdue = dueDate < new Date();
                      const outstanding = inv.total - (inv.paidAmount || 0);
                      return (
                        <div key={inv.id} className={cn("flex items-center justify-between p-3 rounded-lg", isOverdue ? "bg-destructive/10" : "bg-muted/30")}>
                          <div className="flex items-center gap-3">
                            <FileText className={cn("w-4 h-4", isOverdue ? "text-destructive" : "text-muted-foreground")} />
                            <div>
                              <p className="font-medium text-sm">{inv.number}</p>
                              <p className="text-xs text-muted-foreground">Due: {formatDate(inv.dueDate)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            {isOverdue && <span className="text-xs text-destructive flex items-center gap-1"><AlertTriangle className="w-3 h-3" />Overdue</span>}
                            <span className="font-bold">{formatCurrency(outstanding)}</span>
                            <Button variant="outline" size="sm"><CreditCard className="w-3 h-3 mr-1" />Pay</Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
          {suppliersWithOutstanding.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">No outstanding payables found.</div>
          )}
        </motion.div>
      </div>
    </MainLayout>
  );
}
