import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Bell, Send, Calendar, Mail, MessageSquare, Filter, Check, Clock } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getInvoices, getCustomers, generateId, formatCurrency, formatDate, initializeSampleData } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface PaymentReminder {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  dueDate: string;
  amount: number;
  outstanding: number;
  reminderDate: string;
  sentDate?: string;
  status: 'pending' | 'sent' | 'acknowledged';
  reminderType: 'email' | 'sms' | 'both';
  message: string;
  daysOverdue: number;
}

const STORAGE_KEY = 'erp_payment_reminders';

function getPaymentReminders(): PaymentReminder[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function savePaymentReminder(reminder: PaymentReminder): void {
  const reminders = getPaymentReminders();
  const index = reminders.findIndex(r => r.id === reminder.id);
  if (index >= 0) reminders[index] = reminder;
  else reminders.push(reminder);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
}

export default function PaymentReminders() {
  const [reminders, setReminders] = useState<PaymentReminder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    invoiceId: '',
    reminderType: 'email' as 'email' | 'sms' | 'both',
    reminderDate: new Date().toISOString().split('T')[0],
    message: '',
  });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => setReminders(getPaymentReminders());

  const unpaidInvoices = useMemo(() => {
    return getInvoices().filter(i => i.type === 'sales' && i.status !== 'paid' && i.status !== 'cancelled');
  }, []);
  const customers = useMemo(() => getCustomers(), []);

  const filteredReminders = useMemo(() => {
    return reminders
      .filter(r => statusFilter === 'all' || r.status === statusFilter)
      .filter(r => r.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) || r.customerName.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [reminders, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: reminders.length,
    pending: reminders.filter(r => r.status === 'pending').length,
    sent: reminders.filter(r => r.status === 'sent').length,
    totalOutstanding: reminders.reduce((sum, r) => sum + r.outstanding, 0),
  }), [reminders]);

  const handleInvoiceSelect = (invoiceId: string) => {
    const invoice = unpaidInvoices.find(i => i.id === invoiceId);
    if (invoice) {
      const customer = customers.find(c => c.id === invoice.customerId);
      const daysOverdue = Math.max(0, Math.floor((Date.now() - new Date(invoice.dueDate).getTime()) / (1000 * 60 * 60 * 24)));
      const defaultMessage = `Dear ${customer?.name || invoice.customer},\n\nThis is a friendly reminder that invoice ${invoice.invoiceNumber} for ${formatCurrency(invoice.total - (invoice.paidAmount || 0))} was due on ${formatDate(invoice.dueDate)}${daysOverdue > 0 ? ` and is now ${daysOverdue} days overdue` : ''}.\n\nPlease arrange payment at your earliest convenience.\n\nThank you for your business.`;
      setForm({
        ...form,
        invoiceId,
        message: defaultMessage,
      });
    }
  };

  const handleSave = () => {
    const invoice = unpaidInvoices.find(i => i.id === form.invoiceId);
    if (!invoice) {
      toast({ title: 'Error', description: 'Please select an invoice.', variant: 'destructive' });
      return;
    }
    const customer = customers.find(c => c.id === invoice.customerId);
    const daysOverdue = Math.max(0, Math.floor((Date.now() - new Date(invoice.dueDate).getTime()) / (1000 * 60 * 60 * 24)));
    const reminder: PaymentReminder = {
      id: generateId(),
      invoiceId: form.invoiceId,
      invoiceNumber: invoice.invoiceNumber,
      customerId: invoice.customerId || '',
      customerName: invoice.customer || '',
      customerEmail: customer?.email || '',
      customerPhone: customer?.phone || '',
      dueDate: invoice.dueDate,
      amount: invoice.total,
      outstanding: invoice.total - (invoice.paidAmount || 0),
      reminderDate: form.reminderDate,
      status: 'pending',
      reminderType: form.reminderType,
      message: form.message,
      daysOverdue,
    };
    savePaymentReminder(reminder);
    loadData();
    setIsModalOpen(false);
    setForm({ invoiceId: '', reminderType: 'email', reminderDate: new Date().toISOString().split('T')[0], message: '' });
    toast({ title: 'Reminder Created', description: 'Payment reminder has been scheduled.' });
  };

  const handleSendReminder = (id: string) => {
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;
    savePaymentReminder({ ...reminder, status: 'sent', sentDate: new Date().toISOString() });
    loadData();
    toast({ title: 'Reminder Sent', description: `${reminder.reminderType === 'email' ? 'Email' : reminder.reminderType === 'sms' ? 'SMS' : 'Email & SMS'} reminder sent to ${reminder.customerName}.` });
  };

  const handleMarkAcknowledged = (id: string) => {
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;
    savePaymentReminder({ ...reminder, status: 'acknowledged' });
    loadData();
    toast({ title: 'Status Updated' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'acknowledged': return 'bg-success/10 text-success';
      case 'sent': return 'bg-info/10 text-info';
      case 'pending': return 'bg-warning/10 text-warning';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                <Bell className="w-5 h-5 text-yellow-500" />
              </div>
              Payment Reminders
            </h1>
            <p className="text-muted-foreground mt-1">Send reminders for outstanding payments</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Create Reminder</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Reminders</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Sent</p>
            <p className="text-2xl font-bold text-info">{stats.sent}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Outstanding Amount</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(stats.totalOutstanding)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search reminders..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="acknowledged">Acknowledged</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <AnimatePresence>
            {filteredReminders.map((reminder, index) => (
              <motion.div key={reminder.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }} className="bg-card rounded-xl border border-border p-5">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
                  <div className="flex items-start gap-4">
                    <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", reminder.daysOverdue > 30 ? "bg-destructive/10" : reminder.daysOverdue > 0 ? "bg-warning/10" : "bg-info/10")}>
                      <Bell className={cn("w-6 h-6", reminder.daysOverdue > 30 ? "text-destructive" : reminder.daysOverdue > 0 ? "text-warning" : "text-info")} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{reminder.invoiceNumber}</p>
                        <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium capitalize", getStatusColor(reminder.status))}>{reminder.status}</span>
                        {reminder.daysOverdue > 0 && <span className="px-2 py-0.5 rounded-full text-xs bg-destructive/10 text-destructive">{reminder.daysOverdue} days overdue</span>}
                      </div>
                      <p className="text-sm text-muted-foreground">{reminder.customerName}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Due: {formatDate(reminder.dueDate)}</span>
                        <span className="flex items-center gap-1">{reminder.reminderType === 'email' ? <Mail className="w-3 h-3" /> : reminder.reminderType === 'sms' ? <MessageSquare className="w-3 h-3" /> : <><Mail className="w-3 h-3" /><MessageSquare className="w-3 h-3" /></>}{reminder.reminderType}</span>
                        {reminder.sentDate && <span className="flex items-center gap-1"><Send className="w-3 h-3" />Sent: {formatDate(reminder.sentDate)}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Outstanding</p>
                      <p className="text-lg font-bold text-destructive">{formatCurrency(reminder.outstanding)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {reminder.status === 'pending' && (
                        <Button size="sm" onClick={() => handleSendReminder(reminder.id)}><Send className="w-4 h-4 mr-1" />Send</Button>
                      )}
                      {reminder.status === 'sent' && (
                        <Button variant="outline" size="sm" onClick={() => handleMarkAcknowledged(reminder.id)}><Check className="w-4 h-4 mr-1" />Acknowledged</Button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filteredReminders.length === 0 && <div className="text-center py-8 text-muted-foreground">No payment reminders found.</div>}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>Create Payment Reminder</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Select Invoice</Label>
                <Select value={form.invoiceId} onValueChange={handleInvoiceSelect}>
                  <SelectTrigger><SelectValue placeholder="Select unpaid invoice" /></SelectTrigger>
                  <SelectContent>
                    {unpaidInvoices.map(inv => {
                      const daysOverdue = Math.max(0, Math.floor((Date.now() - new Date(inv.dueDate).getTime()) / (1000 * 60 * 60 * 24)));
                      return (
                        <SelectItem key={inv.id} value={inv.id}>
                          {inv.invoiceNumber} - {inv.customer} - {formatCurrency(inv.total - (inv.paidAmount || 0))} {daysOverdue > 0 ? `(${daysOverdue} days overdue)` : ''}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Reminder Type</Label>
                  <Select value={form.reminderType} onValueChange={(v: 'email' | 'sms' | 'both') => setForm({ ...form, reminderType: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="both">Email & SMS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Reminder Date</Label>
                  <Input type="date" value={form.reminderDate} onChange={(e) => setForm({ ...form, reminderDate: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={6} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>Create Reminder</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
