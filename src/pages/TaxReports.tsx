import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Download,
  Calendar,
  Filter,
  TrendingUp,
  TrendingDown,
  Calculator,
  PieChart,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency } from '@/lib/localStorage';
import { cn } from '@/lib/utils';
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface TaxSummary {
  period: string;
  salesTax: number;
  purchaseTax: number;
  netTax: number;
  status: 'paid' | 'pending' | 'overdue';
  dueDate: string;
}

const taxData: TaxSummary[] = [
  { period: 'Q4 2025', salesTax: 12500, purchaseTax: 8200, netTax: 4300, status: 'paid', dueDate: '2026-01-31' },
  { period: 'Q3 2025', salesTax: 11800, purchaseTax: 7500, netTax: 4300, status: 'paid', dueDate: '2025-10-31' },
  { period: 'Q2 2025', salesTax: 10200, purchaseTax: 6800, netTax: 3400, status: 'paid', dueDate: '2025-07-31' },
  { period: 'Q1 2025', salesTax: 9500, purchaseTax: 6200, netTax: 3300, status: 'paid', dueDate: '2025-04-30' },
];

const currentPeriodBreakdown = [
  { name: 'Sales Tax (Output)', value: 12500, color: '#22c55e' },
  { name: 'Purchase Tax (Input)', value: 8200, color: '#3b82f6' },
];

const taxCategories = [
  { category: 'Product Sales', taxable: 125000, tax: 12500, rate: '10%' },
  { category: 'Services', taxable: 45000, tax: 4500, rate: '10%' },
  { category: 'Exempt Sales', taxable: 15000, tax: 0, rate: '0%' },
];

export default function TaxReports() {
  const [selectedYear, setSelectedYear] = useState('2025');
  const [selectedPeriod, setSelectedPeriod] = useState('Q4 2025');

  const totals = useMemo(() => ({
    totalSalesTax: taxData.reduce((sum, t) => sum + t.salesTax, 0),
    totalPurchaseTax: taxData.reduce((sum, t) => sum + t.purchaseTax, 0),
    totalNetTax: taxData.reduce((sum, t) => sum + t.netTax, 0),
  }), []);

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
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Calculator className="w-5 h-5 text-info" />
              </div>
              Tax Reports
            </h1>
            <p className="text-muted-foreground mt-1">GST/VAT reports and tax compliance management</p>
          </motion.div>
          
          <div className="flex gap-2">
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-32">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-xl p-6 border border-success/20">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-6 h-6 text-success" />
              <p className="text-sm text-muted-foreground">Total Sales Tax (Output)</p>
            </div>
            <p className="text-3xl font-bold text-success">{formatCurrency(totals.totalSalesTax)}</p>
            <p className="text-xs text-muted-foreground mt-1">Tax collected on sales</p>
          </div>
          <div className="bg-gradient-to-br from-info/10 to-info/5 rounded-xl p-6 border border-info/20">
            <div className="flex items-center gap-3 mb-2">
              <TrendingDown className="w-6 h-6 text-info" />
              <p className="text-sm text-muted-foreground">Total Purchase Tax (Input)</p>
            </div>
            <p className="text-3xl font-bold text-info">{formatCurrency(totals.totalPurchaseTax)}</p>
            <p className="text-xs text-muted-foreground mt-1">Tax paid on purchases</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <FileText className="w-6 h-6 text-foreground" />
              <p className="text-sm text-muted-foreground">Net Tax Payable</p>
            </div>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(totals.totalNetTax)}</p>
            <p className="text-xs text-muted-foreground mt-1">Amount owed to tax authority</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl border border-border p-6"
          >
            <h2 className="text-lg font-semibold mb-4">Tax Breakdown - Current Period</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={currentPeriodBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {currentPeriodBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-xl border border-border p-6"
          >
            <h2 className="text-lg font-semibold mb-4">Tax by Category</h2>
            <div className="space-y-4">
              {taxCategories.map((cat, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div>
                    <p className="font-medium">{cat.category}</p>
                    <p className="text-sm text-muted-foreground">Taxable: {formatCurrency(cat.taxable)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(cat.tax)}</p>
                    <p className="text-sm text-muted-foreground">Rate: {cat.rate}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-xl border border-border overflow-hidden"
        >
          <div className="p-4 border-b border-border">
            <h2 className="text-lg font-semibold">Quarterly Tax Summary</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Period</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Sales Tax</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Purchase Tax</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Net Tax</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {taxData.map((row, index) => (
                  <motion.tr
                    key={row.period}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-t border-border hover:bg-muted/30 transition-colors"
                  >
                    <td className="p-4 font-medium">{row.period}</td>
                    <td className="p-4 text-right text-success">{formatCurrency(row.salesTax)}</td>
                    <td className="p-4 text-right text-info">{formatCurrency(row.purchaseTax)}</td>
                    <td className="p-4 text-right font-bold">{formatCurrency(row.netTax)}</td>
                    <td className="p-4 text-center">
                      <span className={cn('px-3 py-1 rounded-full text-xs font-medium capitalize', getStatusColor(row.status))}>
                        {row.status}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">{row.dueDate}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
