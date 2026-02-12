import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, Lock, Unlock, Check, AlertTriangle, FileText, CheckCircle, XCircle } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getInvoices, getTransactions, formatCurrency, formatDate, generateId, initializeSampleData } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface FinancialPeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'open' | 'closing' | 'closed' | 'locked';
  closedDate?: string;
  closedBy?: string;
  notes?: string;
  summary?: {
    revenue: number;
    expenses: number;
    profit: number;
    receivables: number;
    payables: number;
  };
}

const STORAGE_KEY = 'erp_financial_periods';

function getFinancialPeriods(): FinancialPeriod[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    const currentYear = new Date().getFullYear();
    const defaults: FinancialPeriod[] = [
      { id: '1', name: `FY ${currentYear-1}-${currentYear}`, startDate: `${currentYear-1}-04-01`, endDate: `${currentYear}-03-31`, status: 'closed', closedDate: `${currentYear}-04-15`, summary: { revenue: 5000000, expenses: 3500000, profit: 1500000, receivables: 250000, payables: 180000 } },
      { id: '2', name: `FY ${currentYear}-${currentYear+1}`, startDate: `${currentYear}-04-01`, endDate: `${currentYear+1}-03-31`, status: 'open' },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(data);
}

function saveFinancialPeriod(period: FinancialPeriod): void {
  const periods = getFinancialPeriods();
  const index = periods.findIndex(p => p.id === period.id);
  if (index >= 0) periods[index] = period;
  else periods.push(period);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(periods));
}

export default function FinancialPeriodClosing() {
  const [periods, setPeriods] = useState<FinancialPeriod[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<FinancialPeriod | null>(null);
  const [form, setForm] = useState({ name: '', startDate: '', endDate: '' });
  const [closeNotes, setCloseNotes] = useState('');

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => setPeriods(getFinancialPeriods());

  const calculatePeriodSummary = (period: FinancialPeriod) => {
    const invoices = getInvoices();
    const transactions = getTransactions();
    
    const periodStart = new Date(period.startDate);
    const periodEnd = new Date(period.endDate);
    
    const periodInvoices = invoices.filter(i => {
      const iDate = new Date(i.date);
      return iDate >= periodStart && iDate <= periodEnd;
    });
    
    const periodTransactions = transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate >= periodStart && tDate <= periodEnd;
    });
    
    const revenue = periodInvoices.filter(i => i.type === 'sales').reduce((sum, i) => sum + i.total, 0);
    const expenses = periodTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const receivables = periodInvoices.filter(i => i.type === 'sales' && i.status !== 'paid').reduce((sum, i) => sum + (i.total - (i.paidAmount || 0)), 0);
    const payables = periodInvoices.filter(i => i.type === 'purchase' && i.status !== 'paid').reduce((sum, i) => sum + (i.total - (i.paidAmount || 0)), 0);
    
    return { revenue, expenses, profit: revenue - expenses, receivables, payables };
  };

  const handleCreatePeriod = () => {
    if (!form.name || !form.startDate || !form.endDate) {
      toast({ title: 'Error', description: 'Please fill all fields.', variant: 'destructive' });
      return;
    }
    const period: FinancialPeriod = {
      id: generateId(),
      name: form.name,
      startDate: form.startDate,
      endDate: form.endDate,
      status: 'open',
    };
    saveFinancialPeriod(period);
    loadData();
    setIsModalOpen(false);
    setForm({ name: '', startDate: '', endDate: '' });
    toast({ title: 'Financial Period Created' });
  };

  const handleStartClosing = (period: FinancialPeriod) => {
    setSelectedPeriod(period);
    setCloseNotes('');
    setIsCloseModalOpen(true);
  };

  const handleClosePeriod = () => {
    if (!selectedPeriod) return;
    const summary = calculatePeriodSummary(selectedPeriod);
    saveFinancialPeriod({
      ...selectedPeriod,
      status: 'closed',
      closedDate: new Date().toISOString(),
      closedBy: 'Admin',
      notes: closeNotes,
      summary,
    });
    loadData();
    setIsCloseModalOpen(false);
    toast({ title: 'Period Closed', description: `${selectedPeriod.name} has been closed.` });
  };

  const handleLockPeriod = (period: FinancialPeriod) => {
    saveFinancialPeriod({ ...period, status: 'locked' });
    loadData();
    toast({ title: 'Period Locked', description: 'No further changes can be made.' });
  };

  const handleReopenPeriod = (period: FinancialPeriod) => {
    saveFinancialPeriod({ ...period, status: 'open', closedDate: undefined, closedBy: undefined });
    loadData();
    toast({ title: 'Period Reopened' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-success/10 text-success border-success/20';
      case 'closing': return 'bg-warning/10 text-warning border-warning/20';
      case 'closed': return 'bg-info/10 text-info border-info/20';
      case 'locked': return 'bg-muted text-muted-foreground border-muted';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <Unlock className="w-5 h-5 text-success" />;
      case 'closing': return <AlertTriangle className="w-5 h-5 text-warning" />;
      case 'closed': return <CheckCircle className="w-5 h-5 text-info" />;
      case 'locked': return <Lock className="w-5 h-5 text-muted-foreground" />;
      default: return null;
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-info" />
              </div>
              Financial Period Closing
            </h1>
            <p className="text-muted-foreground mt-1">Manage accounting periods and year-end closing</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />New Period</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Periods</p>
            <p className="text-2xl font-bold text-foreground">{periods.length}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Open</p>
            <p className="text-2xl font-bold text-success">{periods.filter(p => p.status === 'open').length}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Closed</p>
            <p className="text-2xl font-bold text-info">{periods.filter(p => p.status === 'closed').length}</p>
          </div>
          <div className="bg-muted rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Locked</p>
            <p className="text-2xl font-bold text-muted-foreground">{periods.filter(p => p.status === 'locked').length}</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <AnimatePresence>
            {periods.map((period, index) => {
              const summary = period.summary || calculatePeriodSummary(period);
              return (
                <motion.div key={period.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className={cn("bg-card rounded-xl border p-6", getStatusColor(period.status))}>
                  <div className="flex flex-col lg:flex-row lg:items-start gap-6 justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-background flex items-center justify-center">
                        {getStatusIcon(period.status)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold">{period.name}</h3>
                          <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium capitalize", period.status === 'open' ? "bg-success/20 text-success" : period.status === 'closed' ? "bg-info/20 text-info" : "bg-muted")}>{period.status}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{formatDate(period.startDate)} to {formatDate(period.endDate)}</p>
                        {period.closedDate && <p className="text-xs text-muted-foreground mt-1">Closed on {formatDate(period.closedDate)} by {period.closedBy}</p>}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 flex-1">
                      <div className="text-center p-3 bg-background rounded-lg">
                        <p className="text-xs text-muted-foreground">Revenue</p>
                        <p className="font-bold text-success">{formatCurrency(summary.revenue)}</p>
                      </div>
                      <div className="text-center p-3 bg-background rounded-lg">
                        <p className="text-xs text-muted-foreground">Expenses</p>
                        <p className="font-bold text-destructive">{formatCurrency(summary.expenses)}</p>
                      </div>
                      <div className="text-center p-3 bg-background rounded-lg">
                        <p className="text-xs text-muted-foreground">Profit</p>
                        <p className={cn("font-bold", summary.profit >= 0 ? "text-success" : "text-destructive")}>{formatCurrency(summary.profit)}</p>
                      </div>
                      <div className="text-center p-3 bg-background rounded-lg">
                        <p className="text-xs text-muted-foreground">Receivables</p>
                        <p className="font-bold text-primary">{formatCurrency(summary.receivables)}</p>
                      </div>
                      <div className="text-center p-3 bg-background rounded-lg">
                        <p className="text-xs text-muted-foreground">Payables</p>
                        <p className="font-bold text-orange-500">{formatCurrency(summary.payables)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {period.status === 'open' && (
                        <Button onClick={() => handleStartClosing(period)}><Lock className="w-4 h-4 mr-2" />Close Period</Button>
                      )}
                      {period.status === 'closed' && (
                        <>
                          <Button variant="outline" onClick={() => handleReopenPeriod(period)}><Unlock className="w-4 h-4 mr-2" />Reopen</Button>
                          <Button onClick={() => handleLockPeriod(period)}><Lock className="w-4 h-4 mr-2" />Lock</Button>
                        </>
                      )}
                      {period.status === 'locked' && (
                        <span className="text-sm text-muted-foreground flex items-center gap-1"><Lock className="w-4 h-4" />Permanently Locked</span>
                      )}
                    </div>
                  </div>
                  {period.notes && (
                    <div className="mt-4 p-3 bg-background rounded-lg">
                      <p className="text-xs text-muted-foreground">Closing Notes:</p>
                      <p className="text-sm">{period.notes}</p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Financial Period</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2"><Label>Period Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., FY 2024-2025" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Start Date</Label><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
                <div className="space-y-2"><Label>End Date</Label><Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleCreatePeriod}>Create Period</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isCloseModalOpen} onOpenChange={setIsCloseModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Close Financial Period</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              {selectedPeriod && (
                <>
                  <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
                      <div>
                        <p className="font-medium text-warning">Closing {selectedPeriod.name}</p>
                        <p className="text-sm text-muted-foreground">This will finalize all transactions for this period. Make sure all entries are complete.</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Closing Notes (Optional)</Label>
                    <Textarea value={closeNotes} onChange={(e) => setCloseNotes(e.target.value)} placeholder="Any notes about this period closing..." rows={3} />
                  </div>
                  <div className="space-y-2">
                    <Label>Checklist</Label>
                    <div className="space-y-2">
                      {['All invoices recorded', 'Bank reconciliation complete', 'Inventory count verified', 'Depreciation entries posted', 'Accruals and provisions recorded'].map((item, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <Check className="w-4 h-4 text-success" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCloseModalOpen(false)}>Cancel</Button>
              <Button onClick={handleClosePeriod} className="bg-warning hover:bg-warning/90 text-warning-foreground">Close Period</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
