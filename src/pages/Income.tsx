import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Download,
  Trash2,
  Edit,
  TrendingUp,
  ArrowUpRight,
  Calendar,
  Filter,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  DollarSign,
  PieChart as PieChartIcon,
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
import {
  getTransactions,
  saveTransaction,
  deleteTransaction,
  formatCurrency,
  formatDate,
  generateId,
  Transaction,
} from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { exportToCSV } from '@/lib/export';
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
  AreaChart,
  Area,
  Legend,
} from 'recharts';

const incomeCategories = ['Sales', 'Services', 'Investments', 'Refunds', 'Other'];
const paymentMethods = ['Cash', 'Bank Transfer', 'Card', 'UPI', 'Cheque'];

const COLORS = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4'];

type FilterType = 'month' | 'year' | 'custom';

export default function Income() {
  const [transactions, setTransactions] = useState<Transaction[]>(
    getTransactions().filter(t => t.type === 'income')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [filterType, setFilterType] = useState<FilterType>('month');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const [formData, setFormData] = useState({
    category: 'Sales',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: '',
    paymentMethod: 'Bank Transfer',
    reference: '',
  });

  const filteredByPeriod = useMemo(() => {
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

    return filtered;
  }, [transactions, filterType, selectedMonth, selectedYear, customStartDate, customEndDate]);

  const filteredTransactions = useMemo(() => {
    return filteredByPeriod.filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || t.category === categoryFilter;
      return matchesSearch && matchesCategory;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filteredByPeriod, searchQuery, categoryFilter]);

  const barChartData = useMemo(() => {
    if (filterType === 'month') {
      const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
      const data: { name: string; income: number }[] = [];
      for (let i = 1; i <= daysInMonth; i++) {
        const dayTransactions = filteredByPeriod.filter(t => {
          const date = new Date(t.date);
          return date.getDate() === i;
        });
        data.push({
          name: i.toString(),
          income: dayTransactions.reduce((sum, t) => sum + t.amount, 0),
        });
      }
      return data;
    } else if (filterType === 'year') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return months.map((month, index) => {
        const monthTransactions = transactions.filter(t => {
          const date = new Date(t.date);
          return date.getMonth() === index && date.getFullYear() === selectedYear;
        });
        return {
          name: month,
          income: monthTransactions.reduce((sum, t) => sum + t.amount, 0),
        };
      });
    } else {
      const data: Record<string, number> = {};
      filteredByPeriod.forEach(t => {
        const date = new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        data[date] = (data[date] || 0) + t.amount;
      });
      return Object.entries(data).map(([name, income]) => ({ name, income }));
    }
  }, [filterType, selectedMonth, selectedYear, filteredByPeriod, transactions]);

  const categoryData = useMemo(() => {
    const data: Record<string, number> = {};
    filteredByPeriod.forEach(t => {
      data[t.category] = (data[t.category] || 0) + t.amount;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [filteredByPeriod]);

  const totalIncome = filteredByPeriod.reduce((sum, t) => sum + t.amount, 0);
  const avgIncome = filteredByPeriod.length > 0 ? totalIncome / filteredByPeriod.length : 0;
  const maxIncome = filteredByPeriod.length > 0 ? Math.max(...filteredByPeriod.map(t => t.amount)) : 0;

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

  const handleOpenModal = (transaction?: Transaction) => {
    if (transaction) {
      setEditingTransaction(transaction);
      setFormData({
        category: transaction.category,
        amount: transaction.amount,
        date: transaction.date.split('T')[0],
        description: transaction.description,
        paymentMethod: transaction.paymentMethod,
        reference: transaction.reference || '',
      });
    } else {
      setEditingTransaction(null);
      setFormData({
        category: 'Sales',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        description: '',
        paymentMethod: 'Bank Transfer',
        reference: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const newTransaction: Transaction = {
      id: editingTransaction?.id || generateId(),
      type: 'income',
      ...formData,
      date: new Date(formData.date).toISOString(),
      status: 'completed',
    };
    
    saveTransaction(newTransaction);
    setTransactions(getTransactions().filter(t => t.type === 'income'));
    setIsModalOpen(false);
    toast({
      title: editingTransaction ? 'Income Updated' : 'Income Recorded',
      description: `${formatCurrency(formData.amount)} has been ${editingTransaction ? 'updated' : 'recorded'}.`,
    });
  };

  const handleDelete = (id: string) => {
    deleteTransaction(id);
    setTransactions(getTransactions().filter(t => t.type === 'income'));
    toast({
      title: 'Income Deleted',
      description: 'The income record has been removed.',
    });
  };

  const handleExport = () => {
    const exportData = filteredTransactions.map(t => ({
      date: formatDate(t.date),
      category: t.category,
      description: t.description,
      amount: t.amount,
      paymentMethod: t.paymentMethod,
      reference: t.reference || '',
    }));
    exportToCSV(exportData, 'income', {
      date: 'Date',
      category: 'Category',
      description: 'Description',
      amount: 'Amount',
      paymentMethod: 'Payment Method',
      reference: 'Reference',
    });
    toast({ title: 'Export Complete', description: 'Income data exported successfully.' });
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
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </motion.div>
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Income
              </span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Track all your income and revenue</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2"
          >
<Button variant="outline" size="sm" className="hidden sm:flex hover:bg-emerald-50 hover:border-emerald-300 transition-colors" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            <Button 
              onClick={() => handleOpenModal()} 
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg hover:shadow-emerald-500/25 transition-all flex-1 sm:flex-none"
            >
              <Plus className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Record Income</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </motion.div>
        </div>

        {/* Period Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200 p-4"
        >
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-medium text-emerald-700">Period:</span>
            </div>
            
            <Select value={filterType} onValueChange={(v) => setFilterType(v as FilterType)}>
              <SelectTrigger className="w-full sm:w-32 border-emerald-200 focus:ring-emerald-500">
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
                <Button variant="outline" size="icon" onClick={handlePrevPeriod} className="h-8 w-8 border-emerald-200 hover:bg-emerald-100">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="min-w-[140px] text-center font-semibold text-emerald-700">
                  {getMonthName(selectedMonth)} {selectedYear}
                </span>
                <Button variant="outline" size="icon" onClick={handleNextPeriod} className="h-8 w-8 border-emerald-200 hover:bg-emerald-100">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}

            {filterType === 'year' && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={handlePrevPeriod} className="h-8 w-8 border-emerald-200 hover:bg-emerald-100">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="min-w-[80px] text-center font-semibold text-emerald-700">{selectedYear}</span>
                <Button variant="outline" size="icon" onClick={handleNextPeriod} className="h-8 w-8 border-emerald-200 hover:bg-emerald-100">
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}

            {filterType === 'custom' && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-auto">
                <Input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full sm:w-36 border-emerald-200 focus:ring-emerald-500"
                />
                <span className="text-muted-foreground hidden sm:inline">to</span>
                <Input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full sm:w-36 border-emerald-200 focus:ring-emerald-500"
                />
              </div>
            )}
          </div>
        </motion.div>

        {/* Stats Cards */}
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
              <DollarSign className="w-5 h-5 opacity-80" />
              <span className="text-sm opacity-90">Total Income</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">{formatCurrency(totalIncome)}</p>
            <p className="text-xs mt-1 opacity-75">{filteredByPeriod.length} transactions</p>
          </motion.div>

          <motion.div 
            className="bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl p-4 sm:p-6 text-white shadow-lg hover:shadow-blue-500/30 transition-shadow"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 opacity-80" />
              <span className="text-sm opacity-90">Average</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">{formatCurrency(avgIncome)}</p>
            <p className="text-xs mt-1 opacity-75">Per transaction</p>
          </motion.div>

          <motion.div 
            className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-4 sm:p-6 text-white shadow-lg hover:shadow-purple-500/30 transition-shadow"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 opacity-80" />
              <span className="text-sm opacity-90">Highest</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">{formatCurrency(maxIncome)}</p>
            <p className="text-xs mt-1 opacity-75">Single transaction</p>
          </motion.div>

          <motion.div 
            className="bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl p-4 sm:p-6 text-white shadow-lg hover:shadow-orange-500/30 transition-shadow"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <PieChartIcon className="w-5 h-5 opacity-80" />
              <span className="text-sm opacity-90">Categories</span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">{categoryData.length}</p>
            <p className="text-xs mt-1 opacity-75">Income sources</p>
          </motion.div>
        </motion.div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Bar Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 bg-card rounded-xl border border-border p-4 sm:p-6 shadow-sm hover:shadow-lg transition-shadow"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-4 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"></div>
              Income by {filterType === 'month' ? 'Day' : filterType === 'year' ? 'Month' : 'Date'}
            </h3>
            <div className="h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData}>
                  <defs>
                    <linearGradient id="incomeBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity={1} />
                      <stop offset="100%" stopColor="#14B8A6" stopOpacity={0.8} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis 
                    dataKey="name" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={10}
                    tick={{ fontSize: 10 }}
                    interval={filterType === 'month' ? 4 : 0}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={10}
                    tick={{ fontSize: 10 }}
                    tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`}
                    width={45}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                    formatter={(value: number) => [formatCurrency(value), 'Income']}
                    cursor={{ fill: 'hsl(var(--muted))', opacity: 0.3 }}
                  />
                  <Bar 
                    dataKey="income" 
                    fill="url(#incomeBarGradient)" 
                    radius={[6, 6, 0, 0]}
                    animationDuration={1000}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Pie Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-xl border border-border p-4 sm:p-6 shadow-sm hover:shadow-lg transition-shadow"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-4 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"></div>
              By Category
            </h3>
            {categoryData.length > 0 ? (
              <div className="h-64 sm:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="45%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      animationDuration={1000}
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend 
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value) => <span className="text-xs">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                No data for selected period
              </div>
            )}
          </motion.div>
        </div>

        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-2 sm:gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search income..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              {incomeCategories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>

        {/* Transactions List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-2 sm:space-y-3"
        >
          <AnimatePresence>
            {filteredTransactions.map((transaction, index) => (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                whileHover={{ scale: 1.01, boxShadow: '0 10px 30px -10px rgba(16, 185, 129, 0.2)' }}
                className="bg-card rounded-xl border border-border p-3 sm:p-4 hover:border-emerald-300 transition-all duration-300"
              >
                {/* Mobile Layout */}
                <div className="sm:hidden space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0">
                        <ArrowUpRight className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-foreground truncate">{transaction.description}</p>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 text-emerald-700">
                          {transaction.category}
                        </span>
                      </div>
                    </div>
                    <p className="text-base font-bold text-emerald-600 whitespace-nowrap">
                      +{formatCurrency(transaction.amount)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(transaction.date)}
                      </span>
                      <span>{transaction.paymentMethod}</span>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenModal(transaction)}
                        className="h-7 w-7 hover:bg-blue-100 hover:text-blue-600"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(transaction.id)}
                        className="h-7 w-7 text-destructive hover:bg-red-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden sm:flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-md">
                    <ArrowUpRight className="w-6 h-6 text-white" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-foreground truncate">{transaction.description}</p>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                        {transaction.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(transaction.date)}
                      </span>
                      <span>{transaction.paymentMethod}</span>
                    </div>
                  </div>
                  
                  <p className="text-xl font-bold text-emerald-600">
                    +{formatCurrency(transaction.amount)}
                  </p>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenModal(transaction)}
                      className="h-8 w-8 hover:bg-blue-100 hover:text-blue-600"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(transaction.id)}
                      className="h-8 w-8 text-destructive hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {filteredTransactions.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 text-muted-foreground"
            >
              <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No income records found for this period.</p>
            </motion.div>
          )}
        </motion.div>

        {/* Add/Edit Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="w-[95vw] max-w-md sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                {editingTransaction ? 'Edit Income' : 'Record New Income'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="grid gap-3 sm:gap-4 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(v) => setFormData({ ...formData, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {incomeCategories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., Sales from Store A"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={(v) => setFormData({ ...formData, paymentMethod: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentMethods.map(m => (
                        <SelectItem key={m} value={m}>{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reference">Reference (Optional)</Label>
                <Input
                  id="reference"
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  placeholder="e.g., Invoice #INV-001"
                />
              </div>
            </div>
            
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button 
                onClick={handleSave} 
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white w-full sm:w-auto"
              >
                {editingTransaction ? 'Update' : 'Record'} Income
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
