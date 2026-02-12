import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Receipt,
  CreditCard,
  DollarSign,
  ArrowDownLeft,
  ArrowUpRight,
  Filter,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  getPayments,
  savePayment,
  getCustomers,
  getSuppliers,
  getInvoices,
  getInvoicePaidAmount,
  generateId,
  formatDate,
  formatCurrency,
  initializeSampleData,
  Payment,
} from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [paymentType, setPaymentType] = useState<'receipt' | 'payment'>('receipt');

  const [form, setForm] = useState({
    partyType: 'customer' as 'customer' | 'supplier',
    partyId: '',
    amount: 0,
    paymentMethod: 'Bank Transfer',
    reference: '',
    invoiceId: '',
    isAdvance: false,
    notes: '',
  });

  useEffect(() => {
    initializeSampleData();
    loadData();
  }, []);

  const loadData = () => {
    setPayments(getPayments());
  };

  const customers = useMemo(() => getCustomers(), []);
  const suppliers = useMemo(() => getSuppliers(), []);
  const invoices = useMemo(() => getInvoices(), []);

  const parties = useMemo(() => {
    return form.partyType === 'customer' ? customers : suppliers;
  }, [form.partyType, customers, suppliers]);

  const selectedParty = useMemo(() => {
    return parties.find(p => p.id === form.partyId);
  }, [parties, form.partyId]);

  const partyInvoices = useMemo(() => {
    if (!form.partyId) return [];
    if (form.partyType === 'customer') {
      return invoices.filter(i => i.customerId === form.partyId && i.type === 'sales' && i.status !== 'paid');
    }
    return invoices.filter(i => i.supplierId === form.partyId && i.type === 'purchase' && i.status !== 'paid');
  }, [form.partyId, form.partyType, invoices]);

  const filteredPayments = useMemo(() => {
    let filtered = payments;
    if (activeTab === 'receipts') {
      filtered = payments.filter(p => p.type === 'receipt');
    } else if (activeTab === 'payments') {
      filtered = payments.filter(p => p.type === 'payment');
    }
    return filtered.filter(p =>
      p.partyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.reference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [payments, activeTab, searchQuery]);

  const stats = useMemo(() => {
    const totalReceipts = payments.filter(p => p.type === 'receipt' && p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
    const totalPayments = payments.filter(p => p.type === 'payment' && p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
    const pendingReceipts = payments.filter(p => p.type === 'receipt' && p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
    const pendingPayments = payments.filter(p => p.type === 'payment' && p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
    return { totalReceipts, totalPayments, pendingReceipts, pendingPayments };
  }, [payments]);

  const handleOpenModal = (type: 'receipt' | 'payment') => {
    setPaymentType(type);
    setForm({
      partyType: type === 'receipt' ? 'customer' : 'supplier',
      partyId: '',
      amount: 0,
      paymentMethod: 'Bank Transfer',
      reference: '',
      invoiceId: '',
      isAdvance: false,
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleSelectInvoice = (invoiceId: string) => {
    const invoice = invoices.find(i => i.id === invoiceId);
    if (invoice) {
      const paidAmount = getInvoicePaidAmount(invoiceId);
      const pendingAmount = invoice.total - paidAmount;
      setForm({ ...form, invoiceId, amount: pendingAmount > 0 ? pendingAmount : 0 });
    }
  };

  const handleSavePayment = () => {
    if (!form.partyId || form.amount <= 0) {
      toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }

    const party = parties.find(p => p.id === form.partyId);
    const invoice = invoices.find(i => i.id === form.invoiceId);

    const payment: Payment = {
      id: generateId(),
      type: paymentType,
      partyType: form.partyType,
      partyId: form.partyId,
      partyName: party?.name || '',
      date: new Date().toISOString(),
      amount: form.amount,
      paymentMethod: form.paymentMethod,
      reference: form.reference,
      invoiceId: form.invoiceId || undefined,
      invoiceNumber: invoice?.number,
      isAdvance: form.isAdvance,
      notes: form.notes,
      status: 'completed',
    };

    savePayment(payment);
    loadData();
    setIsModalOpen(false);
    toast({
      title: paymentType === 'receipt' ? 'Receipt Recorded' : 'Payment Recorded',
      description: `${formatCurrency(form.amount)} has been recorded.`,
    });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Receipt className="w-5 h-5 text-primary" />
              </div>
              Payments & Receipts
            </h1>
            <p className="text-muted-foreground mt-1">Manage receipts from customers and payments to suppliers</p>
          </motion.div>

          <div className="flex gap-2">
            <Button onClick={() => handleOpenModal('receipt')} className="bg-success hover:bg-success/90">
              <ArrowDownLeft className="w-4 h-4 mr-2" />
              New Receipt
            </Button>
            <Button onClick={() => handleOpenModal('payment')} variant="destructive">
              <ArrowUpRight className="w-4 h-4 mr-2" />
              New Payment
            </Button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-xl p-4 border border-success/20">
            <div className="flex items-center gap-2 mb-2">
              <ArrowDownLeft className="w-5 h-5 text-success" />
              <span className="text-sm text-muted-foreground">Total Receipts</span>
            </div>
            <p className="text-2xl font-bold text-success">{formatCurrency(stats.totalReceipts)}</p>
          </div>
          <div className="bg-gradient-to-br from-destructive/10 to-destructive/5 rounded-xl p-4 border border-destructive/20">
            <div className="flex items-center gap-2 mb-2">
              <ArrowUpRight className="w-5 h-5 text-destructive" />
              <span className="text-sm text-muted-foreground">Total Payments</span>
            </div>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(stats.totalPayments)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5 text-warning" />
              <span className="text-sm text-muted-foreground">Pending Receipts</span>
            </div>
            <p className="text-2xl font-bold text-warning">{formatCurrency(stats.pendingReceipts)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-5 h-5 text-info" />
              <span className="text-sm text-muted-foreground">Pending Payments</span>
            </div>
            <p className="text-2xl font-bold text-info">{formatCurrency(stats.pendingPayments)}</p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <TabsList>
              <TabsTrigger value="all">All ({payments.length})</TabsTrigger>
              <TabsTrigger value="receipts">Receipts ({payments.filter(p => p.type === 'receipt').length})</TabsTrigger>
              <TabsTrigger value="payments">Payments ({payments.filter(p => p.type === 'payment').length})</TabsTrigger>
            </TabsList>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <TabsContent value={activeTab} className="mt-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Party</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Invoice</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Method</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Amount</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <AnimatePresence>
                      {filteredPayments.map((payment, index) => (
                        <motion.tr
                          key={payment.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: index * 0.02 }}
                          className="hover:bg-muted/30"
                        >
                          <td className="p-4">
                            <div className={cn(
                              "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
                              payment.type === 'receipt' ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                            )}>
                              {payment.type === 'receipt' ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                              {payment.type === 'receipt' ? 'Receipt' : 'Payment'}
                            </div>
                          </td>
                          <td className="p-4 text-muted-foreground">{formatDate(payment.date)}</td>
                          <td className="p-4">
                            <div>
                              <p className="font-medium">{payment.partyName}</p>
                              <p className="text-xs text-muted-foreground">{payment.partyType}</p>
                            </div>
                          </td>
                          <td className="p-4">
                            {payment.invoiceNumber ? (
                              <span className="text-sm">{payment.invoiceNumber}</span>
                            ) : (
                              <span className="text-sm text-warning">{payment.isAdvance ? 'Advance' : '-'}</span>
                            )}
                          </td>
                          <td className="p-4 text-muted-foreground">{payment.paymentMethod}</td>
                          <td className="p-4 text-right">
                            <span className={cn(
                              "font-bold",
                              payment.type === 'receipt' ? "text-success" : "text-destructive"
                            )}>
                              {payment.type === 'receipt' ? '+' : '-'}{formatCurrency(payment.amount)}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <span className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium",
                              payment.status === 'completed' ? "bg-success/10 text-success" :
                              payment.status === 'pending' ? "bg-warning/10 text-warning" :
                              "bg-destructive/10 text-destructive"
                            )}>
                              {payment.status}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
              {filteredPayments.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">No payments found.</div>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {paymentType === 'receipt' ? (
                  <>
                    <ArrowDownLeft className="w-5 h-5 text-success" />
                    New Receipt
                  </>
                ) : (
                  <>
                    <ArrowUpRight className="w-5 h-5 text-destructive" />
                    New Payment
                  </>
                )}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>{paymentType === 'receipt' ? 'Customer' : 'Supplier'}</Label>
                <Select
                  value={form.partyId}
                  onValueChange={(value) => setForm({ ...form, partyId: value, invoiceId: '' })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={`Select ${form.partyType}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {parties.map(p => (
                      <SelectItem key={p.id} value={p.id}>
                        <div className="flex items-center justify-between w-full">
                          <span>{p.name}</span>
                          <span className="text-muted-foreground text-xs ml-2">
                            Outstanding: {formatCurrency(p.outstanding)}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedParty && (
                  <p className="text-xs text-muted-foreground">
                    Outstanding: <span className="font-medium text-warning">{formatCurrency(selectedParty.outstanding)}</span>
                    {form.partyType === 'supplier' && 'advanceBalance' in selectedParty && (
                      <> | Advance: <span className="font-medium text-success">{formatCurrency((selectedParty as any).advanceBalance || 0)}</span></>
                    )}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={form.isAdvance}
                  onCheckedChange={(checked) => setForm({ ...form, isAdvance: checked, invoiceId: '' })}
                />
                <Label>Advance Payment</Label>
              </div>

              {!form.isAdvance && partyInvoices.length > 0 && (
                <div className="space-y-2">
                  <Label>Against Invoice</Label>
                  <Select value={form.invoiceId} onValueChange={handleSelectInvoice}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select invoice (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {partyInvoices.map(inv => {
                        const paidAmount = getInvoicePaidAmount(inv.id);
                        const pending = inv.total - paidAmount;
                        return (
                          <SelectItem key={inv.id} value={inv.id}>
                            <div className="flex items-center justify-between w-full">
                              <span>{inv.number}</span>
                              <span className="text-muted-foreground text-xs ml-2">
                                Pending: {formatCurrency(pending)}
                              </span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Amount</Label>
                <Input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select value={form.paymentMethod} onValueChange={(value) => setForm({ ...form, paymentMethod: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                    <SelectItem value="Check">Check</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Reference</Label>
                <Input
                  value={form.reference}
                  onChange={(e) => setForm({ ...form, reference: e.target.value })}
                  placeholder="Transaction ID, Check number, etc."
                />
              </div>

              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional notes..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button
                onClick={handleSavePayment}
                className={paymentType === 'receipt' ? 'bg-success hover:bg-success/90' : ''}
                variant={paymentType === 'payment' ? 'destructive' : 'default'}
              >
                Record {paymentType === 'receipt' ? 'Receipt' : 'Payment'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
