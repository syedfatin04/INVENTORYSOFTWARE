import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, DollarSign, ArrowDownLeft, ArrowUpRight, Filter } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getCashBookEntries, saveCashBookEntry, getBankAccounts, generateCashVoucherNumber, generateId, formatCurrency, formatDate, initializeSampleData, CashBookEntry } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function CashBook() {
  const [entries, setEntries] = useState<CashBookEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ type: 'receipt' as 'receipt' | 'payment', partyName: '', description: '', amount: 0, reference: '', accountId: '' });

  useEffect(() => {
    initializeSampleData();
    loadData();
  }, []);

  const loadData = () => setEntries(getCashBookEntries());

  const cashAccounts = useMemo(() => getBankAccounts().filter(a => a.type === 'cash'), []);

  const filteredEntries = useMemo(() => {
    return entries
      .filter(e => typeFilter === 'all' || e.type === typeFilter)
      .filter(e => e.description.toLowerCase().includes(searchQuery.toLowerCase()) || e.partyName?.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [entries, searchQuery, typeFilter]);

  const stats = useMemo(() => {
    const totalReceipts = entries.filter(e => e.type === 'receipt').reduce((sum, e) => sum + e.amount, 0);
    const totalPayments = entries.filter(e => e.type === 'payment').reduce((sum, e) => sum + e.amount, 0);
    return { totalReceipts, totalPayments, balance: totalReceipts - totalPayments };
  }, [entries]);

  const handleSave = () => {
    if (!form.description || form.amount <= 0) {
      toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }
    const lastBalance = entries.length > 0 ? entries[entries.length - 1].balance : 0;
    const newBalance = form.type === 'receipt' ? lastBalance + form.amount : lastBalance - form.amount;
    const entry: CashBookEntry = {
      id: generateId(),
      date: new Date().toISOString(),
      voucherNumber: generateCashVoucherNumber(),
      type: form.type,
      partyName: form.partyName,
      description: form.description,
      amount: form.amount,
      balance: newBalance,
      reference: form.reference,
      accountId: form.accountId || cashAccounts[0]?.id || '',
    };
    saveCashBookEntry(entry);
    loadData();
    setIsModalOpen(false);
    setForm({ type: 'receipt', partyName: '', description: '', amount: 0, reference: '', accountId: '' });
    toast({ title: 'Entry Added', description: `${entry.voucherNumber} has been recorded.` });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-warning" />
              </div>
              Cash Book
            </h1>
            <p className="text-muted-foreground mt-1">Track all cash receipts and payments</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />New Entry</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-xl p-4 border border-success/20">
            <div className="flex items-center gap-2 mb-2"><ArrowDownLeft className="w-5 h-5 text-success" /><span className="text-sm text-muted-foreground">Total Receipts</span></div>
            <p className="text-2xl font-bold text-success">{formatCurrency(stats.totalReceipts)}</p>
          </div>
          <div className="bg-gradient-to-br from-destructive/10 to-destructive/5 rounded-xl p-4 border border-destructive/20">
            <div className="flex items-center gap-2 mb-2"><ArrowUpRight className="w-5 h-5 text-destructive" /><span className="text-sm text-muted-foreground">Total Payments</span></div>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(stats.totalPayments)}</p>
          </div>
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 border border-primary/20">
            <div className="flex items-center gap-2 mb-2"><DollarSign className="w-5 h-5 text-primary" /><span className="text-sm text-muted-foreground">Cash Balance</span></div>
            <p className="text-2xl font-bold text-primary">{formatCurrency(stats.balance)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search entries..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="receipt">Receipts</SelectItem>
              <SelectItem value="payment">Payments</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Voucher</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Party</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Description</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Receipt</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Payment</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence>
                  {filteredEntries.map((entry, index) => (
                    <motion.tr key={entry.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                      <td className="p-4 text-muted-foreground">{formatDate(entry.date)}</td>
                      <td className="p-4 font-mono text-sm">{entry.voucherNumber}</td>
                      <td className="p-4">{entry.partyName || '-'}</td>
                      <td className="p-4">{entry.description}</td>
                      <td className="p-4 text-right">{entry.type === 'receipt' ? <span className="text-success font-medium">{formatCurrency(entry.amount)}</span> : '-'}</td>
                      <td className="p-4 text-right">{entry.type === 'payment' ? <span className="text-destructive font-medium">{formatCurrency(entry.amount)}</span> : '-'}</td>
                      <td className="p-4 text-right font-bold">{formatCurrency(entry.balance)}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {filteredEntries.length === 0 && <div className="p-8 text-center text-muted-foreground">No entries found.</div>}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>New Cash Book Entry</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v: 'receipt' | 'payment') => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="receipt">Receipt</SelectItem>
                    <SelectItem value="payment">Payment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Party Name</Label><Input value={form.partyName} onChange={(e) => setForm({ ...form, partyName: e.target.value })} placeholder="Customer/Supplier name" /></div>
              <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Transaction description" /></div>
              <div className="space-y-2"><Label>Amount</Label><Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Reference</Label><Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="Reference number" /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className={form.type === 'receipt' ? 'bg-success hover:bg-success/90' : ''} variant={form.type === 'payment' ? 'destructive' : 'default'}>Add Entry</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
