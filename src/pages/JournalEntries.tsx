import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, BookOpen, Trash2, CheckCircle, XCircle, Edit } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getJournalEntries, saveJournalEntry, deleteJournalEntry, getChartOfAccounts, generateJournalNumber, generateId, formatCurrency, formatDate, initializeSampleData, JournalEntry, JournalLine } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function JournalEntries() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [form, setForm] = useState({ description: '', reference: '', lines: [{ accountCode: '', accountName: '', description: '', debit: 0, credit: 0 }] as Omit<JournalLine, 'id'>[] });

  useEffect(() => {
    initializeSampleData();
    loadData();
  }, []);

  const loadData = () => setEntries(getJournalEntries());
  const accounts = useMemo(() => getChartOfAccounts(), []);

  const filteredEntries = useMemo(() => {
    return entries
      .filter(e => statusFilter === 'all' || e.status === statusFilter)
      .filter(e => e.entryNumber.toLowerCase().includes(searchQuery.toLowerCase()) || e.description.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [entries, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const totalDebit = entries.flatMap(e => e.entries).reduce((sum, l) => sum + l.debit, 0);
    const totalCredit = entries.flatMap(e => e.entries).reduce((sum, l) => sum + l.credit, 0);
    return { total: entries.length, posted: entries.filter(e => e.status === 'posted').length, draft: entries.filter(e => e.status === 'draft').length, totalDebit, totalCredit };
  }, [entries]);

  const totalDebit = form.lines.reduce((sum, l) => sum + l.debit, 0);
  const totalCredit = form.lines.reduce((sum, l) => sum + l.credit, 0);
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;

  const handleOpenModal = (entry?: JournalEntry) => {
    if (entry) {
      setEditingEntry(entry);
      setForm({ description: entry.description, reference: entry.reference || '', lines: entry.entries.map(l => ({ accountCode: l.accountCode, accountName: l.accountName, description: l.description || '', debit: l.debit, credit: l.credit })) });
    } else {
      setEditingEntry(null);
      setForm({ description: '', reference: '', lines: [{ accountCode: '', accountName: '', description: '', debit: 0, credit: 0 }, { accountCode: '', accountName: '', description: '', debit: 0, credit: 0 }] });
    }
    setIsModalOpen(true);
  };

  const handleAddLine = () => setForm({ ...form, lines: [...form.lines, { accountCode: '', accountName: '', description: '', debit: 0, credit: 0 }] });
  const handleRemoveLine = (index: number) => setForm({ ...form, lines: form.lines.filter((_, i) => i !== index) });
  
  const handleUpdateLine = (index: number, field: string, value: string | number) => {
    const newLines = [...form.lines];
    if (field === 'accountCode') {
      const account = accounts.find(a => a.code === value);
      newLines[index] = { ...newLines[index], accountCode: value as string, accountName: account?.name || '' };
    } else {
      newLines[index] = { ...newLines[index], [field]: value };
    }
    setForm({ ...form, lines: newLines });
  };

  const handleSave = (post: boolean = false) => {
    if (!form.description || form.lines.length < 2) {
      toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }
    if (post && !isBalanced) {
      toast({ title: 'Error', description: 'Journal entry must be balanced to post.', variant: 'destructive' });
      return;
    }
    const entry: JournalEntry = {
      id: editingEntry?.id || generateId(),
      entryNumber: editingEntry?.entryNumber || generateJournalNumber(),
      date: editingEntry?.date || new Date().toISOString(),
      description: form.description,
      reference: form.reference,
      entries: form.lines.map(l => ({ id: generateId(), ...l })),
      status: post ? 'posted' : 'draft',
      postedDate: post ? new Date().toISOString() : undefined,
    };
    saveJournalEntry(entry);
    loadData();
    setIsModalOpen(false);
    toast({ title: post ? 'Entry Posted' : 'Entry Saved', description: `${entry.entryNumber} has been ${post ? 'posted' : 'saved as draft'}.` });
  };

  const handlePost = (id: string) => {
    const entry = entries.find(e => e.id === id);
    if (!entry || entry.status !== 'draft') return;
    const totalDebit = entry.entries.reduce((sum, l) => sum + l.debit, 0);
    const totalCredit = entry.entries.reduce((sum, l) => sum + l.credit, 0);
    if (totalDebit !== totalCredit) {
      toast({ title: 'Error', description: 'Entry must be balanced to post.', variant: 'destructive' });
      return;
    }
    saveJournalEntry({ ...entry, status: 'posted', postedDate: new Date().toISOString() });
    loadData();
    toast({ title: 'Entry Posted', description: `${entry.entryNumber} has been posted.` });
  };

  const handleDelete = (id: string) => {
    const entry = entries.find(e => e.id === id);
    if (entry?.status === 'posted') {
      toast({ title: 'Error', description: 'Cannot delete posted entries.', variant: 'destructive' });
      return;
    }
    deleteJournalEntry(id);
    loadData();
    toast({ title: 'Entry Deleted' });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-purple-500" />
              </div>
              Journal Entries
            </h1>
            <p className="text-muted-foreground mt-1">Record double-entry accounting transactions</p>
          </motion.div>
          <Button onClick={() => handleOpenModal()}><Plus className="w-4 h-4 mr-2" />New Entry</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Entries</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Posted</p>
            <p className="text-2xl font-bold text-success">{stats.posted}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Drafts</p>
            <p className="text-2xl font-bold text-warning">{stats.draft}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">Total Volume</p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(stats.totalDebit)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search entries..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="posted">Posted</SelectItem>
              <SelectItem value="reversed">Reversed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <AnimatePresence>
            {filteredEntries.map((entry, index) => {
              const totalDebit = entry.entries.reduce((sum, l) => sum + l.debit, 0);
              const totalCredit = entry.entries.reduce((sum, l) => sum + l.credit, 0);
              return (
                <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }} className="bg-card rounded-xl border border-border overflow-hidden">
                  <div className="p-4 flex flex-col lg:flex-row lg:items-center gap-4 justify-between border-b">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-purple-500" />
                      </div>
                      <div>
                        <p className="font-semibold">{entry.entryNumber}</p>
                        <p className="text-sm text-muted-foreground">{formatDate(entry.date)} | {entry.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium", entry.status === 'posted' ? "bg-success/10 text-success" : entry.status === 'reversed' ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning")}>{entry.status}</span>
                      {entry.status === 'draft' && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => handlePost(entry.id)}><CheckCircle className="w-4 h-4 mr-1" />Post</Button>
                          <Button variant="ghost" size="icon" onClick={() => handleOpenModal(entry)}><Edit className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(entry.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                        </>
                      )}
                    </div>
                  </div>
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3">Account</th>
                        <th className="text-left p-3">Description</th>
                        <th className="text-right p-3">Debit</th>
                        <th className="text-right p-3">Credit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {entry.entries.map((line) => (
                        <tr key={line.id}>
                          <td className="p-3"><span className="font-mono text-xs text-muted-foreground">{line.accountCode}</span> {line.accountName}</td>
                          <td className="p-3 text-muted-foreground">{line.description || '-'}</td>
                          <td className="p-3 text-right">{line.debit > 0 ? formatCurrency(line.debit) : '-'}</td>
                          <td className="p-3 text-right">{line.credit > 0 ? formatCurrency(line.credit) : '-'}</td>
                        </tr>
                      ))}
                      <tr className="bg-muted/30 font-bold">
                        <td className="p-3" colSpan={2}>Total</td>
                        <td className="p-3 text-right">{formatCurrency(totalDebit)}</td>
                        <td className="p-3 text-right">{formatCurrency(totalCredit)}</td>
                      </tr>
                    </tbody>
                  </table>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filteredEntries.length === 0 && <div className="text-center py-8 text-muted-foreground">No journal entries found.</div>}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader><DialogTitle>{editingEntry ? 'Edit' : 'New'} Journal Entry</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                <div className="space-y-2"><Label>Reference</Label><Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between"><Label>Lines</Label><Button variant="outline" size="sm" onClick={handleAddLine}><Plus className="w-4 h-4 mr-1" />Add Line</Button></div>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-2">Account</th>
                        <th className="text-left p-2">Description</th>
                        <th className="text-right p-2 w-28">Debit</th>
                        <th className="text-right p-2 w-28">Credit</th>
                        <th className="w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {form.lines.map((line, index) => (
                        <tr key={index}>
                          <td className="p-2">
                            <Select value={line.accountCode} onValueChange={(v) => handleUpdateLine(index, 'accountCode', v)}>
                              <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                              <SelectContent>
                                {accounts.map(a => <SelectItem key={a.code} value={a.code}>{a.code} - {a.name}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-2"><Input value={line.description} onChange={(e) => handleUpdateLine(index, 'description', e.target.value)} placeholder="Line description" /></td>
                          <td className="p-2"><Input type="number" value={line.debit || ''} onChange={(e) => handleUpdateLine(index, 'debit', Number(e.target.value))} className="text-right" /></td>
                          <td className="p-2"><Input type="number" value={line.credit || ''} onChange={(e) => handleUpdateLine(index, 'credit', Number(e.target.value))} className="text-right" /></td>
                          <td className="p-2">{form.lines.length > 2 && <Button variant="ghost" size="icon" onClick={() => handleRemoveLine(index)}><Trash2 className="w-4 h-4 text-destructive" /></Button>}</td>
                        </tr>
                      ))}
                      <tr className="bg-muted/30 font-bold">
                        <td className="p-2" colSpan={2}>Total</td>
                        <td className="p-2 text-right">{formatCurrency(totalDebit)}</td>
                        <td className="p-2 text-right">{formatCurrency(totalCredit)}</td>
                        <td className="p-2"></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className={cn("p-2 rounded text-sm text-center", isBalanced ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
                  {isBalanced ? <span className="flex items-center justify-center gap-1"><CheckCircle className="w-4 h-4" />Entry is balanced</span> : <span className="flex items-center justify-center gap-1"><XCircle className="w-4 h-4" />Entry is not balanced (Diff: {formatCurrency(Math.abs(totalDebit - totalCredit))})</span>}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button variant="outline" onClick={() => handleSave(false)}>Save as Draft</Button>
              <Button onClick={() => handleSave(true)} disabled={!isBalanced}>Post Entry</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
