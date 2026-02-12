import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, AlertCircle, Package, Clock, Check, ArrowRight, Plus, Filter, Copy } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getSalesOrders, saveSalesOrder, getCustomers, getInventory, formatCurrency, formatDate, generateId, createBackorder, initializeSampleData, SalesOrder } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function BackorderManagement() {
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => setOrders(getSalesOrders());

  const backorders = useMemo(() => orders.filter(o => o.isBackorder), [orders]);
  const partialOrders = useMemo(() => orders.filter(o => o.status === 'partial' && !o.isBackorder), [orders]);
  const inventory = useMemo(() => getInventory(), []);

  const filteredBackorders = useMemo(() => {
    const list = statusFilter === 'partial' ? partialOrders : backorders;
    return list.filter(o => o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) || o.customer.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [backorders, partialOrders, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    totalBackorders: backorders.length,
    pendingBackorders: backorders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length,
    partialOrders: partialOrders.length,
    backorderValue: backorders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0),
    unfulfilledItems: partialOrders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + (i.quantity - i.fulfilledQuantity), 0), 0),
  }), [backorders, partialOrders]);

  const handleCreateBackorder = (orderId: string) => {
    const backorder = createBackorder(orderId);
    if (backorder) {
      loadData();
      toast({ title: 'Backorder Created', description: `${backorder.orderNumber} created for unfulfilled items.` });
    } else {
      toast({ title: 'No Backorder Needed', description: 'All items are fulfilled.', variant: 'destructive' });
    }
  };

  const handleFulfillBackorder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    // Check inventory availability
    let canFulfill = true;
    order.items.forEach(item => {
      const product = inventory.find(p => p.id === item.productId);
      const pending = item.quantity - item.fulfilledQuantity;
      if (!product || product.quantity < pending) {
        canFulfill = false;
      }
    });

    if (!canFulfill) {
      toast({ title: 'Insufficient Stock', description: 'Not enough inventory to fulfill this backorder.', variant: 'destructive' });
      return;
    }

    const updatedItems = order.items.map(item => ({ ...item, fulfilledQuantity: item.quantity }));
    saveSalesOrder({ ...order, items: updatedItems, status: 'packed', packingStatus: 'completed' });
    loadData();
    toast({ title: 'Backorder Fulfilled', description: `${order.orderNumber} has been fulfilled.` });
  };

  const handleCancelBackorder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    saveSalesOrder({ ...order, status: 'cancelled' });
    loadData();
    toast({ title: 'Backorder Cancelled' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-success/10 text-success';
      case 'packed': case 'shipped': return 'bg-info/10 text-info';
      case 'partial': return 'bg-orange-500/10 text-orange-500';
      case 'cancelled': return 'bg-destructive/10 text-destructive';
      default: return 'bg-warning/10 text-warning';
    }
  };

  const getParentOrder = (parentId?: string) => orders.find(o => o.id === parentId);

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-orange-500" />
              </div>
              Backorder Management
            </h1>
            <p className="text-muted-foreground mt-1">Track and fulfill backorders and partial orders</p>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-orange-500/10 rounded-xl p-4 border border-orange-500/20">
            <p className="text-sm text-muted-foreground">Total Backorders</p>
            <p className="text-2xl font-bold text-orange-500">{stats.totalBackorders}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-warning">{stats.pendingBackorders}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Partial Orders</p>
            <p className="text-2xl font-bold text-info">{stats.partialOrders}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Unfulfilled Items</p>
            <p className="text-2xl font-bold text-destructive">{stats.unfulfilledItems}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Backorder Value</p>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(stats.backorderValue)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search orders..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Backorders</SelectItem>
              <SelectItem value="partial">Partial Orders</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <AnimatePresence>
            {filteredBackorders.map((order, idx) => {
              const parentOrder = getParentOrder(order.parentOrderId);
              const unfulfilledQty = order.items.reduce((sum, i) => sum + (i.quantity - i.fulfilledQuantity), 0);
              
              return (
                <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }} className={cn("bg-card rounded-xl border p-5", order.isBackorder ? "border-orange-500/30 bg-orange-500/5" : "border-border")}>
                  <div className="flex flex-col lg:flex-row lg:items-start gap-4 justify-between">
                    <div className="flex items-start gap-4">
                      <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", order.isBackorder ? "bg-orange-500/10" : "bg-warning/10")}>
                        {order.isBackorder ? <Copy className="w-6 h-6 text-orange-500" /> : <Package className="w-6 h-6 text-warning" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold">{order.orderNumber}</p>
                          {order.isBackorder && <span className="px-2 py-0.5 rounded-full text-xs bg-orange-500/10 text-orange-500">Backorder</span>}
                          <span className={cn("px-2 py-0.5 rounded-full text-xs capitalize", getStatusColor(order.status))}>{order.status}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{order.customer}</p>
                        {parentOrder && (
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <ArrowRight className="w-3 h-3" />From: {parentOrder.orderNumber}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">Created: {formatDate(order.date)}</p>
                      </div>
                    </div>

                    <div className="flex-1 px-4">
                      <p className="text-xs text-muted-foreground mb-2">Items ({order.items.length})</p>
                      <div className="space-y-2">
                        {order.items.slice(0, 3).map((item, i) => {
                          const product = inventory.find(p => p.id === item.productId);
                          const pending = item.quantity - item.fulfilledQuantity;
                          const available = product?.quantity || 0;
                          const canFulfill = available >= pending;
                          
                          return (
                            <div key={i} className="flex items-center justify-between text-sm">
                              <span className="truncate">{item.name}</span>
                              <div className="flex items-center gap-2">
                                <span className={cn("text-xs", canFulfill ? "text-success" : "text-destructive")}>
                                  {available} avail
                                </span>
                                <span className="font-medium">{item.fulfilledQuantity}/{item.quantity}</span>
                              </div>
                            </div>
                          );
                        })}
                        {order.items.length > 3 && <p className="text-xs text-muted-foreground">+{order.items.length - 3} more</p>}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Order Value</p>
                        <p className="font-bold text-lg">{formatCurrency(order.total)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Pending Items</p>
                        <p className="font-medium text-destructive">{unfulfilledQty}</p>
                      </div>
                      
                      {!order.isBackorder && order.status === 'partial' && (
                        <Button size="sm" onClick={() => handleCreateBackorder(order.id)} className="bg-orange-500 hover:bg-orange-600">
                          <Plus className="w-4 h-4 mr-1" />Create Backorder
                        </Button>
                      )}
                      {order.isBackorder && order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleFulfillBackorder(order.id)}>
                            <Check className="w-4 h-4 mr-1" />Fulfill
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleCancelBackorder(order.id)} className="text-destructive">
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filteredBackorders.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-success" />
              </div>
              <h3 className="text-lg font-semibold">No Backorders</h3>
              <p className="text-muted-foreground">All orders are fulfilled. Great job!</p>
            </div>
          )}
        </motion.div>
      </div>
    </MainLayout>
  );
}
