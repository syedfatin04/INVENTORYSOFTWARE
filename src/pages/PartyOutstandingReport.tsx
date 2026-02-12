import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Building2, Search, Filter, Download, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getInvoices, getCustomers, getSuppliers, formatCurrency, formatDate, initializeSampleData } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

interface PartyOutstanding {
  id: string;
  name: string;
  type: 'customer' | 'supplier';
  outstanding: number;
  totalTransactions: number;
  invoiceCount: number;
  lastTransaction?: string;
  oldestDue?: string;
  aging: { current: number; days30: number; days60: number; days90: number; over90: number; };
}

export default function PartyOutstandingReport() {
  const [customerOutstanding, setCustomerOutstanding] = useState<PartyOutstanding[]>([]);
  const [supplierOutstanding, setSupplierOutstanding] = useState<PartyOutstanding[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('customers');
  const [sortBy, setSortBy] = useState<'outstanding' | 'name'>('outstanding');

  useEffect(() => { initializeSampleData(); loadData(); }, []);

  const loadData = () => {
    const invoices = getInvoices();
    const customers = getCustomers();
    const suppliers = getSuppliers();
    const today = new Date();

    // Customer outstanding
    const custData = customers.map(c => {
      const custInvoices = invoices.filter(i => i.customerId === c.id && i.type === 'sales');
      const unpaid = custInvoices.filter(i => i.status !== 'paid' && i.status !== 'cancelled');
      
      const aging = { current: 0, days30: 0, days60: 0, days90: 0, over90: 0 };
      unpaid.forEach(inv => {
        const dueDate = new Date(inv.dueDate);
        const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
        const outstanding = inv.total - (inv.paidAmount || 0);
        if (daysOverdue <= 0) aging.current += outstanding;
        else if (daysOverdue <= 30) aging.days30 += outstanding;
        else if (daysOverdue <= 60) aging.days60 += outstanding;
        else if (daysOverdue <= 90) aging.days90 += outstanding;
        else aging.over90 += outstanding;
      });

      const sortedUnpaid = [...unpaid].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

      return {
        id: c.id,
        name: c.name,
        type: 'customer' as const,
        outstanding: c.outstanding || 0,
        totalTransactions: custInvoices.reduce((sum, i) => sum + i.total, 0),
        invoiceCount: unpaid.length,
        lastTransaction: custInvoices.length > 0 ? custInvoices.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date : undefined,
        oldestDue: sortedUnpaid.length > 0 ? sortedUnpaid[0].dueDate : undefined,
        aging,
      };
    }).filter(c => c.outstanding > 0 || c.invoiceCount > 0);

    // Supplier outstanding
    const suppData = suppliers.map(s => {
      const suppInvoices = invoices.filter(i => i.customerId === s.id && i.type === 'purchase');
      const unpaid = suppInvoices.filter(i => i.status !== 'paid' && i.status !== 'cancelled');
      
      const aging = { current: 0, days30: 0, days60: 0, days90: 0, over90: 0 };
      unpaid.forEach(inv => {
        const dueDate = new Date(inv.dueDate);
        const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
        const outstanding = inv.total - (inv.paidAmount || 0);
        if (daysOverdue <= 0) aging.current += outstanding;
        else if (daysOverdue <= 30) aging.days30 += outstanding;
        else if (daysOverdue <= 60) aging.days60 += outstanding;
        else if (daysOverdue <= 90) aging.days90 += outstanding;
        else aging.over90 += outstanding;
      });

      return {
        id: s.id,
        name: s.name,
        type: 'supplier' as const,
        outstanding: s.outstanding || 0,
        totalTransactions: suppInvoices.reduce((sum, i) => sum + i.total, 0),
        invoiceCount: unpaid.length,
        lastTransaction: suppInvoices.length > 0 ? suppInvoices.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date : undefined,
        oldestDue: unpaid.length > 0 ? unpaid.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0].dueDate : undefined,
        aging,
      };
    }).filter(s => s.outstanding > 0 || s.invoiceCount > 0);

    setCustomerOutstanding(custData);
    setSupplierOutstanding(suppData);
  };

  const filteredCustomers = useMemo(() => {
    return customerOutstanding
      .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => sortBy === 'outstanding' ? b.outstanding - a.outstanding : a.name.localeCompare(b.name));
  }, [customerOutstanding, searchQuery, sortBy]);

  const filteredSuppliers = useMemo(() => {
    return supplierOutstanding
      .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => sortBy === 'outstanding' ? b.outstanding - a.outstanding : a.name.localeCompare(b.name));
  }, [supplierOutstanding, searchQuery, sortBy]);

  const customerStats = useMemo(() => ({
    total: customerOutstanding.reduce((sum, c) => sum + c.outstanding, 0),
    count: customerOutstanding.length,
    overdue: customerOutstanding.reduce((sum, c) => sum + c.aging.days30 + c.aging.days60 + c.aging.days90 + c.aging.over90, 0),
  }), [customerOutstanding]);

  const supplierStats = useMemo(() => ({
    total: supplierOutstanding.reduce((sum, s) => sum + s.outstanding, 0),
    count: supplierOutstanding.length,
    overdue: supplierOutstanding.reduce((sum, s) => sum + s.aging.days30 + s.aging.days60 + s.aging.days90 + s.aging.over90, 0),
  }), [supplierOutstanding]);

  const handleExport = () => {
    const data = activeTab === 'customers' ? filteredCustomers : filteredSuppliers;
    const csv = [
      ['Name', 'Outstanding', 'Current', '1-30 Days', '31-60 Days', '61-90 Days', '90+ Days', 'Invoices', 'Last Transaction'].join(','),
      ...data.map(p => [
        `"${p.name}"`,
        p.outstanding,
        p.aging.current,
        p.aging.days30,
        p.aging.days60,
        p.aging.days90,
        p.aging.over90,
        p.invoiceCount,
        p.lastTransaction || ''
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTab}-outstanding-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const renderTable = (data: PartyOutstanding[]) => (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-4 font-medium text-muted-foreground">Party Name</th>
              <th className="text-right p-4 font-medium text-muted-foreground">Outstanding</th>
              <th className="text-right p-4 font-medium text-muted-foreground text-success">Current</th>
              <th className="text-right p-4 font-medium text-muted-foreground text-warning">1-30 Days</th>
              <th className="text-right p-4 font-medium text-muted-foreground text-orange-500">31-60 Days</th>
              <th className="text-right p-4 font-medium text-muted-foreground text-destructive">61-90 Days</th>
              <th className="text-right p-4 font-medium text-muted-foreground text-destructive">90+ Days</th>
              <th className="text-center p-4 font-medium text-muted-foreground">Invoices</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Oldest Due</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((party, index) => (
              <motion.tr key={party.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", party.type === 'customer' ? "bg-primary/10" : "bg-orange-500/10")}>
                      {party.type === 'customer' ? <Users className="w-5 h-5 text-primary" /> : <Building2 className="w-5 h-5 text-orange-500" />}
                    </div>
                    <span className="font-medium">{party.name}</span>
                  </div>
                </td>
                <td className="p-4 text-right font-bold">{formatCurrency(party.outstanding)}</td>
                <td className="p-4 text-right text-success">{formatCurrency(party.aging.current)}</td>
                <td className="p-4 text-right text-warning">{formatCurrency(party.aging.days30)}</td>
                <td className="p-4 text-right text-orange-500">{formatCurrency(party.aging.days60)}</td>
                <td className="p-4 text-right text-destructive">{formatCurrency(party.aging.days90)}</td>
                <td className="p-4 text-right text-destructive font-bold">{formatCurrency(party.aging.over90)}</td>
                <td className="p-4 text-center">{party.invoiceCount}</td>
                <td className="p-4 text-muted-foreground">{party.oldestDue ? formatDate(party.oldestDue) : '-'}</td>
              </motion.tr>
            ))}
          </tbody>
          <tfoot className="bg-muted/30 font-bold">
            <tr>
              <td className="p-4">Total</td>
              <td className="p-4 text-right">{formatCurrency(data.reduce((sum, p) => sum + p.outstanding, 0))}</td>
              <td className="p-4 text-right text-success">{formatCurrency(data.reduce((sum, p) => sum + p.aging.current, 0))}</td>
              <td className="p-4 text-right text-warning">{formatCurrency(data.reduce((sum, p) => sum + p.aging.days30, 0))}</td>
              <td className="p-4 text-right text-orange-500">{formatCurrency(data.reduce((sum, p) => sum + p.aging.days60, 0))}</td>
              <td className="p-4 text-right text-destructive">{formatCurrency(data.reduce((sum, p) => sum + p.aging.days90, 0))}</td>
              <td className="p-4 text-right text-destructive">{formatCurrency(data.reduce((sum, p) => sum + p.aging.over90, 0))}</td>
              <td className="p-4 text-center">{data.reduce((sum, p) => sum + p.invoiceCount, 0)}</td>
              <td className="p-4"></td>
            </tr>
          </tfoot>
        </table>
      </div>
      {data.length === 0 && <div className="p-8 text-center text-muted-foreground">No outstanding found.</div>}
    </div>
  );

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-500" />
              </div>
              Party-wise Outstanding
            </h1>
            <p className="text-muted-foreground mt-1">Aging analysis of receivables and payables</p>
          </motion.div>
          <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-2" />Export CSV</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <div className="flex items-center gap-2 mb-1"><TrendingUp className="w-4 h-4 text-primary" /><span className="text-sm text-muted-foreground">Receivable</span></div>
            <p className="text-2xl font-bold text-primary">{formatCurrency(customerStats.total)}</p>
            <p className="text-xs text-muted-foreground">{customerStats.count} customers</p>
          </div>
          <div className="bg-orange-500/10 rounded-xl p-4 border border-orange-500/20">
            <div className="flex items-center gap-2 mb-1"><TrendingDown className="w-4 h-4 text-orange-500" /><span className="text-sm text-muted-foreground">Payable</span></div>
            <p className="text-2xl font-bold text-orange-500">{formatCurrency(supplierStats.total)}</p>
            <p className="text-xs text-muted-foreground">{supplierStats.count} suppliers</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Overdue Receivables</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(customerStats.overdue)}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Net Position</p>
            <p className="text-2xl font-bold text-success">{formatCurrency(customerStats.total - supplierStats.total)}</p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <TabsList>
              <TabsTrigger value="customers">Customers ({customerStats.count})</TabsTrigger>
              <TabsTrigger value="suppliers">Suppliers ({supplierStats.count})</TabsTrigger>
            </TabsList>
            <div className="flex gap-2">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
              </div>
              <Select value={sortBy} onValueChange={(v: 'outstanding' | 'name') => setSortBy(v)}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="outstanding">By Amount</SelectItem>
                  <SelectItem value="name">By Name</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <TabsContent value="customers" className="mt-4">
            {renderTable(filteredCustomers)}
          </TabsContent>

          <TabsContent value="suppliers" className="mt-4">
            {renderTable(filteredSuppliers)}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
