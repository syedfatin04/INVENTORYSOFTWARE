import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, RotateCcw, Check, X, Filter } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getRefunds, saveRefund, processRefund, getCustomers, getSuppliers, getInvoices, generateRefundNumber, generateId, formatCurrency, formatDate, initializeSampleData, Refund } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function Refunds() {
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ type: 'customer' as 'customer' | 'supplier', partyId: '', invoiceId: '', amount: 0, reason: '', paymentMethod: 'Bank Transfer', notes: '' });

  useEffect(() => {
    initializeSampleData();
    loadData();
  }, []);

  const loadData = () => setRefunds(getRefunds());
  const customers = useMemo(() => getCustomers(), []);
  const suppliers = useMemo(() => getSuppliers(), []);
  const invoices = useMemo(() => getInvoices(), []);

  const parties = form.type === 'customer' ? customers : suppliers;
  const partyInvoices = invoices.filter(i => form.type === 'customer' ? i.customerId === form.partyId : i.supplierId === form.partyId);

  const filteredRefunds = useMemo(() => {
    return refunds
      .filter(r => statusFilter === 'all' || r.status === statusFilter)
      .filter(r => r.refundNumber.toLowerCase().includes(searchQuery.toLowerCase()) || r.partyName.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [refunds, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: refunds.length,
    pending: refunds.filter(r => r.status === 'pending').length,
    approved: refunds.filter(r => r.status === 'approved').length,
    processed: refunds.filter(r => r.status === 'processed').length,
    totalAmount: refunds.filter(r => r.status === 'processed').reduce((sum, r) => sum + r.amount, 0),
  }), [refunds]);

  const handleSave = () => {
    if (!form.partyId || form.amount <= 0 || !form.reason) {
      toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }
    const party = parties.find(p => p.id === form.partyId);
    const invoice = invoices.find(i => i.id === form.invoiceId);
    const refund: Refund = {
      id: generateId(),
      refundNumber: generateRefundNumber(),
      type: form.type,
      partyId: form.partyId,
      partyName: party?.name || '',
      originalInvoiceId: form.invoiceId || undefined,
      originalInvoiceNumber: invoice?.number,
      date: new Date().toISOString(),
      amount: form.amount,
      reason: form.reason,
      status: 'pending',
      paymentMethod: form.paymentMethod,
      notes: form.notes,
    };
    saveRefund(refund);
    loadData();
    setIsModalOpen(false);
    setForm({ type: 'customer', partyId: '', invoiceId: '', amount: 0, reason: '', paymentMethod: 'Bank Transfer', notes: '' });
    toast({ title: 'Refund Created', description: `${refund.refundNumber} has been created.` });
  };

  const handleApprove = (id: string) => {
    const refund = refunds.find(r => r.id === id);
    if (!refund) return;
    saveRefund({ ...refund, status: 'approved', approvedBy: 'Admin' });
    loadData();
    toast({ title: 'Refund Approved', description: `${refund.refundNumber} has been approved.` });
  };

  const handleReject = (id: string) => {
    const refund = refunds.find(r => r.id === id);
    if (!refund) return;
    saveRefund({ ...refund, status: 'rejected' });
    loadData();
    toast({ title: 'Refund Rejected' });
  };

  const handleProcess = (id: string) => {
    processRefund(id);
    loadData();
    toast({ title: 'Refund Processed', description: 'The refund has been processed and balances updated.' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-warning/10 text-warning';
      case 'approved': return 'bg-info/10 text-info';
      case 'processed': return 'bg-success/10 text-success';
      case 'rejected': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                <RotateCcw className="w-5 h-5 text-orange-500" />
              </div>
              Refunds
            </h1>
            <p className="text-muted-foreground mt-1">Process customer and supplier refunds</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />New Refund</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Refunds</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Approved</p>
            <p className="text-2xl font-bold text-info">{stats.approved}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Processed</p>
            <p className="text-2xl font-bold text-success">{stats.processed}</p>
          </div>
          <div className="bg-orange-500/10 rounded-xl p-4 border border-orange-500/20">
            <p className="text-sm text-muted-foreground">Total Refunded</p>
            <p className="text-2xl font-bold text-orange-500">{formatCurrency(stats.totalAmount)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search refunds..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="processed">Processed</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Refund #</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Party</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Invoice</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Reason</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Amount</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence>
                  {filteredRefunds.map((refund, index) => (
                    <motion.tr key={refund.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                      <td className="p-4 font-medium">{refund.refundNumber}</td>
                      <td className="p-4"><span className={cn("px-2 py-1 rounded-full text-xs capitalize", refund.type === 'customer' ? "bg-success/10 text-success" : "bg-info/10 text-info")}>{refund.type}</span></td>
                      <td className="p-4">{refund.partyName}</td>
                      <td className="p-4 text-muted-foreground">{refund.originalInvoiceNumber || '-'}</td>
                      <td className="p-4 max-w-xs truncate">{refund.reason}</td>
                      <td className="p-4 text-right font-bold text-orange-500">{formatCurrency(refund.amount)}</td>
                      <td className="p-4 text-center"><span className={cn("px-2 py-1 rounded-full text-xs font-medium capitalize", getStatusColor(refund.status))}>{refund.status}</span></td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-1">
                          {refund.status === 'pending' && (
                            <>
                              <Button variant="ghost" size="sm" onClick={() => handleApprove(refund.id)} className="text-success"><Check className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="sm" onClick={() => handleReject(refund.id)} className="text-destructive"><X className="w-4 h-4" /></Button>
                            </>
                          )}
                          {refund.status === 'approved' && (
                            <Button variant="outline" size="sm" onClick={() => handleProcess(refund.id)}>Process</Button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {filteredRefunds.length === 0 && <div className="p-8 text-center text-muted-foreground">No refunds found.</div>}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>New Refund Request</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={form.type} onValueChange={(v: 'customer' | 'supplier') => setForm({ ...form, type: v, partyId: '', invoiceId: '' })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="customer">Customer Refund</SelectItem>
                      <SelectItem value="supplier">Supplier Refund</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{form.type === 'customer' ? 'Customer' : 'Supplier'}</Label>
                  <Select value={form.partyId} onValueChange={(v) => setForm({ ...form, partyId: v, invoiceId: '' })}>
                    <SelectTrigger><SelectValue placeholder={`Select ${form.type}`} /></SelectTrigger>
                    <SelectContent>
                      {parties.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {form.partyId && partyInvoices.length > 0 && (
                <div className="space-y-2">
                  <Label>Original Invoice (Optional)</Label>
                  <Select value={form.invoiceId} onValueChange={(v) => setForm({ ...form, invoiceId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select invoice" /></SelectTrigger>
                    <SelectContent>
                      {partyInvoices.map(i => <SelectItem key={i.id} value={i.id}>{i.number} - {formatCurrency(i.total)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
                </div>
                <div className="space-y-2">
                  <Label>Payment Method</Label>
                  <Select value={form.paymentMethod} onValueChange={(v) => setForm({ ...form, paymentMethod: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="Check">Check</SelectItem>
                      <SelectItem value="Credit Note">Credit Note</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Reason</Label>
                <Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Reason for refund..." />
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>Create Refund</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
