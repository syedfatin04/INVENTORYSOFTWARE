import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Building, ArrowDownLeft, ArrowUpRight, Filter, CheckCircle } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getBankBookEntries, saveBankBookEntry, getBankAccounts, generateBankVoucherNumber, generateId, formatCurrency, formatDate, initializeSampleData, BankBookEntry } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function BankBookPage() {
  const [entries, setEntries] = useState<BankBookEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [accountFilter, setAccountFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ type: 'deposit' as BankBookEntry['type'], partyName: '', description: '', debit: 0, credit: 0, reference: '', accountId: '', chequeNumber: '' });

  useEffect(() => {
    initializeSampleData();
    loadData();
  }, []);

  const loadData = () => setEntries(getBankBookEntries());
  const bankAccounts = useMemo(() => getBankAccounts().filter(a => a.type === 'bank'), []);

  const filteredEntries = useMemo(() => {
    return entries
      .filter(e => typeFilter === 'all' || e.type === typeFilter)
      .filter(e => accountFilter === 'all' || e.accountId === accountFilter)
      .filter(e => e.description.toLowerCase().includes(searchQuery.toLowerCase()) || e.partyName?.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [entries, searchQuery, typeFilter, accountFilter]);

  const stats = useMemo(() => {
    const totalDebit = entries.reduce((sum, e) => sum + e.debit, 0);
    const totalCredit = entries.reduce((sum, e) => sum + e.credit, 0);
    const uncleared = entries.filter(e => !e.isCleared).reduce((sum, e) => sum + e.debit - e.credit, 0);
    return { totalDebit, totalCredit, balance: totalDebit - totalCredit, uncleared };
  }, [entries]);

  const handleSave = () => {
    if (!form.description) {
      toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }
    const lastBalance = entries.filter(e => e.accountId === form.accountId).pop()?.balance || 0;
    const entry: BankBookEntry = {
      id: generateId(),
      date: new Date().toISOString(),
      voucherNumber: generateBankVoucherNumber(),
      type: form.type,
      partyName: form.partyName,
      description: form.description,
      debit: form.type === 'deposit' || form.type === 'interest' ? form.debit : 0,
      credit: form.type === 'withdrawal' || form.type === 'charge' || form.type === 'transfer' ? form.credit : 0,
      balance: lastBalance + (form.type === 'deposit' || form.type === 'interest' ? form.debit : 0) - (form.type === 'withdrawal' || form.type === 'charge' || form.type === 'transfer' ? form.credit : 0),
      reference: form.reference,
      accountId: form.accountId || bankAccounts[0]?.id || '',
      chequeNumber: form.chequeNumber,
      isCleared: form.type !== 'withdrawal',
    };
    saveBankBookEntry(entry);
    loadData();
    setIsModalOpen(false);
    setForm({ type: 'deposit', partyName: '', description: '', debit: 0, credit: 0, reference: '', accountId: '', chequeNumber: '' });
    toast({ title: 'Entry Added', description: `${entry.voucherNumber} has been recorded.` });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Building className="w-5 h-5 text-info" />
              </div>
              Bank Book
            </h1>
            <p className="text-muted-foreground mt-1">Track all bank transactions</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />New Entry</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-xl p-4 border border-success/20">
            <div className="flex items-center gap-2 mb-2"><ArrowDownLeft className="w-5 h-5 text-success" /><span className="text-sm text-muted-foreground">Total Deposits</span></div>
            <p className="text-2xl font-bold text-success">{formatCurrency(stats.totalDebit)}</p>
          </div>
          <div className="bg-gradient-to-br from-destructive/10 to-destructive/5 rounded-xl p-4 border border-destructive/20">
            <div className="flex items-center gap-2 mb-2"><ArrowUpRight className="w-5 h-5 text-destructive" /><span className="text-sm text-muted-foreground">Total Withdrawals</span></div>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(stats.totalCredit)}</p>
          </div>
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl p-4 border border-primary/20">
            <div className="flex items-center gap-2 mb-2"><Building className="w-5 h-5 text-primary" /><span className="text-sm text-muted-foreground">Bank Balance</span></div>
            <p className="text-2xl font-bold text-primary">{formatCurrency(stats.balance)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <div className="flex items-center gap-2 mb-2"><CheckCircle className="w-5 h-5 text-warning" /><span className="text-sm text-muted-foreground">Uncleared</span></div>
            <p className="text-2xl font-bold text-warning">{formatCurrency(stats.uncleared)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search entries..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={accountFilter} onValueChange={setAccountFilter}>
            <SelectTrigger className="w-48"><SelectValue placeholder="All Accounts" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Accounts</SelectItem>
              {bankAccounts.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="deposit">Deposits</SelectItem>
              <SelectItem value="withdrawal">Withdrawals</SelectItem>
              <SelectItem value="transfer">Transfers</SelectItem>
              <SelectItem value="charge">Charges</SelectItem>
              <SelectItem value="interest">Interest</SelectItem>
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
                  <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Description</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Cheque #</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Debit</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Credit</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Balance</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence>
                  {filteredEntries.map((entry, index) => (
                    <motion.tr key={entry.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                      <td className="p-4 text-muted-foreground">{formatDate(entry.date)}</td>
                      <td className="p-4 font-mono text-sm">{entry.voucherNumber}</td>
                      <td className="p-4"><span className={cn("px-2 py-1 rounded-full text-xs capitalize", entry.type === 'deposit' || entry.type === 'interest' ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>{entry.type}</span></td>
                      <td className="p-4">{entry.description}</td>
                      <td className="p-4 font-mono text-sm">{entry.chequeNumber || '-'}</td>
                      <td className="p-4 text-right">{entry.debit > 0 ? <span className="text-success font-medium">{formatCurrency(entry.debit)}</span> : '-'}</td>
                      <td className="p-4 text-right">{entry.credit > 0 ? <span className="text-destructive font-medium">{formatCurrency(entry.credit)}</span> : '-'}</td>
                      <td className="p-4 text-right font-bold">{formatCurrency(entry.balance)}</td>
                      <td className="p-4 text-center"><span className={cn("px-2 py-1 rounded-full text-xs", entry.isCleared ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>{entry.isCleared ? 'Cleared' : 'Pending'}</span></td>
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
            <DialogHeader><DialogTitle>New Bank Book Entry</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={form.type} onValueChange={(v: BankBookEntry['type']) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="deposit">Deposit</SelectItem>
                      <SelectItem value="withdrawal">Withdrawal</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                      <SelectItem value="charge">Bank Charge</SelectItem>
                      <SelectItem value="interest">Interest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Bank Account</Label>
                  <Select value={form.accountId} onValueChange={(v) => setForm({ ...form, accountId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                    <SelectContent>
                      {bankAccounts.map(a => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2"><Label>Party Name</Label><Input value={form.partyName} onChange={(e) => setForm({ ...form, partyName: e.target.value })} /></div>
              <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Amount</Label><Input type="number" value={form.type === 'deposit' || form.type === 'interest' ? form.debit : form.credit} onChange={(e) => form.type === 'deposit' || form.type === 'interest' ? setForm({ ...form, debit: Number(e.target.value) }) : setForm({ ...form, credit: Number(e.target.value) })} /></div>
                <div className="space-y-2"><Label>Cheque Number</Label><Input value={form.chequeNumber} onChange={(e) => setForm({ ...form, chequeNumber: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Reference</Label><Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>Add Entry</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
