import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Clock, Edit, Trash2, Check, Calendar, Percent } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getPaymentTerms, savePaymentTerm, deletePaymentTerm, getCustomers, getSuppliers, generateId, initializeSampleData, PaymentTerm } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function PaymentTermsManagement() {
  const [terms, setTerms] = useState<PaymentTerm[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTerm, setEditingTerm] = useState<PaymentTerm | null>(null);
  const [form, setForm] = useState({
    name: '',
    days: 0,
    discountPercent: 0,
    discountDays: 0,
    description: '',
    isDefault: false,
  });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  
  const loadData = () => {
    const existingTerms = getPaymentTerms();
    if (existingTerms.length === 0) {
      // Initialize default payment terms
      const defaults: PaymentTerm[] = [
        { id: '1', name: 'Net 30', days: 30, description: 'Payment due within 30 days', isDefault: true },
        { id: '2', name: 'Net 15', days: 15, description: 'Payment due within 15 days' },
        { id: '3', name: 'Net 45', days: 45, description: 'Payment due within 45 days' },
        { id: '4', name: 'Net 60', days: 60, description: 'Payment due within 60 days' },
        { id: '5', name: 'Due on Receipt', days: 0, description: 'Payment due immediately upon receipt' },
        { id: '6', name: '2/10 Net 30', days: 30, discountPercent: 2, discountDays: 10, description: '2% discount if paid within 10 days, otherwise net 30' },
        { id: '7', name: '1/15 Net 45', days: 45, discountPercent: 1, discountDays: 15, description: '1% discount if paid within 15 days, otherwise net 45' },
        { id: '8', name: 'COD', days: 0, description: 'Cash on Delivery' },
      ];
      defaults.forEach(t => savePaymentTerm(t));
      setTerms(defaults);
    } else {
      setTerms(existingTerms);
    }
  };

  const customers = useMemo(() => getCustomers(), []);
  const suppliers = useMemo(() => getSuppliers(), []);

  const filteredTerms = useMemo(() => {
    return terms.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [terms, searchQuery]);

  const getUsageCount = (termId: string) => {
    const customerCount = customers.filter(c => c.paymentTermsId === termId).length;
    const supplierCount = suppliers.filter(s => s.paymentTermsId === termId).length;
    return customerCount + supplierCount;
  };

  const handleOpenModal = (term?: PaymentTerm) => {
    if (term) {
      setEditingTerm(term);
      setForm({
        name: term.name,
        days: term.days,
        discountPercent: term.discountPercent || 0,
        discountDays: term.discountDays || 0,
        description: term.description || '',
        isDefault: term.isDefault || false,
      });
    } else {
      setEditingTerm(null);
      setForm({ name: '', days: 0, discountPercent: 0, discountDays: 0, description: '', isDefault: false });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name) {
      toast({ title: 'Error', description: 'Please enter term name.', variant: 'destructive' });
      return;
    }

    // If setting as default, remove default from others
    if (form.isDefault) {
      terms.forEach(t => {
        if (t.isDefault && t.id !== editingTerm?.id) {
          savePaymentTerm({ ...t, isDefault: false });
        }
      });
    }

    const term: PaymentTerm = {
      id: editingTerm?.id || generateId(),
      name: form.name,
      days: form.days,
      discountPercent: form.discountPercent || undefined,
      discountDays: form.discountDays || undefined,
      description: form.description || undefined,
      isDefault: form.isDefault,
    };

    savePaymentTerm(term);
    loadData();
    setIsModalOpen(false);
    toast({ title: editingTerm ? 'Term Updated' : 'Term Created', description: `${term.name} has been ${editingTerm ? 'updated' : 'created'}.` });
  };

  const handleDelete = (id: string) => {
    const term = terms.find(t => t.id === id);
    if (term?.isDefault) {
      toast({ title: 'Cannot Delete', description: 'Cannot delete default payment term.', variant: 'destructive' });
      return;
    }
    const usage = getUsageCount(id);
    if (usage > 0) {
      toast({ title: 'Cannot Delete', description: `This term is used by ${usage} parties.`, variant: 'destructive' });
      return;
    }
    deletePaymentTerm(id);
    loadData();
    toast({ title: 'Term Deleted' });
  };

  const handleSetDefault = (id: string) => {
    terms.forEach(t => {
      savePaymentTerm({ ...t, isDefault: t.id === id });
    });
    loadData();
    toast({ title: 'Default Updated' });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-info" />
              </div>
              Payment Terms Management
            </h1>
            <p className="text-muted-foreground mt-1">Configure payment terms for customers and suppliers</p>
          </motion.div>
          <Button onClick={() => handleOpenModal()}><Plus className="w-4 h-4 mr-2" />Add Payment Term</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Terms</p>
            <p className="text-2xl font-bold">{terms.length}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">With Discount</p>
            <p className="text-2xl font-bold text-success">{terms.filter(t => t.discountPercent && t.discountPercent > 0).length}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Customers Using</p>
            <p className="text-2xl font-bold text-info">{customers.filter(c => c.paymentTermsId).length}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">Suppliers Using</p>
            <p className="text-2xl font-bold text-primary">{suppliers.filter(s => s.paymentTermsId).length}</p>
          </div>
        </motion.div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search terms..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filteredTerms.map((term, idx) => (
              <motion.div key={term.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} className={cn("bg-card rounded-xl border p-5", term.isDefault ? "border-primary" : "border-border")}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", term.isDefault ? "bg-primary/10" : "bg-info/10")}>
                      <Clock className={cn("w-5 h-5", term.isDefault ? "text-primary" : "text-info")} />
                    </div>
                    <div>
                      <h4 className="font-semibold flex items-center gap-2">
                        {term.name}
                        {term.isDefault && <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">Default</span>}
                      </h4>
                      <p className="text-xs text-muted-foreground">{getUsageCount(term.id)} parties</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-lg font-bold">{term.days}</span>
                    <span className="text-sm text-muted-foreground">days</span>
                  </div>
                  
                  {term.discountPercent && term.discountPercent > 0 && (
                    <div className="flex items-center gap-2 p-2 bg-success/10 rounded-lg">
                      <Percent className="w-4 h-4 text-success" />
                      <span className="text-sm">
                        <span className="font-bold text-success">{term.discountPercent}%</span> discount if paid within{' '}
                        <span className="font-bold">{term.discountDays}</span> days
                      </span>
                    </div>
                  )}
                  
                  {term.description && (
                    <p className="text-sm text-muted-foreground">{term.description}</p>
                  )}
                </div>
                
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
                  <Button variant="outline" size="sm" onClick={() => handleOpenModal(term)} className="flex-1">
                    <Edit className="w-4 h-4 mr-1" />Edit
                  </Button>
                  {!term.isDefault && (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => handleSetDefault(term.id)}>
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(term.id)} className="text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredTerms.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">No payment terms found.</div>
        )}

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTerm ? 'Edit Payment Term' : 'Create Payment Term'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Term Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Net 30, 2/10 Net 30" />
              </div>
              <div className="space-y-2">
                <Label>Payment Days</Label>
                <Input type="number" value={form.days} onChange={(e) => setForm({ ...form, days: Number(e.target.value) })} placeholder="Number of days until payment is due" />
              </div>
              <div className="p-4 bg-muted/30 rounded-lg space-y-4">
                <h4 className="font-medium text-sm">Early Payment Discount (Optional)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Discount %</Label>
                    <Input type="number" step="0.1" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label>If Paid Within (Days)</Label>
                    <Input type="number" value={form.discountDays} onChange={(e) => setForm({ ...form, discountDays: Number(e.target.value) })} />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description of the payment term..." />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="isDefault" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="rounded" />
                <Label htmlFor="isDefault" className="cursor-pointer">Set as default payment term</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>{editingTerm ? 'Update' : 'Create'} Term</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
