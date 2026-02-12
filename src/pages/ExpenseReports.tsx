import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Receipt, Download, Calendar, Filter, PieChart, TrendingUp, IndianRupee } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getTransactions, formatCurrency, formatDate, initializeSampleData } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

interface ExpenseData {
  category: string;
  amount: number;
  count: number;
  percentage: number;
}

export default function ExpenseReports() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => { initializeSampleData(); loadData(); }, [startDate, endDate]);

  const loadData = () => {
    const transactions = getTransactions().filter(t => {
      const tDate = new Date(t.date);
      return t.type === 'expense' && tDate >= new Date(startDate) && tDate <= new Date(endDate);
    });
    setExpenses(transactions);
  };

  const categories = useMemo(() => {
    const cats = new Set(expenses.map(e => e.category));
    return Array.from(cats);
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => categoryFilter === 'all' || e.category === categoryFilter);
  }, [expenses, categoryFilter]);

  const stats = useMemo(() => {
    const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const byCategory: { [key: string]: { amount: number; count: number } } = {};
    filteredExpenses.forEach(e => {
      if (!byCategory[e.category]) byCategory[e.category] = { amount: 0, count: 0 };
      byCategory[e.category].amount += e.amount;
      byCategory[e.category].count += 1;
    });
    const categoryData: ExpenseData[] = Object.entries(byCategory)
      .map(([category, data]) => ({
        category,
        amount: data.amount,
        count: data.count,
        percentage: total > 0 ? (data.amount / total) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
    return { total, categoryData, count: filteredExpenses.length };
  }, [filteredExpenses]);

  const dailyExpenses = useMemo(() => {
    const daily: { [key: string]: number } = {};
    filteredExpenses.forEach(e => {
      const date = e.date.split('T')[0];
      daily[date] = (daily[date] || 0) + e.amount;
    });
    return Object.entries(daily)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredExpenses]);

  const handleExport = () => {
    const csv = [
      ['Date', 'Category', 'Description', 'Amount'].join(','),
      ...filteredExpenses.map(e => [
        e.date.split('T')[0],
        `"${e.category}"`,
        `"${e.description || ''}"`,
        e.amount
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expense-report-${startDate}-to-${endDate}.csv`;
    a.click();
  };

  const getCategoryColor = (index: number) => {
    const colors = ['bg-primary', 'bg-success', 'bg-warning', 'bg-destructive', 'bg-info', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500'];
    return colors[index % colors.length];
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <Receipt className="w-5 h-5 text-destructive" />
              </div>
              Expense Reports
            </h1>
            <p className="text-muted-foreground mt-1">Analyze your business expenses</p>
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
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-48"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="All Categories" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
            </SelectContent>
          </Select>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-destructive/10 rounded-xl p-6 border border-destructive/20">
            <div className="flex items-center gap-2 mb-2"><IndianRupee className="w-5 h-5 text-destructive" /><span className="text-sm text-muted-foreground">Total Expenses</span></div>
            <p className="text-3xl font-bold text-destructive">{formatCurrency(stats.total)}</p>
            <p className="text-xs text-muted-foreground mt-1">{stats.count} transactions</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center gap-2 mb-2"><PieChart className="w-5 h-5 text-primary" /><span className="text-sm text-muted-foreground">Categories</span></div>
            <p className="text-3xl font-bold text-foreground">{stats.categoryData.length}</p>
            <p className="text-xs text-muted-foreground mt-1">expense categories</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center gap-2 mb-2"><TrendingUp className="w-5 h-5 text-warning" /><span className="text-sm text-muted-foreground">Daily Average</span></div>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(dailyExpenses.length > 0 ? stats.total / dailyExpenses.length : 0)}</p>
            <p className="text-xs text-muted-foreground mt-1">per day</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-lg font-semibold mb-4">Expenses by Category</h3>
            <div className="space-y-4">
              {stats.categoryData.map((cat, index) => (
                <div key={cat.category}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{cat.category}</span>
                    <span className="text-sm text-muted-foreground">{formatCurrency(cat.amount)} ({cat.percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3">
                    <div className={cn("h-3 rounded-full transition-all", getCategoryColor(index))} style={{ width: `${cat.percentage}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{cat.count} transactions</p>
                </div>
              ))}
              {stats.categoryData.length === 0 && <p className="text-center text-muted-foreground py-4">No expenses found for this period.</p>}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-lg font-semibold mb-4">Daily Trend</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {dailyExpenses.map((day, index) => {
                const maxAmount = Math.max(...dailyExpenses.map(d => d.amount));
                const width = maxAmount > 0 ? (day.amount / maxAmount) * 100 : 0;
                return (
                  <div key={day.date} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-20">{formatDate(day.date)}</span>
                    <div className="flex-1 bg-muted rounded-full h-6 relative">
                      <div className="bg-destructive/80 h-6 rounded-full transition-all flex items-center justify-end pr-2" style={{ width: `${width}%` }}>
                        {width > 30 && <span className="text-xs text-white font-medium">{formatCurrency(day.amount)}</span>}
                      </div>
                    </div>
                    {width <= 30 && <span className="text-xs font-medium w-20">{formatCurrency(day.amount)}</span>}
                  </div>
                );
              })}
              {dailyExpenses.length === 0 && <p className="text-center text-muted-foreground py-4">No daily data available.</p>}
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold">Expense Transactions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Category</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Description</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredExpenses.slice(0, 50).map((expense, index) => (
                  <motion.tr key={expense.id || index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                    <td className="p-4 text-muted-foreground">{formatDate(expense.date)}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 rounded-full text-xs bg-destructive/10 text-destructive">{expense.category}</span>
                    </td>
                    <td className="p-4">{expense.description || '-'}</td>
                    <td className="p-4 text-right font-bold text-destructive">{formatCurrency(expense.amount)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredExpenses.length === 0 && <div className="p-8 text-center text-muted-foreground">No expenses found for the selected period.</div>}
          {filteredExpenses.length > 50 && <div className="p-4 text-center text-muted-foreground text-sm border-t">Showing first 50 of {filteredExpenses.length} transactions</div>}
        </motion.div>
      </div>
    </MainLayout>
  );
}
