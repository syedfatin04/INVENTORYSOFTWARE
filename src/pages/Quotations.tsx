import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  FileText,
  Calendar,
  Filter,
  Edit,
  Trash2,
  Copy,
  Send,
  CheckCircle,
  User,
  FileDown,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { formatCurrency, formatDate, generateId, getCustomers } from '@/lib/localStorage';
import { generateQuotationPDF, QuotationData } from '@/lib/pdfGenerator';
import { cn } from '@/lib/utils';

interface Quotation {
  id: string;
  quoteNumber: string;
  customer: string;
  date: string;
  validUntil: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
}

const initialQuotations: Quotation[] = [
  { id: '1', quoteNumber: 'QT-001', customer: 'Acme Corporation', date: '2026-01-15', validUntil: '2026-02-15', items: [{ name: 'Consulting Service', quantity: 40, price: 150 }], total: 6000, status: 'sent' },
  { id: '2', quoteNumber: 'QT-002', customer: 'TechStart Inc', date: '2026-01-14', validUntil: '2026-02-14', items: [{ name: 'Software License', quantity: 10, price: 500 }], total: 5000, status: 'accepted' },
  { id: '3', quoteNumber: 'QT-003', customer: 'Global Retail', date: '2026-01-10', validUntil: '2026-01-25', items: [{ name: 'Hardware Bundle', quantity: 5, price: 1200 }], total: 6000, status: 'draft' },
  { id: '4', quoteNumber: 'QT-004', customer: 'Local Shop', date: '2026-01-05', validUntil: '2026-01-20', items: [{ name: 'Support Package', quantity: 1, price: 2500 }], total: 2500, status: 'rejected' },
];

export default function Quotations() {
  const [quotations, setQuotations] = useState<Quotation[]>(initialQuotations);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);

  const customers = getCustomers();

  const [formData, setFormData] = useState({
    customer: '',
    date: new Date().toISOString().split('T')[0],
    validUntil: '',
    items: [{ name: '', quantity: 1, price: 0 }],
  });

  const filteredQuotations = useMemo(() => {
    return quotations.filter(q => {
      const matchesSearch = q.quoteNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.customer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || q.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [quotations, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: quotations.length,
    pending: quotations.filter(q => q.status === 'sent').length,
    accepted: quotations.filter(q => q.status === 'accepted').length,
    conversionRate: Math.round((quotations.filter(q => q.status === 'accepted').length / quotations.length) * 100) || 0,
  }), [quotations]);

  const handleOpenModal = (quotation?: Quotation) => {
    if (quotation) {
      setEditingQuotation(quotation);
      setFormData({
        customer: quotation.customer,
        date: quotation.date,
        validUntil: quotation.validUntil,
        items: quotation.items,
      });
    } else {
      setEditingQuotation(null);
      setFormData({
        customer: '',
        date: new Date().toISOString().split('T')[0],
        validUntil: '',
        items: [{ name: '', quantity: 1, price: 0 }],
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const total = formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    
    if (editingQuotation) {
      setQuotations(quotations.map(q => q.id === editingQuotation.id ? { ...q, ...formData, total } : q));
      toast({ title: 'Quotation Updated', description: 'Quotation has been updated.' });
    } else {
      const newQuotation: Quotation = {
        id: generateId(),
        quoteNumber: `QT-${String(quotations.length + 1).padStart(3, '0')}`,
        ...formData,
        total,
        status: 'draft',
      };
      setQuotations([newQuotation, ...quotations]);
      toast({ title: 'Quotation Created', description: 'New quotation has been created.' });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setQuotations(quotations.filter(q => q.id !== id));
    toast({ title: 'Quotation Deleted', description: 'Quotation has been removed.' });
  };

  const handleStatusChange = (id: string, status: Quotation['status']) => {
    setQuotations(quotations.map(q => q.id === id ? { ...q, status } : q));
    toast({ title: 'Status Updated', description: `Quotation status changed to ${status}.` });
  };

  const handleDuplicate = (quotation: Quotation) => {
    const newQuotation: Quotation = {
      ...quotation,
      id: generateId(),
      quoteNumber: `QT-${String(quotations.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      status: 'draft',
    };
    setQuotations([newQuotation, ...quotations]);
    toast({ title: 'Quotation Duplicated', description: 'A copy of quotation has been created.' });
  };

  const handleDownloadPDF = async (quotation: Quotation) => {
    try {
      const quotationData: QuotationData = {
        quoteNumber: quotation.quoteNumber,
        date: quotation.date,
        validUntil: quotation.validUntil,
        customer: quotation.customer,
        items: quotation.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.quantity * item.price
        })),
        subtotal: quotation.items.reduce((sum, item) => sum + (item.quantity * item.price), 0),
        tax: 0, // You can calculate tax if needed
        total: quotation.total,
        status: quotation.status,
      };
      
      await generateQuotationPDF(quotationData);
      toast({ title: 'PDF Generated', description: 'Quotation PDF downloaded successfully' });
    } catch (error) {
      toast({ 
        title: 'Error', 
        description: 'Failed to generate PDF',
        variant: 'destructive'
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-muted text-muted-foreground';
      case 'sent': return 'bg-info/10 text-info';
      case 'accepted': return 'bg-success/10 text-success';
      case 'rejected': return 'bg-destructive/10 text-destructive';
      case 'expired': return 'bg-warning/10 text-warning';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const addItem = () => {
    setFormData({ ...formData, items: [...formData.items, { name: '', quantity: 1, price: 0 }] });
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const removeItem = (index: number) => {
    setFormData({ ...formData, items: formData.items.filter((_, i) => i !== index) });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              Quotations
            </h1>
            <p className="text-muted-foreground mt-1">Create and manage price quotations for customers</p>
          </motion.div>
          
          <Button type="button" onClick={() => handleOpenModal()}>
            <Plus className="w-4 h-4 mr-2" />
            New Quotation
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Quotations</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Pending Response</p>
            <p className="text-2xl font-bold text-info">{stats.pending}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Accepted</p>
            <p className="text-2xl font-bold text-success">{stats.accepted}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Conversion Rate</p>
            <p className="text-2xl font-bold text-foreground">{stats.conversionRate}%</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search quotations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          <AnimatePresence>
            {filteredQuotations.map((quotation, index) => (
              <motion.div
                key={quotation.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.03 }}
                className="bg-card rounded-xl border border-border p-5 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground">{quotation.quoteNumber}</p>
                        <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium capitalize', getStatusColor(quotation.status))}>
                          {quotation.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {quotation.customer}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Valid until {formatDate(quotation.validUntil)}
                    </span>
                    <span className="font-bold text-lg text-foreground">{formatCurrency(quotation.total)}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    {quotation.status === 'draft' && (
                      <Button type="button" variant="outline" size="sm" onClick={() => handleStatusChange(quotation.id, 'sent')}>
                        <Send className="w-4 h-4 mr-1" />
                        Send
                      </Button>
                    )}
                    {quotation.status === 'sent' && (
                      <Button type="button" variant="outline" size="sm" className="text-success" onClick={() => handleStatusChange(quotation.id, 'accepted')}>
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Accept
                      </Button>
                    )}
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDownloadPDF(quotation)} title="Download PDF">
                      <FileDown className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDuplicate(quotation)}>
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenModal(quotation)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(quotation.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingQuotation ? 'Edit Quotation' : 'Create Quotation'}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Customer</Label>
                  <Select value={formData.customer} onValueChange={(v) => setFormData({ ...formData, customer: v })}>
                    <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                    <SelectContent>
                      {customers.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Quote Date</Label>
                  <Input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Valid Until</Label>
                <Input type="date" value={formData.validUntil} onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })} />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addItem}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Item
                  </Button>
                </div>
                {formData.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-4 gap-2">
                    <Input
                      placeholder="Item/Service"
                      value={item.name}
                      onChange={(e) => updateItem(index, 'name', e.target.value)}
                      className="col-span-2"
                    />
                    <Input
                      type="number"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                    />
                    <div className="flex gap-1">
                      <Input
                        type="number"
                        placeholder="Price"
                        value={item.price}
                        onChange={(e) => updateItem(index, 'price', Number(e.target.value))}
                      />
                      {formData.items.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                <p className="text-right font-bold">
                  Total: {formatCurrency(formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0))}
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="button" onClick={handleSave}>{editingQuotation ? 'Update' : 'Create'} Quotation</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
