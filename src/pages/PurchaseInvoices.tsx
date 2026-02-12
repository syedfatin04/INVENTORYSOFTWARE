import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, FileText, Download, Eye, Filter, Trash2, Edit, Check } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getInvoices, saveInvoice, getSuppliers, getInventory, getPurchaseOrders, generateId, formatCurrency, formatDate, initializeSampleData, Invoice } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function PurchaseInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [form, setForm] = useState({
    supplierId: '',
    purchaseOrderId: '',
    invoiceNumber: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    items: [] as { productId: string; productName: string; quantity: number; rate: number; amount: number; }[],
  });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => setInvoices(getInvoices().filter(i => i.type === 'purchase'));

  const suppliers = useMemo(() => getSuppliers(), []);
  const inventory = useMemo(() => getInventory(), []);
  const purchaseOrders = useMemo(() => getPurchaseOrders().filter(po => po.status === 'received' || po.status === 'confirmed'), []);

  const filteredInvoices = useMemo(() => {
    return invoices
      .filter(i => statusFilter === 'all' || i.status === statusFilter)
      .filter(i => (i.number || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                   (i.customer || '').toLowerCase().includes(searchQuery.toLowerCase()));
  }, [invoices, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: invoices.length,
    pending: invoices.filter(i => i.status === 'sent' || i.status === 'draft').length,
    paid: invoices.filter(i => i.status === 'paid').length,
    totalAmount: invoices.reduce((sum, i) => sum + i.total, 0),
    outstanding: invoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + (i.total - (i.paidAmount || 0)), 0),
  }), [invoices]);

  const handleAddItem = () => {
    setForm({
      ...form,
      items: [...form.items, { productId: '', productName: '', quantity: 1, rate: 0, amount: 0 }],
    });
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...form.items];
    newItems[index] = { ...newItems[index], [field]: value };
    if (field === 'productId') {
      const product = inventory.find(p => p.id === value);
      if (product) {
        newItems[index].productName = product.name;
        newItems[index].rate = product.cost || 0;
        newItems[index].amount = newItems[index].quantity * (product.cost || 0);
      }
    }
    if (field === 'quantity' || field === 'rate') {
      newItems[index].amount = newItems[index].quantity * newItems[index].rate;
    }
    setForm({ ...form, items: newItems });
  };

  const handleRemoveItem = (index: number) => {
    setForm({ ...form, items: form.items.filter((_, i) => i !== index) });
  };

  const calculateTotals = () => {
    const subtotal = form.items.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * 0.18;
    return { subtotal, tax, total: subtotal + tax };
  };

  const handleSave = () => {
    if (!form.supplierId || form.items.length === 0) {
      toast({ title: 'Error', description: 'Please select supplier and add items.', variant: 'destructive' });
      return;
    }
    const supplier = suppliers.find(s => s.id === form.supplierId);
    const totals = calculateTotals();
    const invoice: Invoice = {
        id: generateId(),
        number: form.invoiceNumber || `PI-${String(invoices.length + 1).padStart(4, '0')}`,
        type: 'purchase',
        customerId: form.supplierId,
        customer: supplier?.name || '',
        date: form.invoiceDate,
        dueDate: form.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        items: form.items.map(item => ({
          id: generateId(),
          productId: item.productId,
          name: item.productName,
          quantity: item.quantity,
          unit: 'piece',
          price: item.rate,
          discount: 0,
          discountType: 'percentage' as const,
          taxType: 'gst' as const,
          taxRate: 18,
          cgst: item.amount * 0.09,
          sgst: item.amount * 0.09,
          igst: 0,
          vat: 0,
          total: item.amount * 1.18,
        })),
        subtotal: totals.subtotal,
        discount: 0,
        discountType: 'percentage',
        taxDetails: { cgst: totals.tax / 2, sgst: totals.tax / 2, igst: 0, vat: 0, total: totals.tax },
        total: totals.total,
        status: 'sent',
        paidAmount: 0,
        currency: 'AED',
        exchangeRate: 1,
      };
    saveInvoice(invoice);
    loadData();
    setIsModalOpen(false);
    setForm({ supplierId: '', purchaseOrderId: '', invoiceNumber: '', invoiceDate: new Date().toISOString().split('T')[0], dueDate: '', items: [] });
    toast({ title: 'Purchase Invoice Created', description: `Invoice ${invoice.number} has been created.` });
  };

  const handleMarkPaid = (id: string) => {
    const invoice = invoices.find(i => i.id === id);
    if (!invoice) return;
    saveInvoice({ ...invoice, status: 'paid', paidAmount: invoice.total });
    loadData();
    toast({ title: 'Invoice Marked as Paid' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-success/10 text-success';
      case 'pending': return 'bg-warning/10 text-warning';
      case 'overdue': return 'bg-destructive/10 text-destructive';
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
                <FileText className="w-5 h-5 text-orange-500" />
              </div>
              Purchase Invoices
            </h1>
            <p className="text-muted-foreground mt-1">Manage supplier invoices and payments</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />New Invoice</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Invoices</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Paid</p>
            <p className="text-2xl font-bold text-success">{stats.paid}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">Total Amount</p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(stats.totalAmount)}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Outstanding</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(stats.outstanding)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search invoices..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Invoice #</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Supplier</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Due Date</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Amount</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence>
                  {filteredInvoices.map((invoice, index) => (
                    <motion.tr key={invoice.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                        <td className="p-4 font-mono font-medium">{invoice.number}</td>
                      <td className="p-4">{invoice.customer}</td>
                      <td className="p-4 text-muted-foreground">{formatDate(invoice.date)}</td>
                      <td className="p-4 text-muted-foreground">{formatDate(invoice.dueDate)}</td>
                      <td className="p-4 text-right font-bold">{formatCurrency(invoice.total)}</td>
                      <td className="p-4 text-center">
                        <span className={cn("px-2 py-1 rounded-full text-xs font-medium capitalize", getStatusColor(invoice.status))}>{invoice.status}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
                          {invoice.status !== 'paid' && (
                            <Button variant="ghost" size="sm" onClick={() => handleMarkPaid(invoice.id)} className="text-success"><Check className="w-4 h-4" /></Button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {filteredInvoices.length === 0 && <div className="p-8 text-center text-muted-foreground">No purchase invoices found.</div>}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Purchase Invoice</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Supplier</Label>
                  <Select value={form.supplierId} onValueChange={(v) => setForm({ ...form, supplierId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                    <SelectContent>
                      {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Supplier Invoice Number</Label>
                  <Input value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} placeholder="Supplier's invoice #" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Invoice Date</Label>
                  <Input type="date" value={form.invoiceDate} onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Due Date</Label>
                  <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddItem}><Plus className="w-4 h-4 mr-1" />Add Item</Button>
                </div>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-2 text-sm font-medium">Product</th>
                        <th className="text-center p-2 text-sm font-medium w-24">Qty</th>
                        <th className="text-right p-2 text-sm font-medium w-28">Rate</th>
                        <th className="text-right p-2 text-sm font-medium w-28">Amount</th>
                        <th className="w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {form.items.map((item, index) => (
                        <tr key={index}>
                          <td className="p-2">
                            <Select value={item.productId} onValueChange={(v) => handleItemChange(index, 'productId', v)}>
                              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                              <SelectContent>
                                {inventory.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-2">
                            <Input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))} className="text-center" />
                          </td>
                          <td className="p-2">
                            <Input type="number" value={item.rate} onChange={(e) => handleItemChange(index, 'rate', Number(e.target.value))} className="text-right" />
                          </td>
                          <td className="p-2 text-right font-medium">{formatCurrency(item.amount)}</td>
                          <td className="p-2">
                            <Button variant="ghost" size="sm" onClick={() => handleRemoveItem(index)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {form.items.length === 0 && <div className="p-4 text-center text-muted-foreground text-sm">No items added</div>}
                </div>
              </div>

              <div className="flex justify-end">
                <div className="w-64 space-y-2 text-sm">
                  <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(calculateTotals().subtotal)}</span></div>
                  <div className="flex justify-between"><span>Tax (18%):</span><span>{formatCurrency(calculateTotals().tax)}</span></div>
                  <div className="flex justify-between font-bold text-base border-t pt-2"><span>Total:</span><span>{formatCurrency(calculateTotals().total)}</span></div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>Create Invoice</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
