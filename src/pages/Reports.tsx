import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  Users,
  FileText,
  ShoppingCart,
  Wallet,
  ArrowRight,
  Calendar,
  Download,
  Sparkles,
  Activity,
  CreditCard,
  Building2,
  Truck,
  Receipt,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import {
  getTransactions,
  getInventory,
  getCustomers,
  getInvoices,
  getSalesOrders,
  formatCurrency,
  getSuppliers,
} from '@/lib/localStorage';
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
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';

const COLORS = ['#3B82F6', '#14B8A6', '#F59E0B', '#10B981', '#0EA5E9', '#6366F1', '#EF4444', '#22C55E'];

const GRADIENT_COLORS = [
  'from-blue-500 to-cyan-500',
  'from-emerald-500 to-teal-500',
  'from-orange-500 to-amber-500',
  'from-teal-500 to-cyan-500',
  'from-sky-500 to-blue-500',
  'from-amber-500 to-yellow-500',
  'from-indigo-500 to-blue-500',
  'from-cyan-500 to-teal-500',
  'from-lime-500 to-emerald-500',
  'from-red-500 to-orange-500',
];

interface ReportCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  href: string;
  stats?: string;
  trend?: number;
}

function ReportCard({ title, description, icon, color, href, stats, trend }: ReportCardProps) {
  return (
    <NavLink to={href}>
      <motion.div
        whileHover={{ scale: 1.03, y: -8 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        className={`bg-gradient-to-br ${color} rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-5 text-white shadow-lg hover:shadow-2xl transition-all cursor-pointer h-full relative overflow-hidden group`}
      >
        <div className="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-white/10 rounded-full -translate-y-12 sm:-translate-y-16 translate-x-12 sm:translate-x-16 group-hover:scale-150 transition-transform duration-500" />
        <div className="absolute bottom-0 left-0 w-16 sm:w-24 h-16 sm:h-24 bg-white/5 rounded-full translate-y-8 sm:translate-y-12 -translate-x-8 sm:-translate-x-12" />
        
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-2 sm:mb-4">
            <motion.div 
              className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl sm:rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg"
              whileHover={{ rotate: 10, scale: 1.1 }}
            >
              {icon}
            </motion.div>
            <motion.div
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="hidden sm:flex items-center gap-1 bg-white/20 rounded-full px-2 py-1"
            >
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
            </motion.div>
          </div>
          <h3 className="font-bold text-sm sm:text-base lg:text-lg mb-0.5 sm:mb-1">{title}</h3>
          <p className="text-xs sm:text-sm opacity-80 mb-2 sm:mb-3 hidden sm:block">{description}</p>
          <div className="flex items-center justify-between">
            {stats && (
              <span className="text-base sm:text-lg lg:text-xl font-bold">{stats}</span>
            )}
            {trend !== undefined && (
              <span className={`flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full ${trend >= 0 ? 'bg-white/20' : 'bg-red-500/30'}`}>
                {trend >= 0 ? <ArrowUpRight className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> : <ArrowDownRight className="w-2.5 h-2.5 sm:w-3 sm:h-3" />}
                {Math.abs(trend).toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </NavLink>
  );
}

export default function Reports() {
  const transactions = getTransactions();
  const inventory = getInventory();
  const customers = getCustomers();
  const invoices = getInvoices();
  const salesOrders = getSalesOrders();
  const suppliers = getSuppliers();

  const stats = useMemo(() => {
    const today = new Date();
    const thisMonth = transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === today.getMonth() && tDate.getFullYear() === today.getFullYear();
    });

    const totalIncome = thisMonth.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = thisMonth.filter(t => t.type === 'expense' || t.type === 'petty_cash').reduce((sum, t) => sum + t.amount, 0);
    const netProfit = totalIncome - totalExpenses;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

    const lowStockCount = inventory.filter(i => i.quantity <= i.minStock).length;
    const pendingInvoices = invoices.filter(i => i.status === 'sent').length;
    const overdueInvoices = invoices.filter(i => i.status === 'overdue').length;
    const totalOutstanding = customers.reduce((sum, c) => sum + c.outstanding, 0);

    return {
      totalIncome,
      totalExpenses,
      netProfit,
      profitMargin,
      inventoryCount: inventory.length,
      lowStockCount,
      customerCount: customers.length,
      supplierCount: suppliers.length,
      pendingInvoices,
      overdueInvoices,
      totalOutstanding,
      salesOrderCount: salesOrders.length,
    };
  }, [transactions, inventory, customers, invoices, salesOrders, suppliers]);

  const monthlyData = useMemo(() => {
    const months: { month: string; income: number; expense: number; profit: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStr = date.toLocaleDateString('en-US', { month: 'short' });
      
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

  const incomeByCategory = useMemo(() => {
    const data: Record<string, number> = {};
    transactions.filter(t => t.type === 'income').forEach(t => {
      data[t.category] = (data[t.category] || 0) + t.amount;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [transactions]);

  const expenseByCategory = useMemo(() => {
    const data: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      data[t.category] = (data[t.category] || 0) + t.amount;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [transactions]);

  const inventoryByCategory = useMemo(() => {
    const data: Record<string, number> = {};
    inventory.forEach(item => {
      data[item.category] = (data[item.category] || 0) + item.quantity;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [inventory]);

  const performanceData = useMemo(() => {
    return [
      { subject: 'Revenue', A: Math.min(100, (stats.totalIncome / 100000) * 100), fullMark: 100 },
      { subject: 'Profit', A: stats.netProfit > 0 ? Math.min(100, stats.profitMargin + 50) : 20, fullMark: 100 },
      { subject: 'Inventory', A: Math.min(100, (inventory.length / 50) * 100), fullMark: 100 },
      { subject: 'Customers', A: Math.min(100, (customers.length / 20) * 100), fullMark: 100 },
      { subject: 'Orders', A: Math.min(100, (salesOrders.length / 20) * 100), fullMark: 100 },
    ];
  }, [stats, inventory, customers, salesOrders]);

  const reportCards = [
    {
      title: 'Profit & Loss',
      description: 'Complete P&L statement',
      icon: <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[0],
      href: '/pnl',
      stats: formatCurrency(stats.netProfit),
      trend: stats.profitMargin,
    },
    {
      title: 'Income Report',
      description: 'Revenue analysis',
      icon: <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[1],
      href: '/income',
      stats: formatCurrency(stats.totalIncome),
      trend: 12.5,
    },
    {
      title: 'Expense Report',
      description: 'Cost breakdown',
      icon: <TrendingDown className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[9],
      href: '/expenses',
      stats: formatCurrency(stats.totalExpenses),
      trend: -5.2,
    },
    {
      title: 'Inventory Report',
      description: 'Stock analysis',
      icon: <Package className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[3],
      href: '/inventory',
      stats: `${stats.inventoryCount} items`,
    },
    {
      title: 'Customer Report',
      description: 'Customer insights',
      icon: <Users className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[5],
      href: '/customers',
      stats: `${stats.customerCount}`,
    },
    {
      title: 'Invoice Report',
      description: 'Billing status',
      icon: <FileText className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[4],
      href: '/invoices',
      stats: `${stats.pendingInvoices} pending`,
    },
    {
      title: 'Sales Orders',
      description: 'Order tracking',
      icon: <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[6],
      href: '/sales-orders',
      stats: `${stats.salesOrderCount}`,
    },
    {
      title: 'Petty Cash',
      description: 'Cash flow',
      icon: <Wallet className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[2],
      href: '/petty-cash',
      stats: 'View',
    },
    {
      title: 'Balance Sheet',
      description: 'Assets & liabilities',
      icon: <Layers className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[0],
      href: '/balance-sheet',
      stats: 'View',
    },
    {
      title: 'Cash Flow',
      description: 'Money movement',
      icon: <Activity className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[8],
      href: '/cash-flow',
      stats: 'View',
    },
    {
      title: 'Tax Reports',
      description: 'Tax summary',
      icon: <Receipt className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[5],
      href: '/tax-reports',
      stats: 'View',
    },
    {
      title: 'Supplier Report',
      description: 'Vendor analysis',
      icon: <Building2 className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7" />,
      color: GRADIENT_COLORS[7],
      href: '/suppliers',
      stats: `${stats.supplierCount}`,
    },
  ];

  return (
    <MainLayout>
      <div className="page-transition space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <motion.div 
                className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 flex items-center justify-center shadow-xl animate-gradient-shift"
                whileHover={{ scale: 1.1, rotate: 10 }}
                style={{ backgroundSize: '200% 200%' }}
              >
                <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-white" />
              </motion.div>
              <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 bg-clip-text text-transparent animate-gradient-shift" style={{ backgroundSize: '200% 200%' }}>
                Reports & Analytics
              </span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Comprehensive business insights and analytics</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2"
          >
            <Button 
              variant="outline" 
              className="hidden sm:flex hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 border-blue-200"
            >
              <Calendar className="w-4 h-4 mr-2 text-blue-600" />
              Schedule
            </Button>
            <Button className="bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 hover:from-blue-600 hover:via-cyan-600 hover:to-teal-600 text-white shadow-lg hover:shadow-xl transition-all flex-1 sm:flex-none">
              <Download className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Export All</span>
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          <motion.div 
            className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-5 text-white shadow-xl hover:shadow-emerald-500/40 transition-all relative overflow-hidden group"
            whileHover={{ scale: 1.02, y: -5 }}
          >
            <div className="absolute top-0 right-0 w-28 sm:w-40 h-28 sm:h-40 bg-white/10 rounded-full -translate-y-14 sm:-translate-y-20 translate-x-14 sm:translate-x-20 group-hover:scale-125 transition-transform" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/20 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <span className="text-xs sm:text-sm opacity-90">Total Income</span>
              </div>
              <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{formatCurrency(stats.totalIncome)}</p>
              <div className="hidden sm:flex items-center gap-1 mt-2 text-xs bg-white/20 rounded-full px-2 py-1 w-fit">
                <ArrowUpRight className="w-3 h-3" />
                <span>+12.5% vs last period</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className="bg-gradient-to-br from-red-500 to-orange-600 rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-5 text-white shadow-xl hover:shadow-red-500/40 transition-all relative overflow-hidden group"
            whileHover={{ scale: 1.02, y: -5 }}
          >
            <div className="absolute top-0 right-0 w-28 sm:w-40 h-28 sm:h-40 bg-white/10 rounded-full -translate-y-14 sm:-translate-y-20 translate-x-14 sm:translate-x-20 group-hover:scale-125 transition-transform" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/20 flex items-center justify-center">
                  <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <span className="text-xs sm:text-sm opacity-90">Total Expenses</span>
              </div>
              <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{formatCurrency(stats.totalExpenses)}</p>
              <div className="hidden sm:flex items-center gap-1 mt-2 text-xs bg-white/20 rounded-full px-2 py-1 w-fit">
                <ArrowDownRight className="w-3 h-3" />
                <span>-5.2% vs last period</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className={`bg-gradient-to-br ${stats.netProfit >= 0 ? 'from-blue-500 to-indigo-600' : 'from-gray-500 to-gray-600'} rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-5 text-white shadow-xl transition-all relative overflow-hidden group`}
            whileHover={{ scale: 1.02, y: -5 }}
          >
            <div className="absolute top-0 right-0 w-28 sm:w-40 h-28 sm:h-40 bg-white/10 rounded-full -translate-y-14 sm:-translate-y-20 translate-x-14 sm:translate-x-20 group-hover:scale-125 transition-transform" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/20 flex items-center justify-center">
                  <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <span className="text-xs sm:text-sm opacity-90">Net Profit</span>
              </div>
              <p className="text-lg sm:text-2xl lg:text-3xl font-bold">
                {stats.netProfit >= 0 ? '+' : ''}{formatCurrency(stats.netProfit)}
              </p>
              <div className="hidden sm:flex items-center gap-1 mt-2 text-xs bg-white/20 rounded-full px-2 py-1 w-fit">
                <Sparkles className="w-3 h-3" />
                <span>{stats.profitMargin.toFixed(1)}% margin</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-5 text-white shadow-xl hover:shadow-amber-500/40 transition-all relative overflow-hidden group"
            whileHover={{ scale: 1.02, y: -5 }}
          >
            <div className="absolute top-0 right-0 w-28 sm:w-40 h-28 sm:h-40 bg-white/10 rounded-full -translate-y-14 sm:-translate-y-20 translate-x-14 sm:translate-x-20 group-hover:scale-125 transition-transform" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/20 flex items-center justify-center">
                  <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <span className="text-xs sm:text-sm opacity-90">Outstanding</span>
              </div>
              <p className="text-lg sm:text-2xl lg:text-3xl font-bold">{formatCurrency(stats.totalOutstanding)}</p>
              <div className="hidden sm:flex items-center gap-1 mt-2 text-xs bg-white/20 rounded-full px-2 py-1 w-fit">
                <FileText className="w-3 h-3" />
                <span>{stats.overdueInvoices} overdue</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
            <h2 className="text-base sm:text-lg font-semibold">Available Reports</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {reportCards.map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
              >
                <ReportCard {...card} />
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-sm sm:text-base lg:text-lg font-semibold flex items-center gap-2">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-r from-blue-500 to-cyan-600 animate-pulse"></div>
                12-Month Financial Trend
              </h3>
            </div>
            <div className="h-48 sm:h-64 lg:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="incomeGradFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="expenseGradFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area type="monotone" dataKey="income" name="Income" stroke="#10B981" fill="url(#incomeGradFill)" strokeWidth={2} />
                  <Area type="monotone" dataKey="expense" name="Expense" stroke="#EF4444" fill="url(#expenseGradFill)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-sm sm:text-base lg:text-lg font-semibold flex items-center gap-2">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 animate-pulse"></div>
                Business Performance
              </h3>
            </div>
            <div className="h-48 sm:h-64 lg:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={performanceData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="subject" fontSize={10} stroke="hsl(var(--muted-foreground))" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} fontSize={9} />
                  <Radar name="Performance" dataKey="A" stroke="#14B8A6" fill="#14B8A6" fillOpacity={0.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-sm sm:text-base lg:text-lg font-semibold flex items-center gap-2">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 animate-pulse"></div>
                Income by Category
              </h3>
            </div>
            {incomeByCategory.length > 0 ? (
              <div className="h-48 sm:h-64 lg:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incomeByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {incomeByCategory.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 sm:h-64 lg:h-72 flex items-center justify-center text-muted-foreground text-sm">
                No income data available
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-sm sm:text-base lg:text-lg font-semibold flex items-center gap-2">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 animate-pulse"></div>
                Expenses by Category
              </h3>
            </div>
            {expenseByCategory.length > 0 ? (
              <div className="h-48 sm:h-64 lg:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={expenseByCategory} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis type="number" tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} fontSize={10} />
                    <YAxis dataKey="name" type="category" width={60} fontSize={10} />
                    <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="value" fill="#F59E0B" radius={[0, 4, 4, 0]}>
                      {expenseByCategory.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 sm:h-64 lg:h-72 flex items-center justify-center text-muted-foreground text-sm">
                No expense data available
              </div>
            )}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 shadow-sm hover:shadow-xl transition-all"
        >
          <h3 className="text-sm sm:text-base lg:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 animate-pulse"></div>
            Monthly Income vs Expenses Comparison
          </h3>
          <div className="h-56 sm:h-72 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <defs>
                  <linearGradient id="incomeBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={1} />
                    <stop offset="100%" stopColor="#14B8A6" stopOpacity={0.8} />
                  </linearGradient>
                  <linearGradient id="expenseBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity={1} />
                    <stop offset="100%" stopColor="#F97316" stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="income" name="Income" fill="url(#incomeBarGrad)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="url(#expenseBarGrad)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6"
        >
          <div className="lg:col-span-2 bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6 shadow-sm hover:shadow-xl transition-all">
            <h3 className="text-sm sm:text-base lg:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2">
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-gradient-to-r from-cyan-500 to-teal-500 animate-pulse"></div>
              Inventory Distribution
            </h3>
            {inventoryByCategory.length > 0 ? (
              <div className="h-48 sm:h-56 lg:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={inventoryByCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis dataKey="name" fontSize={10} />
                    <YAxis fontSize={10} />
                    <Tooltip contentStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="value" name="Quantity" radius={[4, 4, 0, 0]}>
                      {inventoryByCategory.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 sm:h-56 lg:h-64 flex items-center justify-center text-muted-foreground text-sm">
                No inventory data available
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl sm:rounded-2xl p-4 sm:p-6 text-white">
            <h3 className="text-sm sm:text-base lg:text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
              Quick Insights
            </h3>
            <div className="space-y-2 sm:space-y-3 lg:space-y-4">
              <div className="p-2 sm:p-3 bg-white/10 rounded-lg hover:bg-white/15 transition-colors">
                <p className="text-xs sm:text-sm opacity-75">Total Products</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">{stats.inventoryCount}</p>
              </div>
              <div className="p-2 sm:p-3 bg-white/10 rounded-lg hover:bg-white/15 transition-colors">
                <p className="text-xs sm:text-sm opacity-75">Low Stock Items</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-amber-400">{stats.lowStockCount}</p>
              </div>
              <div className="p-2 sm:p-3 bg-white/10 rounded-lg hover:bg-white/15 transition-colors">
                <p className="text-xs sm:text-sm opacity-75">Active Customers</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-emerald-400">{stats.customerCount}</p>
              </div>
              <div className="p-2 sm:p-3 bg-white/10 rounded-lg hover:bg-white/15 transition-colors">
                <p className="text-xs sm:text-sm opacity-75">Pending Invoices</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-cyan-400">{stats.pendingInvoices}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
