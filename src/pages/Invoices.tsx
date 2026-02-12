import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Download,
  Trash2,
  Edit,
  FileText,
  Send,
  CheckCircle,
  AlertCircle,
  Printer,
  Share2,
  MessageCircle,
  Mail,
  Phone,
  QrCode,
  Settings,
  Eye,
  FileDown,
  Copy,
  CreditCard,
  Receipt,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { generateInvoicePDF, InvoiceData } from '@/lib/pdfGenerator';
import {
  getInvoices,
  saveInvoice,
  deleteInvoice,
  getCustomers,
  getInventory,
  formatCurrency,
  formatDate,
  generateId,
  Invoice,
  InvoiceItem,
  TaxBreakdown,
  getHSNCodes,
  getSACCodes,
  getInvoiceTemplates,
  getCurrencies,
  getCompanySettings,
  calculateGST,
  calculateVAT,
  generateInvoiceNumber,
  getCustomerPrice,
  initializeSampleData,
} from '@/lib/localStorage';
import { cn } from '@/lib/utils';
import { exportToCSV } from '@/lib/export';

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    initializeSampleData();
    return getInvoices();
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  
  const customers = getCustomers();
  const inventory = getInventory();
  const hsnCodes = getHSNCodes();
  const sacCodes = getSACCodes();
  const templates = getInvoiceTemplates();
  const currencies = getCurrencies();
  const companySettings = getCompanySettings();

  const [formData, setFormData] = useState<{
    type: Invoice['type'];
    customer: string;
    customerId: string;
    dueDate: string;
    items: InvoiceItem[];
    notes: string;
    terms: string;
    currency: string;
    taxMode: 'gst_intra' | 'gst_inter' | 'vat' | 'none';
    discount: number;
    discountType: 'percentage' | 'fixed';
    templateId: string;
  }>({
    type: 'sales',
    customer: customers[0]?.name || '',
    customerId: customers[0]?.id || '',
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [],
    notes: '',
    terms: 'Payment due within 30 days.',
    currency: 'AED',
    taxMode: 'gst_intra',
    discount: 0,
    discountType: 'percentage',
    templateId: templates[0]?.id || '',
  });

  const [barcodeInput, setBarcodeInput] = useState('');

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const matchesSearch = 
        inv.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.customer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
      const matchesType = typeFilter === 'All' || inv.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [invoices, searchQuery, statusFilter, typeFilter]);

  const stats = useMemo(() => {
    const salesInvoices = invoices.filter(i => i.type === 'sales' || i.type === 'proforma');
    const total = salesInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const paid = salesInvoices.filter(i => i.status === 'paid').reduce((sum, inv) => sum + inv.total, 0);
    const pending = salesInvoices.filter(i => i.status === 'sent' || i.status === 'draft').reduce((sum, inv) => sum + inv.total, 0);
    const overdue = salesInvoices.filter(i => i.status === 'overdue').reduce((sum, inv) => sum + inv.total, 0);
    return { total, paid, pending, overdue };
  }, [invoices]);

  const handleOpenModal = (invoice?: Invoice, type?: Invoice['type']) => {
    if (invoice) {
      setEditingInvoice(invoice);
      setFormData({
        type: invoice.type,
        customer: invoice.customer,
        customerId: invoice.customerId || '',
        dueDate: invoice.dueDate.split('T')[0],
        items: invoice.items,
        notes: invoice.notes || '',
        terms: invoice.terms || '',
        currency: invoice.currency,
        taxMode: 'gst_intra',
        discount: invoice.discount,
        discountType: invoice.discountType,
        templateId: invoice.templateId || templates[0]?.id || '',
      });
      } else {
        setEditingInvoice(null);
        setFormData({
          type: type || 'sales',
          customer: customers[0]?.name || '',
          customerId: customers[0]?.id || '',
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          items: [createEmptyItem()],
          notes: '',
          terms: 'Payment due within 30 days.',
          currency: 'AED',
          taxMode: 'gst_intra',
          discount: 0,
          discountType: 'percentage',
          templateId: templates[0]?.id || '',
        });
      }
    setIsModalOpen(true);
  };

  const createEmptyItem = (): InvoiceItem => ({
    id: generateId(),
    name: '',
    description: '',
    hsnCode: '',
    sacCode: '',
    quantity: 1,
    unit: 'piece',
    price: 0,
    discount: 0,
    discountType: 'percentage',
    taxType: 'gst',
    taxRate: 18,
    cgst: 0,
    sgst: 0,
    igst: 0,
    vat: 0,
    total: 0,
  });

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, createEmptyItem()],
    });
  };

  const handleBarcodeInput = (barcode: string) => {
    const product = inventory.find(p => p.barcode === barcode);
    if (product) {
      const customerPrice = formData.customerId ? getCustomerPrice(formData.customerId, product.id) : undefined;
      const price = customerPrice || product.price;
      
      const existingIndex = formData.items.findIndex(i => i.barcode === barcode);
      if (existingIndex >= 0) {
        const newItems = [...formData.items];
        newItems[existingIndex].quantity += 1;
        recalculateItem(newItems, existingIndex);
        setFormData({ ...formData, items: newItems });
      } else {
        const newItem: InvoiceItem = {
          id: generateId(),
          name: product.name,
          description: product.description || '',
          hsnCode: product.hsnCode || '',
          sacCode: product.sacCode || '',
          quantity: 1,
          unit: product.unit,
          price: price,
          discount: 0,
          discountType: 'percentage',
          taxType: product.taxType || 'gst',
          taxRate: product.taxRate || 18,
          cgst: 0,
          sgst: 0,
          igst: 0,
          vat: 0,
          total: 0,
          barcode: product.barcode,
        };
        const newItems = [...formData.items, newItem];
        recalculateItem(newItems, newItems.length - 1);
        setFormData({ ...formData, items: newItems });
      }
      setBarcodeInput('');
      toast({ title: 'Item Added', description: `${product.name} added to invoice.` });
    } else {
      toast({ title: 'Not Found', description: 'Product with this barcode not found.', variant: 'destructive' });
    }
  };

  const recalculateItem = (items: InvoiceItem[], index: number) => {
    const item = items[index];
    let subtotal = item.quantity * item.price;
    
    if (item.discount > 0) {
      if (item.discountType === 'percentage') {
        subtotal = subtotal * (1 - item.discount / 100);
      } else {
        subtotal = subtotal - item.discount;
      }
    }
    
    if (item.taxType === 'gst') {
      if (formData.taxMode === 'gst_inter') {
        item.igst = (subtotal * item.taxRate) / 100;
        item.cgst = 0;
        item.sgst = 0;
      } else {
        item.cgst = (subtotal * item.taxRate) / 200;
        item.sgst = (subtotal * item.taxRate) / 200;
        item.igst = 0;
      }
      item.vat = 0;
    } else if (item.taxType === 'vat') {
      item.vat = (subtotal * item.taxRate) / 100;
      item.cgst = 0;
      item.sgst = 0;
      item.igst = 0;
    } else {
      item.cgst = 0;
      item.sgst = 0;
      item.igst = 0;
      item.vat = 0;
    }
    
    item.total = subtotal + item.cgst + item.sgst + item.igst + item.vat;
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...formData.items];
    (newItems[index] as any)[field] = value;
    
    if (field === 'name') {
      const product = inventory.find(p => p.name === value);
      if (product) {
        const customerPrice = formData.customerId ? getCustomerPrice(formData.customerId, product.id) : undefined;
        newItems[index].price = customerPrice || product.price;
        newItems[index].hsnCode = product.hsnCode || '';
        newItems[index].taxRate = product.taxRate || 18;
        newItems[index].taxType = product.taxType || 'gst';
        newItems[index].unit = product.unit;
        newItems[index].barcode = product.barcode;
      }
    }
    
    recalculateItem(newItems, index);
    setFormData({ ...formData, items: newItems });
  };

  const removeItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const calculateTotals = () => {
    let subtotal = formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    
    let discountAmount = 0;
    if (formData.discount > 0) {
      if (formData.discountType === 'percentage') {
        discountAmount = subtotal * (formData.discount / 100);
      } else {
        discountAmount = formData.discount;
      }
    }
    
    const afterDiscount = subtotal - discountAmount;
    
    const taxDetails: TaxBreakdown = {
      cgst: formData.items.reduce((sum, item) => sum + item.cgst, 0),
      sgst: formData.items.reduce((sum, item) => sum + item.sgst, 0),
      igst: formData.items.reduce((sum, item) => sum + item.igst, 0),
      vat: formData.items.reduce((sum, item) => sum + item.vat, 0),
      total: 0,
    };
    taxDetails.total = taxDetails.cgst + taxDetails.sgst + taxDetails.igst + taxDetails.vat;
    
    const total = formData.items.reduce((sum, item) => sum + item.total, 0);
    
    return { subtotal, discountAmount, taxDetails, total };
  };

  const handleSave = () => {
    const { subtotal, discountAmount, taxDetails, total } = calculateTotals();
    const invNumber = editingInvoice?.number || generateInvoiceNumber(formData.type);
    const currency = currencies.find(c => c.code === formData.currency);
    
    const newInvoice: Invoice = {
      id: editingInvoice?.id || generateId(),
      number: invNumber,
      type: formData.type,
      customer: formData.customer,
      customerId: formData.customerId,
      date: editingInvoice?.date || new Date().toISOString(),
      dueDate: new Date(formData.dueDate).toISOString(),
      items: formData.items,
      subtotal,
      discount: formData.discount,
      discountType: formData.discountType,
      taxDetails,
      total,
      status: editingInvoice?.status || 'draft',
      notes: formData.notes,
      terms: formData.terms,
      currency: formData.currency,
      exchangeRate: currency?.exchangeRate || 1,
      templateId: formData.templateId,
    };
    
    saveInvoice(newInvoice);
    setInvoices(getInvoices());
    setIsModalOpen(false);
    toast({
      title: editingInvoice ? 'Invoice Updated' : 'Invoice Created',
      description: `${formData.type === 'sales' ? 'Invoice' : formData.type === 'proforma' ? 'Proforma' : formData.type === 'credit_note' ? 'Credit Note' : 'Debit Note'} ${invNumber} has been ${editingInvoice ? 'updated' : 'created'}.`,
    });
  };

  const handleUpdateStatus = (id: string, status: Invoice['status']) => {
    const invoice = invoices.find(i => i.id === id);
    if (invoice) {
      saveInvoice({ ...invoice, status });
      setInvoices(getInvoices());
      toast({
        title: 'Status Updated',
        description: `Invoice marked as ${status}.`,
      });
    }
  };

  const handleDelete = (id: string) => {
    deleteInvoice(id);
    setInvoices(getInvoices());
    toast({
      title: 'Invoice Deleted',
      description: 'The invoice has been removed.',
    });
  };

  const handleExport = () => {
    const exportData = filteredInvoices.map(inv => ({
      number: inv.number,
      type: inv.type,
      customer: inv.customer,
      date: inv.date,
      dueDate: inv.dueDate,
      total: inv.total,
      status: inv.status,
    }));
    
    const csv = [
      ['Number', 'Type', 'Customer', 'Date', 'Due Date', 'Total', 'Status'],
      ...exportData.map(inv => [
        inv.number,
        inv.type,
        inv.customer,
        inv.date,
        inv.dueDate,
        inv.total.toString(),
        inv.status,
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'invoices.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Export', description: 'Invoices exported successfully' });
  };

  const handleDownloadPDF = async (invoice: Invoice) => {
    try {
      const invoiceData: InvoiceData = {
        invoiceNumber: invoice.number,
        date: invoice.date,
        dueDate: invoice.dueDate,
        customer: invoice.customer,
        items: invoice.items.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.total
        })),
        subtotal: invoice.subtotal,
        tax: invoice.tax,
        total: invoice.total,
        status: invoice.status,
        notes: invoice.notes,
        terms: invoice.terms
      };
      
      await generateInvoicePDF(invoiceData);
      toast({ title: 'PDF Generated', description: 'Invoice PDF downloaded successfully' });
    } catch (error) {
      toast({ 
        title: 'Error', 
        description: 'Failed to generate PDF',
        variant: 'destructive'
      });
    }
  };

  const handlePreview = (invoice: Invoice) => {
    setPreviewInvoice(invoice);
    setIsPreviewOpen(true);
  };

  const handleShare = (invoice: Invoice) => {
    setPreviewInvoice(invoice);
    setIsShareOpen(true);
  };

  const shareViaWhatsApp = () => {
    if (!previewInvoice) return;
    const message = `Invoice ${previewInvoice.number}\nAmount: ${formatCurrency(previewInvoice.total, previewInvoice.currency)}\nDue: ${formatDate(previewInvoice.dueDate)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
    toast({ title: 'Shared', description: 'Opening WhatsApp...' });
  };

  const shareViaEmail = () => {
    if (!previewInvoice) return;
    const subject = `Invoice ${previewInvoice.number} from ${companySettings.name}`;
    const body = `Dear ${previewInvoice.customer},\n\nPlease find attached invoice ${previewInvoice.number}.\n\nAmount: ${formatCurrency(previewInvoice.total, previewInvoice.currency)}\nDue Date: ${formatDate(previewInvoice.dueDate)}\n\nBest regards,\n${companySettings.name}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    toast({ title: 'Email', description: 'Opening email client...' });
  };

  const shareViaSMS = () => {
    if (!previewInvoice) return;
    const message = `Invoice ${previewInvoice.number} - Amount: ${formatCurrency(previewInvoice.total, previewInvoice.currency)} Due: ${formatDate(previewInvoice.dueDate)}`;
    window.location.href = `sms:?body=${encodeURIComponent(message)}`;
    toast({ title: 'SMS', description: 'Opening SMS...' });
  };

  const printInvoice = () => {
    window.print();
  };

  const duplicateInvoice = (invoice: Invoice) => {
    handleOpenModal(undefined, invoice.type);
    setFormData(prev => ({
      ...prev,
      customer: invoice.customer,
      customerId: invoice.customerId || '',
      items: invoice.items.map(item => ({ ...item, id: generateId() })),
      notes: invoice.notes || '',
      terms: invoice.terms || '',
      currency: invoice.currency,
      discount: invoice.discount,
      discountType: invoice.discountType,
    }));
  };

  const convertToInvoice = (invoice: Invoice) => {
    if (invoice.type !== 'proforma') return;
    
    const newInvoice: Invoice = {
      ...invoice,
      id: generateId(),
      number: generateInvoiceNumber('sales'),
      type: 'sales',
      status: 'draft',
      date: new Date().toISOString(),
      linkedInvoiceId: invoice.id,
    };
    
    saveInvoice(newInvoice);
    setInvoices(getInvoices());
    toast({ title: 'Converted', description: `Proforma converted to Invoice ${newInvoice.number}` });
  };

  const getStatusIcon = (status: Invoice['status']) => {
    switch (status) {
      case 'draft': return <FileText className="w-4 h-4" />;
      case 'sent': return <Send className="w-4 h-4" />;
      case 'paid': return <CheckCircle className="w-4 h-4" />;
      case 'overdue': return <AlertCircle className="w-4 h-4" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusStyles = (status: Invoice['status']) => {
    switch (status) {
      case 'draft': return 'bg-muted text-muted-foreground';
      case 'sent': return 'bg-info/10 text-info';
      case 'paid': return 'bg-success/10 text-success';
      case 'overdue': return 'bg-destructive/10 text-destructive';
      case 'cancelled': return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeLabel = (type: Invoice['type']) => {
    switch (type) {
      case 'sales': return 'Invoice';
      case 'proforma': return 'Proforma';
      case 'credit_note': return 'Credit Note';
      case 'debit_note': return 'Debit Note';
    }
  };

  const getTypeColor = (type: Invoice['type']) => {
    switch (type) {
      case 'sales': return 'bg-primary/10 text-primary';
      case 'proforma': return 'bg-info/10 text-info';
      case 'credit_note': return 'bg-success/10 text-success';
      case 'debit_note': return 'bg-warning/10 text-warning';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">Billing & Invoices</h1>
            <p className="text-sm text-muted-foreground">Create invoices, proforma, credit/debit notes</p>
          </motion.div>
          
<motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2 flex-wrap">
              <Button type="button" variant="outline" size="sm" onClick={handleExport} className="hidden sm:flex">
                <Download className="w-4 h-4 sm:mr-2" />
                <span className="hidden lg:inline">Export</span>
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => handleOpenModal(undefined, 'proforma')} className="flex-1 sm:flex-none">
                <FileText className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Proforma</span>
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => handleOpenModal(undefined, 'credit_note')} className="flex-1 sm:flex-none">
                <CreditCard className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Credit Note</span>
              </Button>
              <Button type="button" onClick={() => handleOpenModal(undefined, 'sales')} className="bg-primary hover:bg-primary/90 flex-1 sm:flex-none">
                <Plus className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">New Invoice</span>
              </Button>
            </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <p className="text-xs sm:text-sm text-muted-foreground">Total Invoiced</p>
            <p className="text-lg sm:text-2xl font-bold">{formatCurrency(stats.total)}</p>
          </div>
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-success/20">
            <p className="text-xs sm:text-sm text-muted-foreground">Paid</p>
            <p className="text-lg sm:text-2xl font-bold text-success">{formatCurrency(stats.paid)}</p>
          </div>
          <div className="bg-gradient-to-br from-info/10 to-info/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-info/20">
            <p className="text-xs sm:text-sm text-muted-foreground">Pending</p>
            <p className="text-lg sm:text-2xl font-bold text-info">{formatCurrency(stats.pending)}</p>
          </div>
          <div className="bg-gradient-to-br from-destructive/10 to-destructive/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-destructive/20">
            <p className="text-xs sm:text-sm text-muted-foreground">Overdue</p>
            <p className="text-lg sm:text-2xl font-bold text-destructive">{formatCurrency(stats.overdue)}</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search invoices..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <div className="flex gap-2">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Types</SelectItem>
                <SelectItem value="sales">Invoice</SelectItem>
                <SelectItem value="proforma">Proforma</SelectItem>
                <SelectItem value="credit_note">Credit Note</SelectItem>
                <SelectItem value="debit_note">Debit Note</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Mobile Card View */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="md:hidden space-y-3">
          <AnimatePresence>
            {filteredInvoices.map((invoice, index) => (
              <motion.div
                key={invoice.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                className="bg-card rounded-lg border border-border p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{invoice.number}</p>
                    <p className="text-sm text-muted-foreground">{invoice.customer}</p>
                  </div>
                  <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getTypeColor(invoice.type))}>
                    {getTypeLabel(invoice.type)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">{formatDate(invoice.date)}</div>
                  <p className="font-semibold">{formatCurrency(invoice.total, invoice.currency)}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className={cn("inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium", getStatusStyles(invoice.status))}>
                    {getStatusIcon(invoice.status)}
                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => handlePreview(invoice)} className="h-8 w-8">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleShare(invoice)} className="h-8 w-8">
                      <Share2 className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleDownloadPDF(invoice)} className="h-8 w-8" title="Download PDF">
                      <FileDown className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleOpenModal(invoice)} className="h-8 w-8">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleDelete(invoice.id)} className="h-8 w-8 text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Desktop Table View */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="hidden md:block bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Number</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
                  <th className="text-left p-4 font-medium text-muted-foreground hidden md:table-cell">Date</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Amount</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence>
                  {filteredInvoices.map((invoice, index) => (
                    <motion.tr key={invoice.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2, delay: index * 0.03 }} className="hover:bg-secondary/30 transition-colors">
                      <td className="p-4">
                        <p className="font-medium text-foreground">{invoice.number}</p>
                      </td>
                      <td className="p-4">
                        <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getTypeColor(invoice.type))}>
                          {getTypeLabel(invoice.type)}
                        </span>
                      </td>
                      <td className="p-4 text-foreground">{invoice.customer}</td>
                      <td className="p-4 text-muted-foreground hidden md:table-cell">{formatDate(invoice.date)}</td>
                      <td className="p-4 text-right font-semibold">{formatCurrency(invoice.total, invoice.currency)}</td>
                      <td className="p-4 text-center">
                        <span className={cn("inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium", getStatusStyles(invoice.status))}>
                          {getStatusIcon(invoice.status)}
                          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-1">
                          <Button type="button" variant="ghost" size="icon" onClick={() => handlePreview(invoice)} className="h-8 w-8" title="Preview">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="icon" onClick={() => handleShare(invoice)} className="h-8 w-8" title="Share">
                            <Share2 className="w-4 h-4" />
                          </Button>
                          {invoice.status === 'draft' && (
                            <Button type="button" variant="ghost" size="icon" onClick={() => handleUpdateStatus(invoice.id, 'sent')} className="h-8 w-8 text-info" title="Send">
                              <Send className="w-4 h-4" />
                            </Button>
                          )}
                          {invoice.status === 'sent' && invoice.type === 'sales' && (
                            <Button type="button" variant="ghost" size="icon" onClick={() => handleUpdateStatus(invoice.id, 'paid')} className="h-8 w-8 text-success" title="Mark Paid">
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          )}
                          {invoice.type === 'proforma' && (
                            <Button type="button" variant="ghost" size="icon" onClick={() => convertToInvoice(invoice)} className="h-8 w-8 text-primary" title="Convert to Invoice">
                              <Receipt className="w-4 h-4" />
                            </Button>
                          )}
                          <Button type="button" variant="ghost" size="icon" onClick={() => duplicateInvoice(invoice)} className="h-8 w-8" title="Duplicate">
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="icon" onClick={() => handleOpenModal(invoice)} className="h-8 w-8">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="icon" onClick={() => handleDelete(invoice.id)} className="h-8 w-8 text-destructive hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {filteredInvoices.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">No invoices found.</div>
          )}
        </motion.div>

        {filteredInvoices.length === 0 && (
          <div className="md:hidden p-8 text-center text-muted-foreground">No invoices found.</div>
        )}

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="w-[95vw] max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingInvoice ? `Edit ${getTypeLabel(formData.type)}` : `Create ${getTypeLabel(formData.type)}`}
              </DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="mb-4">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="items">Items</TabsTrigger>
                <TabsTrigger value="tax">Tax Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Document Type</Label>
                    <Select value={formData.type} onValueChange={(v: Invoice['type']) => setFormData({ ...formData, type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sales">Sales Invoice</SelectItem>
                        <SelectItem value="proforma">Proforma Invoice</SelectItem>
                        <SelectItem value="credit_note">Credit Note</SelectItem>
                        <SelectItem value="debit_note">Debit Note</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={formData.currency} onValueChange={(v) => setFormData({ ...formData, currency: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {currencies.map(c => (
                          <SelectItem key={c.code} value={c.code}>{c.symbol} {c.name} ({c.code})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Customer</Label>
                    <Select value={formData.customer} onValueChange={(v) => {
                      const customer = customers.find(c => c.name === v);
                      setFormData({ ...formData, customer: v, customerId: customer?.id || '' });
                    }}>
                      <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                      <SelectContent>
                        {customers.map(c => (
                          <SelectItem key={c.id} value={c.name}>{c.name} ({c.type})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Due Date</Label>
                    <Input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Template</Label>
                    <Select value={formData.templateId} onValueChange={(v) => setFormData({ ...formData, templateId: v })}>
                      <SelectTrigger><SelectValue placeholder="Select template" /></SelectTrigger>
                      <SelectContent>
                        {templates.map(t => (
                          <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Overall Discount</Label>
                    <div className="flex gap-2">
                      <Input type="number" value={formData.discount} onChange={(e) => setFormData({ ...formData, discount: Number(e.target.value) })} placeholder="0" />
                      <Select value={formData.discountType} onValueChange={(v: 'percentage' | 'fixed') => setFormData({ ...formData, discountType: v })}>
                        <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">%</SelectItem>
                          <SelectItem value="fixed">Fixed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Input value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Additional notes..." />
                </div>
                <div className="space-y-2">
                  <Label>Terms & Conditions</Label>
                  <Input value={formData.terms} onChange={(e) => setFormData({ ...formData, terms: e.target.value })} placeholder="Payment terms..." />
                </div>
              </TabsContent>

              <TabsContent value="items" className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
                  <QrCode className="w-6 h-6 text-muted-foreground" />
                  <div className="flex-1">
                    <Input placeholder="Scan barcode or enter code..." value={barcodeInput} onChange={(e) => setBarcodeInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { handleBarcodeInput(barcodeInput); } }} />
                  </div>
                  <Button type="button" variant="outline" onClick={() => handleBarcodeInput(barcodeInput)}>Add</Button>
                </div>

                <div className="flex items-center justify-between">
                  <Label>Line Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addItem}>
                    <Plus className="w-4 h-4 mr-1" /> Add Item
                  </Button>
                </div>
                
                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                  {formData.items.map((item, index) => (
                    <div key={item.id} className="grid grid-cols-12 gap-2 items-end p-3 bg-muted/20 rounded-lg">
                      <div className="col-span-4">
                        <Label className="text-xs">Product</Label>
                        <Select value={item.name} onValueChange={(v) => updateItem(index, 'name', v)}>
                          <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            {inventory.map(p => (
                              <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-1">
                        <Label className="text-xs">HSN</Label>
                        <Input value={item.hsnCode} onChange={(e) => updateItem(index, 'hsnCode', e.target.value)} placeholder="HSN" />
                      </div>
                      <div className="col-span-1">
                        <Label className="text-xs">Qty</Label>
                        <Input type="number" value={item.quantity} onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))} />
                      </div>
                      <div className="col-span-2">
                        <Label className="text-xs">Price</Label>
                        <Input type="number" step="0.01" value={item.price} onChange={(e) => updateItem(index, 'price', Number(e.target.value))} />
                      </div>
                      <div className="col-span-1">
                        <Label className="text-xs">Tax %</Label>
                        <Input type="number" value={item.taxRate} onChange={(e) => updateItem(index, 'taxRate', Number(e.target.value))} />
                      </div>
                      <div className="col-span-2">
                        <Label className="text-xs">Total</Label>
                        <p className="text-sm font-medium py-2">{formatCurrency(item.total, formData.currency)}</p>
                      </div>
                      <div className="col-span-1">
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)} className="h-9 w-9 text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="tax" className="space-y-4">
                <div className="space-y-2">
                  <Label>Tax Mode</Label>
                  <Select value={formData.taxMode} onValueChange={(v: any) => setFormData({ ...formData, taxMode: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gst_intra">GST (Intra-State: CGST + SGST)</SelectItem>
                      <SelectItem value="gst_inter">GST (Inter-State: IGST)</SelectItem>
                      <SelectItem value="vat">VAT</SelectItem>
                      <SelectItem value="none">No Tax</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="p-4 bg-muted/30 rounded-lg space-y-2">
                  <p className="text-sm font-medium">Tax Summary</p>
                  {formData.taxMode.startsWith('gst') && (
                    <>
                      {formData.taxMode === 'gst_intra' ? (
                        <>
                          <div className="flex justify-between text-sm">
                            <span>CGST</span>
                            <span>{formatCurrency(calculateTotals().taxDetails.cgst, formData.currency)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>SGST</span>
                            <span>{formatCurrency(calculateTotals().taxDetails.sgst, formData.currency)}</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex justify-between text-sm">
                          <span>IGST</span>
                          <span>{formatCurrency(calculateTotals().taxDetails.igst, formData.currency)}</span>
                        </div>
                      )}
                    </>
                  )}
                  {formData.taxMode === 'vat' && (
                    <div className="flex justify-between text-sm">
                      <span>VAT</span>
                      <span>{formatCurrency(calculateTotals().taxDetails.vat, formData.currency)}</span>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            <div className="border-t border-border pt-4 space-y-2">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(calculateTotals().subtotal, formData.currency)}</span></div>
              {formData.discount > 0 && (
                <div className="flex justify-between text-success"><span>Discount</span><span>-{formatCurrency(calculateTotals().discountAmount, formData.currency)}</span></div>
              )}
              <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>{formatCurrency(calculateTotals().taxDetails.total, formData.currency)}</span></div>
              <div className="flex justify-between font-bold text-lg"><span>Total</span><span>{formatCurrency(calculateTotals().total, formData.currency)}</span></div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="button" onClick={handleSave} className="bg-primary hover:bg-primary/90">
                {editingInvoice ? 'Update' : 'Create'} {getTypeLabel(formData.type)}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Invoice Preview</DialogTitle>
            </DialogHeader>
            {previewInvoice && (
              <div className="p-6 bg-white text-black rounded-lg print:p-0" id="invoice-preview">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-2xl font-bold">{companySettings.name}</h2>
                    <p className="text-sm text-gray-600">{companySettings.address}</p>
                    <p className="text-sm text-gray-600">{companySettings.city}, {companySettings.state}</p>
                    <p className="text-sm text-gray-600">{companySettings.phone}</p>
                    {companySettings.gstin && <p className="text-sm text-gray-600">GSTIN: {companySettings.gstin}</p>}
                  </div>
                  <div className="text-right">
                    <h3 className="text-xl font-bold">{getTypeLabel(previewInvoice.type).toUpperCase()}</h3>
                    <p className="text-lg">{previewInvoice.number}</p>
                    <p className="text-sm text-gray-600">Date: {formatDate(previewInvoice.date)}</p>
                    <p className="text-sm text-gray-600">Due: {formatDate(previewInvoice.dueDate)}</p>
                  </div>
                </div>
                
                <div className="mb-6 p-4 bg-gray-50 rounded">
                  <h4 className="font-semibold mb-2">Bill To:</h4>
                  <p className="font-medium">{previewInvoice.customer}</p>
                </div>
                
                <table className="w-full mb-6">
                  <thead>
                    <tr className="border-b-2 border-gray-300">
                      <th className="text-left py-2">Item</th>
                      <th className="text-left py-2">HSN</th>
                      <th className="text-right py-2">Qty</th>
                      <th className="text-right py-2">Rate</th>
                      <th className="text-right py-2">Tax</th>
                      <th className="text-right py-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewInvoice.items.map((item, i) => (
                      <tr key={i} className="border-b border-gray-200">
                        <td className="py-2">{item.name}</td>
                        <td className="py-2">{item.hsnCode || '-'}</td>
                        <td className="py-2 text-right">{item.quantity}</td>
                        <td className="py-2 text-right">{formatCurrency(item.price, previewInvoice.currency)}</td>
                        <td className="py-2 text-right">{item.taxRate}%</td>
                        <td className="py-2 text-right">{formatCurrency(item.total, previewInvoice.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <div className="flex justify-end">
                  <div className="w-64 space-y-2">
                    <div className="flex justify-between"><span>Subtotal:</span><span>{formatCurrency(previewInvoice.subtotal, previewInvoice.currency)}</span></div>
                    {previewInvoice.taxDetails.cgst > 0 && <div className="flex justify-between"><span>CGST:</span><span>{formatCurrency(previewInvoice.taxDetails.cgst, previewInvoice.currency)}</span></div>}
                    {previewInvoice.taxDetails.sgst > 0 && <div className="flex justify-between"><span>SGST:</span><span>{formatCurrency(previewInvoice.taxDetails.sgst, previewInvoice.currency)}</span></div>}
                    {previewInvoice.taxDetails.igst > 0 && <div className="flex justify-between"><span>IGST:</span><span>{formatCurrency(previewInvoice.taxDetails.igst, previewInvoice.currency)}</span></div>}
                    {previewInvoice.taxDetails.vat > 0 && <div className="flex justify-between"><span>VAT:</span><span>{formatCurrency(previewInvoice.taxDetails.vat, previewInvoice.currency)}</span></div>}
                    <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total:</span><span>{formatCurrency(previewInvoice.total, previewInvoice.currency)}</span></div>
                  </div>
                </div>
                
                {previewInvoice.notes && <p className="mt-6 text-sm text-gray-600">Notes: {previewInvoice.notes}</p>}
                {previewInvoice.terms && <p className="mt-2 text-sm text-gray-600">Terms: {previewInvoice.terms}</p>}
              </div>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={printInvoice}><Printer className="w-4 h-4 mr-2" />Print</Button>
              <Button type="button" variant="outline" onClick={() => { setIsPreviewOpen(false); setIsShareOpen(true); }}><Share2 className="w-4 h-4 mr-2" />Share</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share Invoice</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-3 gap-4 py-4">
              <Button type="button" variant="outline" onClick={shareViaWhatsApp} className="flex flex-col items-center gap-2 h-24">
                <MessageCircle className="w-8 h-8 text-green-500" />
                <span>WhatsApp</span>
              </Button>
              <Button type="button" variant="outline" onClick={shareViaEmail} className="flex flex-col items-center gap-2 h-24">
                <Mail className="w-8 h-8 text-blue-500" />
                <span>Email</span>
              </Button>
              <Button type="button" variant="outline" onClick={shareViaSMS} className="flex flex-col items-center gap-2 h-24">
                <Phone className="w-8 h-8 text-purple-500" />
                <span>SMS</span>
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
