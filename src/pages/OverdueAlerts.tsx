import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Search, Calendar, Filter, Phone, Mail, DollarSign, Clock, Download } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getInvoices, getCustomers, formatCurrency, formatDate, initializeSampleData } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

interface OverdueInvoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  dueDate: string;
  date: string;
  total: number;
  paidAmount: number;
  outstanding: number;
  daysOverdue: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export default function OverdueAlerts() {
  const [overdueInvoices, setOverdueInvoices] = useState<OverdueInvoice[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'daysOverdue' | 'amount'>('daysOverdue');

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  
  const loadData = () => {
    const invoices = getInvoices().filter(i => i.type === 'sales' && i.status !== 'paid' && i.status !== 'cancelled');
    const customers = getCustomers();
    const today = new Date();
    
    const overdue = invoices
      .map(inv => {
        const dueDate = new Date(inv.dueDate);
        const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
        const customer = customers.find(c => c.id === inv.customerId);
        const outstanding = inv.total - (inv.paidAmount || 0);
        
        let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';
        if (daysOverdue > 90) severity = 'critical';
        else if (daysOverdue > 60) severity = 'high';
        else if (daysOverdue > 30) severity = 'medium';
        
        return {
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          customerId: inv.customerId || '',
          customerName: inv.customer || '',
          customerEmail: customer?.email || '',
          customerPhone: customer?.phone || '',
          dueDate: inv.dueDate,
          date: inv.date,
          total: inv.total,
          paidAmount: inv.paidAmount || 0,
          outstanding,
          daysOverdue,
          severity,
        };
      })
      .filter(inv => inv.daysOverdue > 0)
      .sort((a, b) => sortBy === 'daysOverdue' ? b.daysOverdue - a.daysOverdue : b.outstanding - a.outstanding);
    
    setOverdueInvoices(overdue);
  };

  const filteredInvoices = useMemo(() => {
    return overdueInvoices
      .filter(inv => severityFilter === 'all' || inv.severity === severityFilter)
      .filter(inv => inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) || inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [overdueInvoices, searchQuery, severityFilter]);

  const stats = useMemo(() => ({
    totalOverdue: overdueInvoices.length,
    totalAmount: overdueInvoices.reduce((sum, inv) => sum + inv.outstanding, 0),
    critical: overdueInvoices.filter(inv => inv.severity === 'critical').length,
    high: overdueInvoices.filter(inv => inv.severity === 'high').length,
    avgDaysOverdue: overdueInvoices.length > 0 ? Math.round(overdueInvoices.reduce((sum, inv) => sum + inv.daysOverdue, 0) / overdueInvoices.length) : 0,
  }), [overdueInvoices]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'high': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'medium': return 'bg-warning/10 text-warning border-warning/20';
      default: return 'bg-info/10 text-info border-info/20';
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-warning text-warning-foreground';
      default: return 'bg-info text-info-foreground';
    }
  };

  const handleExport = () => {
    const csv = [
      ['Invoice #', 'Customer', 'Due Date', 'Days Overdue', 'Total', 'Paid', 'Outstanding', 'Severity'].join(','),
      ...filteredInvoices.map(inv => [
        inv.invoiceNumber,
        `"${inv.customerName}"`,
        inv.dueDate,
        inv.daysOverdue,
        inv.total,
        inv.paidAmount,
        inv.outstanding,
        inv.severity
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `overdue-invoices-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              Overdue Invoice Alerts
            </h1>
            <p className="text-muted-foreground mt-1">Monitor and manage overdue payments</p>
          </motion.div>
          <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-2" />Export CSV</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Total Overdue</p>
            <p className="text-2xl font-bold text-destructive">{stats.totalOverdue}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Amount</p>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.totalAmount)}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Critical (90+ days)</p>
            <p className="text-2xl font-bold text-destructive">{stats.critical}</p>
          </div>
          <div className="bg-orange-500/10 rounded-xl p-4 border border-orange-500/20">
            <p className="text-sm text-muted-foreground">High (60+ days)</p>
            <p className="text-2xl font-bold text-orange-500">{stats.high}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Avg Days Overdue</p>
            <p className="text-2xl font-bold text-warning">{stats.avgDaysOverdue}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search invoices..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severity</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={(v: 'daysOverdue' | 'amount') => { setSortBy(v); loadData(); }}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="daysOverdue">Sort by Days</SelectItem>
              <SelectItem value="amount">Sort by Amount</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <AnimatePresence>
            {filteredInvoices.map((invoice, index) => (
              <motion.div key={invoice.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }} className={cn("bg-card rounded-xl border p-5", getSeverityColor(invoice.severity))}>
                <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
                  <div className="flex items-start gap-4">
                    <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", invoice.severity === 'critical' ? "bg-destructive/20" : invoice.severity === 'high' ? "bg-orange-500/20" : "bg-warning/20")}>
                      <AlertTriangle className={cn("w-6 h-6", invoice.severity === 'critical' ? "text-destructive" : invoice.severity === 'high' ? "text-orange-500" : "text-warning")} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{invoice.invoiceNumber}</p>
                        <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium capitalize", getSeverityBadge(invoice.severity))}>{invoice.severity}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{invoice.customerName}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Due: {formatDate(invoice.dueDate)}</span>
                        <span className="flex items-center gap-1 text-destructive font-medium"><Clock className="w-3 h-3" />{invoice.daysOverdue} days overdue</span>
                        {invoice.customerPhone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{invoice.customerPhone}</span>}
                        {invoice.customerEmail && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{invoice.customerEmail}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Invoice Total</p>
                      <p className="font-medium">{formatCurrency(invoice.total)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Paid</p>
                      <p className="font-medium text-success">{formatCurrency(invoice.paidAmount)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Outstanding</p>
                      <p className="text-xl font-bold text-destructive">{formatCurrency(invoice.outstanding)}</p>
                    </div>
                  </div>
                </div>
                {invoice.paidAmount > 0 && (
                  <div className="mt-3">
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-success h-2 rounded-full transition-all" style={{ width: `${(invoice.paidAmount / invoice.total) * 100}%` }} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{Math.round((invoice.paidAmount / invoice.total) * 100)}% paid</p>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {filteredInvoices.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-success" />
              </div>
              <h3 className="text-lg font-semibold">No Overdue Invoices</h3>
              <p className="text-muted-foreground">All invoices are paid on time. Great job!</p>
            </div>
          )}
        </motion.div>
      </div>
    </MainLayout>
  );
}
