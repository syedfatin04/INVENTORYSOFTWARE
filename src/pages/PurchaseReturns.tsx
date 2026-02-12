import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, RotateCcw, Package, Filter, Eye, Check, X } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getInvoices, saveInvoice, getSuppliers, getInventory, generateId, formatCurrency, formatDate, initializeSampleData, Invoice } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface PurchaseReturn {
  id: string;
  returnNumber: string;
  purchaseInvoiceId: string;
  purchaseInvoiceNumber: string;
  supplierId: string;
  supplierName: string;
  date: string;
  items: { productId: string; productName: string; quantity: number; rate: number; amount: number; reason: string; }[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'submitted' | 'approved' | 'completed';
  notes?: string;
}

const STORAGE_KEY = 'erp_purchase_returns';

function getPurchaseReturns(): PurchaseReturn[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function savePurchaseReturn(ret: PurchaseReturn): void {
  const returns = getPurchaseReturns();
  const index = returns.findIndex(r => r.id === ret.id);
  if (index >= 0) returns[index] = ret;
  else returns.push(ret);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(returns));
}

export default function PurchaseReturns() {
  const [returns, setReturns] = useState<PurchaseReturn[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    purchaseInvoiceId: '',
    items: [] as { productId: string; productName: string; quantity: number; rate: number; amount: number; reason: string; }[],
    notes: '',
  });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => setReturns(getPurchaseReturns());

  const purchaseInvoices = useMemo(() => getInvoices().filter(i => i.type === 'purchase'), []);
  const suppliers = useMemo(() => getSuppliers(), []);
  const inventory = useMemo(() => getInventory(), []);

  const filteredReturns = useMemo(() => {
    return returns
      .filter(r => statusFilter === 'all' || r.status === statusFilter)
      .filter(r => r.returnNumber.toLowerCase().includes(searchQuery.toLowerCase()) || r.supplierName.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [returns, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: returns.length,
    pending: returns.filter(r => r.status === 'submitted').length,
    completed: returns.filter(r => r.status === 'completed').length,
    totalValue: returns.reduce((sum, r) => sum + r.total, 0),
  }), [returns]);

  const handleInvoiceSelect = (invoiceId: string) => {
    const invoice = purchaseInvoices.find(i => i.id === invoiceId);
    if (invoice) {
      setForm({
        ...form,
        purchaseInvoiceId: invoiceId,
        items: invoice.items.map(item => ({
          productId: item.productId || '',
          productName: item.name,
          quantity: 0,
          rate: item.rate,
          amount: 0,
          reason: '',
        })),
      });
    }
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...form.items];
    newItems[index] = { ...newItems[index], [field]: value };
    if (field === 'quantity') {
      newItems[index].amount = newItems[index].quantity * newItems[index].rate;
    }
    setForm({ ...form, items: newItems });
  };

  const calculateTotals = () => {
    const subtotal = form.items.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * 0.18;
    return { subtotal, tax, total: subtotal + tax };
  };

  const handleSave = () => {
    const invoice = purchaseInvoices.find(i => i.id === form.purchaseInvoiceId);
    if (!invoice) {
      toast({ title: 'Error', description: 'Please select a purchase invoice.', variant: 'destructive' });
      return;
    }
    const returnItems = form.items.filter(item => item.quantity > 0);
    if (returnItems.length === 0) {
      toast({ title: 'Error', description: 'Please enter return quantities.', variant: 'destructive' });
      return;
    }
    const totals = calculateTotals();
    const purchaseReturn: PurchaseReturn = {
      id: generateId(),
      returnNumber: `PR-${String(returns.length + 1).padStart(4, '0')}`,
      purchaseInvoiceId: form.purchaseInvoiceId,
      purchaseInvoiceNumber: invoice.number,
      supplierId: invoice.customerId || '',
      supplierName: invoice.customer || '',
      date: new Date().toISOString(),
      items: returnItems,
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      status: 'submitted',
      notes: form.notes,
    };
    savePurchaseReturn(purchaseReturn);
    loadData();
    setIsModalOpen(false);
    setForm({ purchaseInvoiceId: '', items: [], notes: '' });
    toast({ title: 'Purchase Return Created', description: `Return ${purchaseReturn.returnNumber} has been submitted.` });
  };

  const handleStatusChange = (id: string, status: PurchaseReturn['status']) => {
    const ret = returns.find(r => r.id === id);
    if (!ret) return;
    savePurchaseReturn({ ...ret, status });
    loadData();
    toast({ title: 'Status Updated' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-success';
      case 'approved': return 'bg-info/10 text-info';
      case 'submitted': return 'bg-warning/10 text-warning';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <RotateCcw className="w-5 h-5 text-red-500" />
              </div>
              Purchase Returns
            </h1>
            <p className="text-muted-foreground mt-1">Process returns to suppliers</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />New Return</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Returns</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Pending Approval</p>
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="text-2xl font-bold text-success">{stats.completed}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Total Return Value</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(stats.totalValue)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search returns..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="submitted">Submitted</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Return #</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Invoice #</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Supplier</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Amount</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence>
                  {filteredReturns.map((ret, index) => (
                    <motion.tr key={ret.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                      <td className="p-4 font-mono font-medium">{ret.returnNumber}</td>
                      <td className="p-4 text-muted-foreground">{ret.purchaseInvoiceNumber}</td>
                      <td className="p-4">{ret.supplierName}</td>
                      <td className="p-4 text-muted-foreground">{formatDate(ret.date)}</td>
                      <td className="p-4 text-right font-bold text-destructive">{formatCurrency(ret.total)}</td>
                      <td className="p-4 text-center">
                        <span className={cn("px-2 py-1 rounded-full text-xs font-medium capitalize", getStatusColor(ret.status))}>{ret.status}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          {ret.status === 'submitted' && (
                            <>
                              <Button variant="ghost" size="sm" onClick={() => handleStatusChange(ret.id, 'approved')} className="text-success"><Check className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="sm" onClick={() => handleStatusChange(ret.id, 'draft')} className="text-destructive"><X className="w-4 h-4" /></Button>
                            </>
                          )}
                          {ret.status === 'approved' && (
                            <Button variant="outline" size="sm" onClick={() => handleStatusChange(ret.id, 'completed')}>Complete</Button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {filteredReturns.length === 0 && <div className="p-8 text-center text-muted-foreground">No purchase returns found.</div>}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Purchase Return</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Purchase Invoice</Label>
                <Select value={form.purchaseInvoiceId} onValueChange={handleInvoiceSelect}>
                  <SelectTrigger><SelectValue placeholder="Select invoice to return" /></SelectTrigger>
                  <SelectContent>
                      {purchaseInvoices.map(inv => (
                        <SelectItem key={inv.id} value={inv.id}>{inv.number} - {inv.customer} ({formatCurrency(inv.total)})</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {form.items.length > 0 && (
                <div className="space-y-2">
                  <Label>Items to Return</Label>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="text-left p-2 text-sm font-medium">Product</th>
                          <th className="text-center p-2 text-sm font-medium w-24">Return Qty</th>
                          <th className="text-right p-2 text-sm font-medium w-28">Rate</th>
                          <th className="text-right p-2 text-sm font-medium w-28">Amount</th>
                          <th className="text-left p-2 text-sm font-medium">Reason</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {form.items.map((item, index) => (
                          <tr key={index}>
                            <td className="p-2 font-medium">{item.productName}</td>
                            <td className="p-2">
                              <Input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))} className="text-center" min="0" />
                            </td>
                            <td className="p-2 text-right">{formatCurrency(item.rate)}</td>
                            <td className="p-2 text-right font-medium">{formatCurrency(item.amount)}</td>
                            <td className="p-2">
                              <Input value={item.reason} onChange={(e) => handleItemChange(index, 'reason', e.target.value)} placeholder="Reason" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes..." />
              </div>

              <div className="flex justify-end">
                <div className="w-64 space-y-2 text-sm">
                  <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(calculateTotals().subtotal)}</span></div>
                  <div className="flex justify-between"><span>Tax (18%):</span><span>{formatCurrency(calculateTotals().tax)}</span></div>
                  <div className="flex justify-between font-bold text-base border-t pt-2 text-destructive"><span>Total Return:</span><span>{formatCurrency(calculateTotals().total)}</span></div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} variant="destructive">Submit Return</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
