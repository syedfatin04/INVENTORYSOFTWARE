import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  Sparkles,
  Target,
  Activity,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getTransactions, formatCurrency, formatDate } from '@/lib/localStorage';
import { exportToCSV } from '@/lib/export';
import { toast } from '@/hooks/use-toast';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

type FilterType = 'month' | 'year' | 'custom';

const COLORS = ['#10B981', '#3B82F6', '#14B8A6', '#F59E0B', '#EF4444', '#0EA5E9', '#06B6D4', '#22C55E'];

export default function ProfitLoss() {
  const [filterType, setFilterType] = useState<FilterType>('month');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const transactions = getTransactions();

  const filteredData = useMemo(() => {
    let filtered = transactions;

    if (filterType === 'month') {
      filtered = transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
      });
    } else if (filterType === 'year') {
      filtered = transactions.filter(t => {
        const date = new Date(t.date);
        return date.getFullYear() === selectedYear;
      });
    } else if (filterType === 'custom' && customStartDate && customEndDate) {
      const start = new Date(customStartDate);
      const end = new Date(customEndDate);
      filtered = transactions.filter(t => {
        const date = new Date(t.date);
        return date >= start && date <= end;
      });
    }

    const totalIncome = filtered.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = filtered.filter(t => t.type === 'expense' || t.type === 'petty_cash').reduce((sum, t) => sum + t.amount, 0);
    const netProfit = totalIncome - totalExpenses;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

    // Category breakdown
    const incomeByCategory: Record<string, number> = {};
    const expenseByCategory: Record<string, number> = {};

    filtered.forEach(t => {
      if (t.type === 'income') {
        incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + t.amount;
      } else {
        expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
      }
    });

    return {
      totalIncome,
      totalExpenses,
      netProfit,
      profitMargin,
      incomeByCategory: Object.entries(incomeByCategory).map(([name, value]) => ({ name, value })),
      expenseByCategory: Object.entries(expenseByCategory).map(([name, value]) => ({ name, value })),
      transactions: filtered,
    };
  }, [transactions, filterType, selectedMonth, selectedYear, customStartDate, customEndDate]);

  const monthlyTrend = useMemo(() => {
    const months: { month: string; income: number; expense: number; profit: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStr = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      
      const monthTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === date.getMonth() && tDate.getFullYear() === date.getFullYear();
      });
      
      const income = monthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const expense = monthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      
      months.push({
        month: monthStr,
        income,
        expense,
        profit: income - expense,
      });
    }
    return months;
  }, [transactions]);

  const getMonthName = (month: number) => {
    return new Date(2000, month).toLocaleDateString('en-US', { month: 'long' });
  };

  const handlePrevPeriod = () => {
    if (filterType === 'month') {
      if (selectedMonth === 0) {
        setSelectedMonth(11);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    } else if (filterType === 'year') {
      setSelectedYear(selectedYear - 1);
    }
  };

  const handleNextPeriod = () => {
    if (filterType === 'month') {
      if (selectedMonth === 11) {
        setSelectedMonth(0);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    } else if (filterType === 'year') {
      setSelectedYear(selectedYear + 1);
    }
  };

  const handleExport = () => {
    const exportData = [
      { category: 'Income', ...incomeByCategory.reduce((acc, item) => ({ ...acc, [item.name]: item.value }), {}) },
      { category: 'Expenses', ...expenseByCategory.reduce((acc, item) => ({ ...acc, [item.name]: item.value }), {}) },
      { category: 'Summary - Total Income', value: stats.income },
      { category: 'Summary - Total Expenses', value: stats.expenses },
      { category: 'Summary - Net Profit', value: stats.netProfit },
      { category: 'Summary - Profit Margin %', value: stats.profitMargin },
    ];
    exportToCSV(exportData, 'profit_loss_report', {
      category: 'Category',
      value: 'Amount',
    });
    toast({ title: 'Export Complete', description: 'P&L report exported successfully.' });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <motion.div 
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </motion.div>
              <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Profit & Loss Report
              </span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Financial performance overview</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
<Button className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white shadow-lg" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
          </motion.div>
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200 p-4"
        >
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Period:</span>
            </div>
            
            <Select value={filterType} onValueChange={(v) => setFilterType(v as FilterType)}>
              <SelectTrigger className="w-full sm:w-32 border-blue-200 focus:ring-blue-500">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">Month</SelectItem>
                <SelectItem value="year">Year</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>

            {filterType === 'month' && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={handlePrevPeriod} className="h-8 w-8 border-blue-200 hover:bg-blue-100">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="min-w-[140px] text-center font-semibold text-blue-700">
                  {getMonthName(selectedMonth)} {selectedYear}
                </span>
                <Button variant="outline" size="icon" onClick={handleNextPeriod} className="h-8 w-8 border-blue-200 hover:bg-blue-100">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}

            {filterType === 'year' && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={handlePrevPeriod} className="h-8 w-8 border-blue-200 hover:bg-blue-100">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="min-w-[80px] text-center font-semibold text-blue-700">{selectedYear}</span>
                <Button variant="outline" size="icon" onClick={handleNextPeriod} className="h-8 w-8 border-blue-200 hover:bg-blue-100">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}

            {filterType === 'custom' && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
                <Calendar className="w-4 h-4 text-blue-600 hidden sm:block" />
                <Input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full sm:w-36 border-blue-200"
                />
                <span className="text-muted-foreground hidden sm:inline">to</span>
                <Input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full sm:w-36"
                />
              </div>
            )}
          </div>
        </motion.div>

          {/* Summary Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            <motion.div 
              className="bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl p-4 sm:p-6 text-white shadow-lg hover:shadow-emerald-500/30 transition-shadow"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 opacity-80" />
                <span className="text-sm opacity-90">Total Income</span>
              </div>
              <p className="text-2xl sm:text-3xl font-bold">
                {formatCurrency(filteredData.totalIncome)}
              </p>
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-red-500 to-orange-500 rounded-xl p-4 sm:p-6 text-white shadow-lg hover:shadow-red-500/30 transition-shadow"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-5 h-5 opacity-80" />
                <span className="text-sm opacity-90">Total Expenses</span>
              </div>
              <p className="text-2xl sm:text-3xl font-bold">
                {formatCurrency(filteredData.totalExpenses)}
              </p>
            </motion.div>

            <motion.div 
              className={`bg-gradient-to-br ${filteredData.netProfit >= 0 ? 'from-blue-500 to-indigo-600' : 'from-gray-500 to-gray-600'} rounded-xl p-4 sm:p-6 text-white shadow-lg transition-shadow`}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5 opacity-80" />
                <span className="text-sm opacity-90">Net Profit/Loss</span>
              </div>
              <p className="text-2xl sm:text-3xl font-bold">
                {filteredData.netProfit >= 0 ? '+' : ''}{formatCurrency(filteredData.netProfit)}
              </p>
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-4 sm:p-6 text-white shadow-lg hover:shadow-purple-500/30 transition-shadow"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 opacity-80" />
                <span className="text-sm opacity-90">Profit Margin</span>
              </div>
              <p className="text-2xl sm:text-3xl font-bold">
                {filteredData.profitMargin.toFixed(1)}%
              </p>
            </motion.div>
          </motion.div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Income vs Expense Trend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">12-Month Trend</h3>
            <div className="h-48 sm:h-64 lg:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="income" name="Income" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981', r: 2 }} />
                  <Line type="monotone" dataKey="expense" name="Expense" stroke="#EF4444" strokeWidth={2} dot={{ fill: '#EF4444', r: 2 }} />
                  <Line type="monotone" dataKey="profit" name="Profit" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6', r: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Profit Bar Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Monthly Comparison</h3>
            <div className="h-48 sm:h-64 lg:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="income" name="Income" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Category Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Income by Category */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Income by Category</h3>
            {filteredData.incomeByCategory.length > 0 ? (
              <div className="h-48 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={filteredData.incomeByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      labelLine={false}
                    >
                      {filteredData.incomeByCategory.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 sm:h-64 flex items-center justify-center text-sm text-muted-foreground">
                No income data for selected period
              </div>
            )}
          </motion.div>

          {/* Expense by Category */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Expenses by Category</h3>
            {filteredData.expenseByCategory.length > 0 ? (
              <div className="h-48 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={filteredData.expenseByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      labelLine={false}
                    >
                      {filteredData.expenseByCategory.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 sm:h-64 flex items-center justify-center text-sm text-muted-foreground">
                No expense data for selected period
              </div>
            )}
          </motion.div>
        </div>

        {/* Detailed P&L Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-card rounded-lg sm:rounded-xl border border-border overflow-hidden"
        >
          <div className="p-4 sm:p-6 border-b border-border">
            <h3 className="text-base sm:text-lg font-semibold">Profit & Loss Statement</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {filterType === 'month' && `${getMonthName(selectedMonth)} ${selectedYear}`}
              {filterType === 'year' && `Year ${selectedYear}`}
              {filterType === 'custom' && customStartDate && customEndDate && 
                `${new Date(customStartDate).toLocaleDateString()} - ${new Date(customEndDate).toLocaleDateString()}`}
            </p>
          </div>
          
          <div className="divide-y divide-border">
            {/* Revenue Section */}
            <div className="p-4 sm:p-6">
              <h4 className="font-medium text-success mb-3 sm:mb-4 text-sm sm:text-base">Revenue</h4>
              <div className="space-y-2">
                {filteredData.incomeByCategory.map(item => (
                  <div key={item.name} className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{item.name}</span>
                    <span className="font-medium">{formatCurrency(item.value)}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-2 border-t border-border font-semibold text-sm sm:text-base">
                  <span>Total Revenue</span>
                  <span className="text-success">{formatCurrency(filteredData.totalIncome)}</span>
                </div>
              </div>
            </div>

            {/* Expenses Section */}
            <div className="p-4 sm:p-6">
              <h4 className="font-medium text-destructive mb-3 sm:mb-4 text-sm sm:text-base">Expenses</h4>
              <div className="space-y-2">
                {filteredData.expenseByCategory.map(item => (
                  <div key={item.name} className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{item.name}</span>
                    <span className="font-medium">{formatCurrency(item.value)}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-2 border-t border-border font-semibold text-sm sm:text-base">
                  <span>Total Expenses</span>
                  <span className="text-destructive">{formatCurrency(filteredData.totalExpenses)}</span>
                </div>
              </div>
            </div>

            {/* Net Profit Section */}
            <div className="p-4 sm:p-6 bg-secondary/30">
              <div className="flex justify-between items-center text-base sm:text-lg font-bold">
                <span>Net Profit / Loss</span>
                <span className={filteredData.netProfit >= 0 ? "text-success" : "text-destructive"}>
                  {filteredData.netProfit >= 0 ? '+' : ''}{formatCurrency(filteredData.netProfit)}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
