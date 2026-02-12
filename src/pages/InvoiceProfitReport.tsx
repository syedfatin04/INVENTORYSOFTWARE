import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Download, Calendar, Filter, DollarSign, Percent, FileText } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getInvoices, getInventory, getCustomers, formatCurrency, formatDate, initializeSampleData } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

interface InvoiceProfit {
  invoiceId: string;
  invoiceNumber: string;
  date: string;
  customer: string;
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
  items: { name: string; quantity: number; revenue: number; cost: number; profit: number; }[];
}

export default function InvoiceProfitReport() {
  const [profitData, setProfitData] = useState<InvoiceProfit[]>([]);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [marginFilter, setMarginFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'profit' | 'margin'>('date');

  useEffect(() => { initializeSampleData(); loadData(); }, [startDate, endDate]);

  const loadData = () => {
    const invoices = getInvoices().filter(i => {
      const iDate = new Date(i.date);
      return i.type === 'sales' && iDate >= new Date(startDate) && iDate <= new Date(endDate);
    });
    const inventory = getInventory();
    
    const data = invoices.map(inv => {
      const items = inv.items.map(item => {
        const product = inventory.find(p => p.id === item.productId);
        const cost = (product?.cost || 0) * item.quantity;
        const revenue = item.amount;
        return {
          name: item.name,
          quantity: item.quantity,
          revenue,
          cost,
          profit: revenue - cost,
        };
      });
      
      const totalRevenue = inv.subtotal;
      const totalCost = items.reduce((sum, item) => sum + item.cost, 0);
      const profit = totalRevenue - totalCost;
      const margin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;
      
      return {
        invoiceId: inv.id,
        invoiceNumber: inv.invoiceNumber,
        date: inv.date,
        customer: inv.customer || '',
        revenue: totalRevenue,
        cost: totalCost,
        profit,
        margin,
        items,
      };
    });
    
    setProfitData(data);
  };

  const filteredData = useMemo(() => {
    let filtered = profitData;
    
    if (marginFilter === 'high') filtered = profitData.filter(d => d.margin >= 30);
    else if (marginFilter === 'medium') filtered = profitData.filter(d => d.margin >= 15 && d.margin < 30);
    else if (marginFilter === 'low') filtered = profitData.filter(d => d.margin < 15);
    else if (marginFilter === 'negative') filtered = profitData.filter(d => d.margin < 0);
    
    return filtered.sort((a, b) => {
      if (sortBy === 'profit') return b.profit - a.profit;
      if (sortBy === 'margin') return b.margin - a.margin;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [profitData, marginFilter, sortBy]);

  const stats = useMemo(() => ({
    totalRevenue: filteredData.reduce((sum, d) => sum + d.revenue, 0),
    totalCost: filteredData.reduce((sum, d) => sum + d.cost, 0),
    totalProfit: filteredData.reduce((sum, d) => sum + d.profit, 0),
    avgMargin: filteredData.length > 0 ? filteredData.reduce((sum, d) => sum + d.margin, 0) / filteredData.length : 0,
    invoiceCount: filteredData.length,
    profitableCount: filteredData.filter(d => d.profit > 0).length,
  }), [filteredData]);

  const handleExport = () => {
    const csv = [
      ['Invoice #', 'Date', 'Customer', 'Revenue', 'Cost', 'Profit', 'Margin %'].join(','),
      ...filteredData.map(d => [
        d.invoiceNumber,
        d.date.split('T')[0],
        `"${d.customer}"`,
        d.revenue.toFixed(2),
        d.cost.toFixed(2),
        d.profit.toFixed(2),
        d.margin.toFixed(2)
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-profit-${startDate}-to-${endDate}.csv`;
    a.click();
  };

  const getMarginColor = (margin: number) => {
    if (margin >= 30) return 'text-success';
    if (margin >= 15) return 'text-warning';
    if (margin >= 0) return 'text-orange-500';
    return 'text-destructive';
  };

  const getMarginBadge = (margin: number) => {
    if (margin >= 30) return 'bg-success/10 text-success';
    if (margin >= 15) return 'bg-warning/10 text-warning';
    if (margin >= 0) return 'bg-orange-500/10 text-orange-500';
    return 'bg-destructive/10 text-destructive';
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              Invoice Profit Report
            </h1>
            <p className="text-muted-foreground mt-1">Analyze profitability by invoice</p>
          </motion.div>
          <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-2" />Export CSV</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-40" />
            <span className="text-muted-foreground">to</span>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-40" />
          </div>
          <Select value={marginFilter} onValueChange={setMarginFilter}>
            <SelectTrigger className="w-44"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Margins</SelectItem>
              <SelectItem value="high">High (30%+)</SelectItem>
              <SelectItem value="medium">Medium (15-30%)</SelectItem>
              <SelectItem value="low">Low (0-15%)</SelectItem>
              <SelectItem value="negative">Loss Making</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={(v: 'date' | 'profit' | 'margin') => setSortBy(v)}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="date">By Date</SelectItem>
              <SelectItem value="profit">By Profit</SelectItem>
              <SelectItem value="margin">By Margin</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">Revenue</p>
            <p className="text-xl font-bold text-primary">{formatCurrency(stats.totalRevenue)}</p>
          </div>
          <div className="bg-orange-500/10 rounded-xl p-4 border border-orange-500/20">
            <p className="text-sm text-muted-foreground">Cost</p>
            <p className="text-xl font-bold text-orange-500">{formatCurrency(stats.totalCost)}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Profit</p>
            <p className="text-xl font-bold text-success">{formatCurrency(stats.totalProfit)}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Avg Margin</p>
            <p className="text-xl font-bold text-info">{stats.avgMargin.toFixed(1)}%</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Invoices</p>
            <p className="text-xl font-bold text-foreground">{stats.invoiceCount}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Profitable</p>
            <p className="text-xl font-bold text-success">{stats.profitableCount}</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Invoice #</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Revenue</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Cost</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Profit</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredData.map((invoice, index) => (
                  <motion.tr key={invoice.invoiceId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="font-mono font-medium">{invoice.invoiceNumber}</span>
                      </div>
                    </td>
                    <td className="p-4 text-muted-foreground">{formatDate(invoice.date)}</td>
                    <td className="p-4">{invoice.customer}</td>
                    <td className="p-4 text-right text-primary font-medium">{formatCurrency(invoice.revenue)}</td>
                    <td className="p-4 text-right text-orange-500">{formatCurrency(invoice.cost)}</td>
                    <td className="p-4 text-right font-bold">
                      <span className={getMarginColor(invoice.margin)}>{formatCurrency(invoice.profit)}</span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getMarginBadge(invoice.margin))}>
                        {invoice.margin.toFixed(1)}%
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
              <tfoot className="bg-muted/30 font-bold">
                <tr>
                  <td className="p-4" colSpan={3}>Total ({filteredData.length} invoices)</td>
                  <td className="p-4 text-right text-primary">{formatCurrency(stats.totalRevenue)}</td>
                  <td className="p-4 text-right text-orange-500">{formatCurrency(stats.totalCost)}</td>
                  <td className="p-4 text-right text-success">{formatCurrency(stats.totalProfit)}</td>
                  <td className="p-4 text-center"><span className={cn("px-2 py-1 rounded-full text-xs", getMarginBadge(stats.avgMargin))}>{stats.avgMargin.toFixed(1)}%</span></td>
                </tr>
              </tfoot>
            </table>
          </div>
          {filteredData.length === 0 && <div className="p-8 text-center text-muted-foreground">No invoices found for the selected period.</div>}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border p-6">
          <h3 className="text-lg font-semibold mb-4">Margin Distribution</h3>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center p-4 bg-success/10 rounded-xl">
              <Percent className="w-6 h-6 text-success mx-auto mb-2" />
              <p className="text-2xl font-bold text-success">{profitData.filter(d => d.margin >= 30).length}</p>
              <p className="text-xs text-muted-foreground">High (30%+)</p>
            </div>
            <div className="text-center p-4 bg-warning/10 rounded-xl">
              <Percent className="w-6 h-6 text-warning mx-auto mb-2" />
              <p className="text-2xl font-bold text-warning">{profitData.filter(d => d.margin >= 15 && d.margin < 30).length}</p>
              <p className="text-xs text-muted-foreground">Medium (15-30%)</p>
            </div>
            <div className="text-center p-4 bg-orange-500/10 rounded-xl">
              <Percent className="w-6 h-6 text-orange-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-orange-500">{profitData.filter(d => d.margin >= 0 && d.margin < 15).length}</p>
              <p className="text-xs text-muted-foreground">Low (0-15%)</p>
            </div>
            <div className="text-center p-4 bg-destructive/10 rounded-xl">
              <Percent className="w-6 h-6 text-destructive mx-auto mb-2" />
              <p className="text-2xl font-bold text-destructive">{profitData.filter(d => d.margin < 0).length}</p>
              <p className="text-xs text-muted-foreground">Loss Making</p>
            </div>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
