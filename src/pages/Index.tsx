import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  AlertTriangle,
  CreditCard,
  Wallet,
  Building,
  Truck,
  FileText,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { SalesChart } from '@/components/dashboard/SalesChart';
import { LowStockAlert } from '@/components/dashboard/LowStockAlert';
import {
  getTransactions,
  getInventory,
  getCustomers,
  getInvoices,
  formatCurrency,
  initializeSampleData,
  getTodayStats,
  getExpiringItems,
  getAccountBalances,
  getOutstanding,
  getSalesOrders,
  getDeliveryChallans,
  formatDate,
} from '@/lib/localStorage';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  useEffect(() => {
    initializeSampleData();
  }, []);

  const stats = useMemo(() => {
    const transactions = getTransactions();
    const inventory = getInventory();
    const customers = getCustomers();
    const invoices = getInvoices();

    const today = new Date();
    const thisMonth = transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === today.getMonth() && tDate.getFullYear() === today.getFullYear();
    });

    const totalIncome = thisMonth.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = thisMonth.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const profit = totalIncome - totalExpenses;

    const lowStockCount = inventory.filter(i => i.quantity <= i.minStock).length;
    const pendingInvoices = invoices.filter(i => i.status === 'sent').length;
    const totalOutstanding = customers.reduce((sum, c) => sum + c.outstanding, 0);

    return {
      totalIncome,
      totalExpenses,
      profit,
      inventoryCount: inventory.length,
      lowStockCount,
      customerCount: customers.length,
      pendingInvoices,
      totalOutstanding,
    };
  }, []);

  const todayStats = useMemo(() => getTodayStats(), []);
  const expiringItems = useMemo(() => getExpiringItems(7), []);
  const accountBalances = useMemo(() => getAccountBalances(), []);
  const outstanding = useMemo(() => getOutstanding(), []);
  const salesOrders = useMemo(() => getSalesOrders(), []);
  const deliveryChallans = useMemo(() => getDeliveryChallans(), []);

  return (
    <MainLayout>
      <div className="page-transition space-y-4 sm:space-y-6 lg:space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
            Dashboard
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Welcome back! Here's your business overview for today.
          </p>
        </motion.div>

        <section>
          <h2 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4">Quick Actions</h2>
          <QuickActions />
        </section>

        <section>
          <h2 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Today's Summary
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 lg:gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-primary/20"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                <span className="text-xs sm:text-sm text-muted-foreground">Today's Invoices</span>
              </div>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground">{todayStats.todayInvoices}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-gradient-to-br from-info/10 to-info/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-info/20"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-info" />
                <span className="text-xs sm:text-sm text-muted-foreground">Today's Orders</span>
              </div>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground">{todayStats.todayOrders}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-success/10 to-success/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-success/20"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
                <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
                <span className="text-xs sm:text-sm text-muted-foreground">Deliveries</span>
              </div>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground">{todayStats.todayDeliveries}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-emerald-500/20"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
                <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500" />
                <span className="text-xs sm:text-sm text-muted-foreground">Today's Revenue</span>
              </div>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-emerald-600">{formatCurrency(todayStats.todayRevenue)}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className={cn(
                "rounded-lg sm:rounded-xl p-3 sm:p-4 border col-span-2 sm:col-span-1",
                todayStats.todayProfit >= 0 
                  ? "bg-gradient-to-br from-success/10 to-success/5 border-success/20"
                  : "bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/20"
              )}
            >
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1 sm:mb-2">
                <DollarSign className={cn("w-4 h-4 sm:w-5 sm:h-5", todayStats.todayProfit >= 0 ? "text-success" : "text-destructive")} />
                <span className="text-xs sm:text-sm text-muted-foreground">Today's Profit</span>
              </div>
              <p className={cn("text-lg sm:text-xl lg:text-2xl font-bold", todayStats.todayProfit >= 0 ? "text-success" : "text-destructive")}>
                {formatCurrency(todayStats.todayProfit)}
              </p>
            </motion.div>
          </div>
        </section>

        <section>
          <h2 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4 flex items-center gap-2">
            <Building className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
            Account Balances
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-5 border border-border hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-success/10 flex items-center justify-center">
                  <Building className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-success" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-muted-foreground">Bank Balance</p>
                  <p className="text-base sm:text-lg lg:text-xl font-bold text-success truncate">{formatCurrency(accountBalances.bankBalance)}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 }}
              className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-5 border border-border hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-warning/10 flex items-center justify-center">
                  <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-warning" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-muted-foreground">Cash Balance</p>
                  <p className="text-base sm:text-lg lg:text-xl font-bold text-warning truncate">{formatCurrency(accountBalances.cashBalance)}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-5 border border-border hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-info/10 flex items-center justify-center">
                  <Wallet className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-info" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-muted-foreground">Wallet Balance</p>
                  <p className="text-base sm:text-lg lg:text-xl font-bold text-info truncate">{formatCurrency(accountBalances.walletBalance)}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25 }}
              className="bg-gradient-to-br from-primary to-info rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-5 text-white"
            >
              <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-white/20 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-white/80">Total Balance</p>
                  <p className="text-base sm:text-lg lg:text-xl font-bold truncate">{formatCurrency(accountBalances.totalBalance)}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
          <StatCard
            title="Monthly Income"
            value={formatCurrency(stats.totalIncome)}
            change={12.5}
            changeLabel="vs last month"
            icon={<TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />}
            variant="success"
            delay={0}
          />
          <StatCard
            title="Monthly Expenses"
            value={formatCurrency(stats.totalExpenses)}
            change={-5.2}
            changeLabel="vs last month"
            icon={<CreditCard className="w-5 h-5 sm:w-6 sm:h-6" />}
            variant="danger"
            delay={0.1}
          />
          <StatCard
            title="Receivables"
            value={formatCurrency(outstanding.receivables)}
            icon={<ArrowDownRight className="w-5 h-5 sm:w-6 sm:h-6" />}
            variant="warning"
            delay={0.2}
          />
          <StatCard
            title="Payables"
            value={formatCurrency(outstanding.payables)}
            icon={<ArrowUpRight className="w-5 h-5 sm:w-6 sm:h-6" />}
            variant="danger"
            delay={0.3}
          />
        </section>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-info/10 flex items-center justify-center">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-info" />
              </div>
              <div>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">{stats.inventoryCount}</p>
                <p className="text-xs text-muted-foreground">Products</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-warning" />
              </div>
              <div>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">{stats.lowStockCount}</p>
                <p className="text-xs text-muted-foreground">Low Stock</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              <div>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">{stats.customerCount}</p>
                <p className="text-xs text-muted-foreground">Customers</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.7 }}
            className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-info/10 flex items-center justify-center">
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-info" />
              </div>
              <div>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">{stats.pendingInvoices}</p>
                <p className="text-xs text-muted-foreground">Pending Invoices</p>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="lg:col-span-2 bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4">
              Revenue Overview (Last 7 Days)
            </h3>
            <SalesChart />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-destructive" />
              Expiring Items ({expiringItems.length})
            </h3>
            {expiringItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">No items expiring soon</p>
            ) : (
              <div className="space-y-2 sm:space-y-3 max-h-48 sm:max-h-64 overflow-y-auto">
                {expiringItems.map((item) => {
                  const daysUntilExpiry = Math.ceil(
                    (new Date(item.expiryDate!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                  );
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "p-2 sm:p-3 rounded-lg border",
                        daysUntilExpiry <= 3 
                          ? "bg-destructive/10 border-destructive/20" 
                          : "bg-warning/10 border-warning/20"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-xs sm:text-sm truncate">{item.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.quantity} {item.unit}s in stock
                          </p>
                        </div>
                        <div className="text-right ml-2">
                          <p className={cn(
                            "text-xs font-medium",
                            daysUntilExpiry <= 3 ? "text-destructive" : "text-warning"
                          )}>
                            {daysUntilExpiry} days
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(item.expiryDate!)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.45 }}
            className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4">
              Stock Alerts
            </h3>
            <LowStockAlert />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-6"
          >
            <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4">
              Recent Orders
            </h3>
            {salesOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent orders</p>
            ) : (
              <div className="space-y-2 sm:space-y-3">
                {salesOrders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-2 sm:p-3 bg-muted/30 rounded-lg">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-xs sm:text-sm truncate">{order.orderNumber}</p>
                      <p className="text-xs text-muted-foreground truncate">{order.customer}</p>
                    </div>
                    <div className="text-right ml-2">
                      <p className="font-medium text-xs sm:text-sm">{formatCurrency(order.total)}</p>
                      <span className={cn(
                        "text-xs px-1.5 sm:px-2 py-0.5 rounded-full",
                        order.status === 'confirmed' ? "bg-info/10 text-info" :
                        order.status === 'processing' ? "bg-warning/10 text-warning" :
                        order.status === 'shipped' ? "bg-primary/10 text-primary" :
                        order.status === 'delivered' ? "bg-success/10 text-success" :
                        "bg-muted text-muted-foreground"
                      )}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-6"
        >
          <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4">
            Recent Transactions
          </h3>
          <RecentTransactions />
        </motion.section>
      </div>
    </MainLayout>
  );
}
