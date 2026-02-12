import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, RefreshCw, Check, X, Building, CheckCircle } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getBankReconciliations, saveBankReconciliation, getBankAccounts, getBankBookEntries, generateId, formatCurrency, formatDate, initializeSampleData, BankReconciliation, ReconciliationItem } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function BankReconciliationPage() {
  const [reconciliations, setReconciliations] = useState<BankReconciliation[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecon, setSelectedRecon] = useState<BankReconciliation | null>(null);
  const [form, setForm] = useState({ accountId: '', statementDate: new Date().toISOString().split('T')[0], statementBalance: 0 });

  useEffect(() => {
    initializeSampleData();
    loadData();
  }, []);

  const loadData = () => setReconciliations(getBankReconciliations());
  const bankAccounts = useMemo(() => getBankAccounts().filter(a => a.type === 'bank'), []);
  const bankEntries = useMemo(() => getBankBookEntries(), []);

  const handleStartReconciliation = () => {
    const account = bankAccounts.find(a => a.id === form.accountId);
    if (!account) return;

    const unreconciledEntries = bankEntries.filter(e => e.accountId === form.accountId && !e.isCleared);
    const items: ReconciliationItem[] = unreconciledEntries.map(e => ({
      id: generateId(),
      transactionId: e.id,
      date: e.date,
      description: e.description,
      amount: e.debit - e.credit,
      type: e.debit > 0 ? 'debit' : 'credit',
      isReconciled: false,
    }));

    const recon: BankReconciliation = {
      id: generateId(),
      accountId: form.accountId,
      accountName: account.name,
      statementDate: form.statementDate,
      statementBalance: form.statementBalance,
      bookBalance: account.balance,
      reconciledBalance: 0,
      status: 'in_progress',
      items,
      adjustments: [],
      createdDate: new Date().toISOString(),
    };

    saveBankReconciliation(recon);
    loadData();
    setIsModalOpen(false);
    setSelectedRecon(recon);
    toast({ title: 'Reconciliation Started', description: `Started reconciliation for ${account.name}` });
  };

  const handleToggleItem = (itemId: string) => {
    if (!selectedRecon) return;
    const items = selectedRecon.items.map(i => i.id === itemId ? { ...i, isReconciled: !i.isReconciled } : i);
    const reconciledAmount = items.filter(i => i.isReconciled).reduce((sum, i) => sum + i.amount, 0);
    const updated = { ...selectedRecon, items, reconciledBalance: selectedRecon.bookBalance + reconciledAmount };
    saveBankReconciliation(updated);
    setSelectedRecon(updated);
    loadData();
  };

  const handleComplete = () => {
    if (!selectedRecon) return;
    const diff = Math.abs(selectedRecon.statementBalance - selectedRecon.reconciledBalance);
    if (diff > 0.01) {
      toast({ title: 'Cannot Complete', description: `Difference of ${formatCurrency(diff)} remains.`, variant: 'destructive' });
      return;
    }
    const updated = { ...selectedRecon, status: 'completed' as const, completedDate: new Date().toISOString() };
    saveBankReconciliation(updated);
    setSelectedRecon(null);
    loadData();
    toast({ title: 'Reconciliation Completed', description: 'Bank reconciliation has been completed.' });
  };

  const stats = useMemo(() => ({
    total: reconciliations.length,
    completed: reconciliations.filter(r => r.status === 'completed').length,
    inProgress: reconciliations.filter(r => r.status === 'in_progress').length,
  }), [reconciliations]);

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-info" />
              </div>
              Bank Reconciliation
            </h1>
            <p className="text-muted-foreground mt-1">Reconcile bank statements with book records</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />New Reconciliation</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-3 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Reconciliations</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="text-2xl font-bold text-success">{stats.completed}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">In Progress</p>
            <p className="text-2xl font-bold text-warning">{stats.inProgress}</p>
          </div>
        </motion.div>

        {selectedRecon ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold">{selectedRecon.accountName}</h3>
                <p className="text-sm text-muted-foreground">Statement Date: {formatDate(selectedRecon.statementDate)}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedRecon(null)}>Back</Button>
                <Button onClick={handleComplete} disabled={Math.abs(selectedRecon.statementBalance - selectedRecon.reconciledBalance) > 0.01}>
                  <CheckCircle className="w-4 h-4 mr-2" />Complete
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-muted/30 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Statement Balance</p>
                <p className="text-xl font-bold">{formatCurrency(selectedRecon.statementBalance)}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Book Balance</p>
                <p className="text-xl font-bold">{formatCurrency(selectedRecon.bookBalance)}</p>
              </div>
              <div className={cn("rounded-lg p-4", Math.abs(selectedRecon.statementBalance - selectedRecon.reconciledBalance) < 0.01 ? "bg-success/10" : "bg-warning/10")}>
                <p className="text-sm text-muted-foreground">Difference</p>
                <p className={cn("text-xl font-bold", Math.abs(selectedRecon.statementBalance - selectedRecon.reconciledBalance) < 0.01 ? "text-success" : "text-warning")}>
                  {formatCurrency(Math.abs(selectedRecon.statementBalance - selectedRecon.reconciledBalance))}
                </p>
              </div>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="w-10 p-3"></th>
                    <th className="text-left p-3">Date</th>
                    <th className="text-left p-3">Description</th>
                    <th className="text-right p-3">Amount</th>
                    <th className="text-center p-3">Reconciled</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {selectedRecon.items.map((item) => (
                    <tr key={item.id} className={cn("hover:bg-muted/30", item.isReconciled && "bg-success/5")}>
                      <td className="p-3">
                        <Checkbox checked={item.isReconciled} onCheckedChange={() => handleToggleItem(item.id)} />
                      </td>
                      <td className="p-3 text-muted-foreground">{formatDate(item.date)}</td>
                      <td className="p-3">{item.description}</td>
                      <td className={cn("p-3 text-right font-medium", item.amount >= 0 ? "text-success" : "text-destructive")}>{formatCurrency(item.amount)}</td>
                      <td className="p-3 text-center">{item.isReconciled ? <Check className="w-4 h-4 text-success mx-auto" /> : <X className="w-4 h-4 text-muted-foreground mx-auto" />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {selectedRecon.items.length === 0 && <div className="p-8 text-center text-muted-foreground">No unreconciled items.</div>}
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {reconciliations.map((recon, index) => (
              <div key={recon.id} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between hover:shadow-lg transition-shadow cursor-pointer" onClick={() => recon.status === 'in_progress' && setSelectedRecon(recon)}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center">
                    <Building className="w-5 h-5 text-info" />
                  </div>
                  <div>
                    <p className="font-semibold">{recon.accountName}</p>
                    <p className="text-sm text-muted-foreground">Statement: {formatDate(recon.statementDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={cn("px-2 py-1 rounded-full text-xs font-medium", recon.status === 'completed' ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>{recon.status}</span>
                  <span className="font-bold">{formatCurrency(recon.statementBalance)}</span>
                </div>
              </div>
            ))}
            {reconciliations.length === 0 && <div className="text-center py-8 text-muted-foreground">No reconciliations found.</div>}
          </motion.div>
        )}

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Start New Reconciliation</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Bank Account</Label>
                <Select value={form.accountId} onValueChange={(v) => setForm({ ...form, accountId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                  <SelectContent>
                    {bankAccounts.map(a => <SelectItem key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance)})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Statement Date</Label>
                <Input type="date" value={form.statementDate} onChange={(e) => setForm({ ...form, statementDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Statement Ending Balance</Label>
                <Input type="number" value={form.statementBalance} onChange={(e) => setForm({ ...form, statementBalance: Number(e.target.value) })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleStartReconciliation}>Start Reconciliation</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
