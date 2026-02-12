import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  ShoppingBag,
  Calendar,
  Filter,
  Edit,
  Trash2,
  FileText,
  Download,
  User,
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertTriangle,
  Copy,
  DollarSign,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { toast } from '@/hooks/use-toast';
import {
  formatCurrency,
  formatDate,
  generateId,
  getCustomers,
  getSalesOrders,
  saveSalesOrder,
  deleteSalesOrder,
  createBackorder,
  calculateOrderProfit,
  getInventory,
  getWarehouses,
  initializeSampleData,
  SalesOrder,
  SalesOrderItem,
} from '@/lib/localStorage';
import { cn } from '@/lib/utils';
import { exportToCSV } from '@/lib/export';

export default function SalesOrders() {
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState(false);
  const [isFulfillModalOpen, setIsFulfillModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<SalesOrder | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<SalesOrder | null>(null);

  useEffect(() => {
    initializeSampleData();
    loadData();
  }, []);

  const loadData = () => {
    setOrders(getSalesOrders());
  };

  const customers = useMemo(() => getCustomers(), []);
  const inventory = useMemo(() => getInventory(), []);
  const warehouses = useMemo(() => getWarehouses(), []);

  const [formData, setFormData] = useState({
    customerId: '',
    customer: '',
    date: new Date().toISOString().split('T')[0],
    deliveryDate: '',
    items: [{ id: '', productId: '', name: '', quantity: 1, fulfilledQuantity: 0, price: 0, cost: 0, total: 0, warehouseId: '' }] as SalesOrderItem[],
  });

  const [dispatchForm, setDispatchForm] = useState({
    vehicleNumber: '',
    driverName: '',
    driverPhone: '',
    trackingNumber: '',
    courierName: '',
    estimatedDelivery: '',
  });

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || o.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter(o => ['draft', 'confirmed', 'processing'].includes(o.status)).length,
    partial: orders.filter(o => o.status === 'partial').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    backorders: orders.filter(o => o.isBackorder).length,
    totalValue: orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0),
    totalProfit: orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (o.profit || 0), 0),
  }), [orders]);

  const handleOpenModal = (order?: SalesOrder) => {
    if (order) {
      setEditingOrder(order);
      setFormData({
        customerId: order.customerId,
        customer: order.customer,
        date: order.date.split('T')[0],
        deliveryDate: order.deliveryDate.split('T')[0],
        items: order.items,
      });
    } else {
      setEditingOrder(null);
      setFormData({
        customerId: '',
        customer: '',
        date: new Date().toISOString().split('T')[0],
        deliveryDate: '',
        items: [{ id: generateId(), productId: '', name: '', quantity: 1, fulfilledQuantity: 0, price: 0, cost: 0, total: 0, warehouseId: '' }],
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const total = formData.items.reduce((sum, item) => sum + item.total, 0);
    const customer = customers.find(c => c.id === formData.customerId);
    
    const orderData: SalesOrder = {
      id: editingOrder?.id || generateId(),
      orderNumber: editingOrder?.orderNumber || `SO-${String(orders.length + 1).padStart(4, '0')}`,
      customerId: formData.customerId,
      customer: customer?.name || formData.customer,
      date: formData.date,
      deliveryDate: formData.deliveryDate,
      items: formData.items.filter(i => i.productId && i.quantity > 0),
      total,
      status: editingOrder?.status || 'draft',
      packingStatus: editingOrder?.packingStatus || 'not_started',
      dispatchDetails: editingOrder?.dispatchDetails,
      profit: editingOrder?.profit,
      isBackorder: editingOrder?.isBackorder,
      parentOrderId: editingOrder?.parentOrderId,
    };

    saveSalesOrder(orderData);
    loadData();
    setIsModalOpen(false);
    toast({ title: editingOrder ? 'Order Updated' : 'Order Created', description: `${orderData.orderNumber} has been ${editingOrder ? 'updated' : 'created'}.` });
  };

  const handleDelete = (id: string) => {
    deleteSalesOrder(id);
    loadData();
    toast({ title: 'Order Deleted', description: 'Sales order has been removed.' });
  };

  const handleStatusChange = (id: string, status: SalesOrder['status']) => {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    
    const updated = { ...order, status };
    if (status === 'delivered') {
      updated.profit = calculateOrderProfit(id);
    }
    saveSalesOrder(updated);
    loadData();
    toast({ title: 'Status Updated', description: `Order status changed to ${status}.` });
  };

  const handlePackingStatusChange = (id: string, packingStatus: SalesOrder['packingStatus']) => {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    
    saveSalesOrder({ ...order, packingStatus });
    loadData();
    toast({ title: 'Packing Status Updated', description: `Packing status changed to ${packingStatus?.replace('_', ' ') || 'unknown'}.` });
  };

  const handleOpenDispatchModal = (order: SalesOrder) => {
    setSelectedOrder(order);
    setDispatchForm({
      vehicleNumber: order.dispatchDetails?.vehicleNumber || '',
      driverName: order.dispatchDetails?.driverName || '',
      driverPhone: order.dispatchDetails?.driverPhone || '',
      trackingNumber: order.dispatchDetails?.trackingNumber || '',
      courierName: order.dispatchDetails?.courierName || '',
      estimatedDelivery: order.dispatchDetails?.estimatedDelivery?.split('T')[0] || '',
    });
    setIsDispatchModalOpen(true);
  };

  const handleSaveDispatch = () => {
    if (!selectedOrder) return;
    
    const updated: SalesOrder = {
      ...selectedOrder,
      status: 'shipped',
      dispatchDetails: {
        ...selectedOrder.dispatchDetails,
        dispatchDate: new Date().toISOString(),
        ...dispatchForm,
        estimatedDelivery: dispatchForm.estimatedDelivery ? new Date(dispatchForm.estimatedDelivery).toISOString() : undefined,
      },
    };
    
    saveSalesOrder(updated);
    loadData();
    setIsDispatchModalOpen(false);
    toast({ title: 'Dispatch Recorded', description: `Order ${selectedOrder.orderNumber} has been dispatched.` });
  };

  const handleOpenFulfillModal = (order: SalesOrder) => {
    setSelectedOrder(order);
    setIsFulfillModalOpen(true);
  };

  const handleFulfillItem = (itemId: string, fulfilledQty: number) => {
    if (!selectedOrder) return;
    
    const updatedItems = selectedOrder.items.map(item => 
      item.id === itemId ? { ...item, fulfilledQuantity: Math.min(fulfilledQty, item.quantity) } : item
    );
    
    const allFulfilled = updatedItems.every(item => item.fulfilledQuantity >= item.quantity);
    const anyFulfilled = updatedItems.some(item => item.fulfilledQuantity > 0);
    
    const updated: SalesOrder = {
      ...selectedOrder,
      items: updatedItems,
      status: allFulfilled ? 'packed' : anyFulfilled ? 'partial' : selectedOrder.status,
      packingStatus: allFulfilled ? 'completed' : anyFulfilled ? 'in_progress' : 'not_started',
    };
    
    saveSalesOrder(updated);
    setSelectedOrder(updated);
    loadData();
  };

  const handleCreateBackorder = (orderId: string) => {
    const backorder = createBackorder(orderId);
    if (backorder) {
      loadData();
      toast({ title: 'Backorder Created', description: `Backorder ${backorder.orderNumber} has been created for unfulfilled items.` });
    } else {
      toast({ title: 'No Backorder Needed', description: 'All items are fulfilled.', variant: 'destructive' });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-muted text-muted-foreground';
      case 'confirmed': return 'bg-info/10 text-info';
      case 'processing': return 'bg-warning/10 text-warning';
      case 'packed': return 'bg-purple-500/10 text-purple-600';
      case 'shipped': return 'bg-primary/10 text-primary';
      case 'delivered': return 'bg-success/10 text-success';
      case 'partial': return 'bg-orange-500/10 text-orange-600';
      case 'cancelled': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getPackingStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'in_progress': return <Clock className="w-4 h-4 text-warning" />;
      default: return <Package className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const handleExport = () => {
    const exportData = filteredOrders.map(order => ({
      orderNumber: order.orderNumber,
      customer: order.customer,
      date: formatDate(order.date),
      deliveryDate: order.deliveryDate ? formatDate(order.deliveryDate) : '',
      total: order.total,
      status: order.status,
      packingStatus: order.packingStatus,
    }));
    exportToCSV(exportData, 'sales_orders', {
      orderNumber: 'Order #',
      customer: 'Customer',
      date: 'Order Date',
      deliveryDate: 'Delivery Date',
      total: 'Total',
      status: 'Status',
      packingStatus: 'Packing Status',
    });
    toast({ title: 'Export Complete', description: 'Sales orders exported successfully.' });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { id: generateId(), productId: '', name: '', quantity: 1, fulfilledQuantity: 0, price: 0, cost: 0, total: 0, warehouseId: '' }],
    });
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const newItems = [...formData.items];
    if (field === 'productId') {
      const product = inventory.find(p => p.id === value);
      if (product) {
        newItems[index] = {
          ...newItems[index],
          productId: product.id,
          name: product.name,
          price: product.price,
          cost: product.cost,
          warehouseId: product.warehouseId,
          total: newItems[index].quantity * product.price,
        };
      }
    } else {
      newItems[index] = { ...newItems[index], [field]: value };
      if (field === 'quantity' || field === 'price') {
        newItems[index].total = newItems[index].quantity * newItems[index].price;
      }
    }
    setFormData({ ...formData, items: newItems });
  };

  const removeItem = (index: number) => {
    setFormData({ ...formData, items: formData.items.filter((_, i) => i !== index) });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-success" />
              </div>
              Sales Orders
            </h1>
            <p className="text-muted-foreground mt-1">Manage orders, fulfillment, packing, and dispatch</p>
          </motion.div>
          
<motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExport} className="hidden sm:flex">
                <Download className="w-4 h-4 sm:mr-2" />
                <span className="hidden lg:inline">Export</span>
              </Button>
              <Button onClick={() => handleOpenModal()}>
              <Plus className="w-4 h-4 mr-2" />
              New Order
            </Button>
            </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-7 gap-4"
        >
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Orders</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Partial</p>
            <p className="text-2xl font-bold text-orange-500">{stats.partial}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Shipped</p>
            <p className="text-2xl font-bold text-info">{stats.shipped}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Backorders</p>
            <p className="text-2xl font-bold text-destructive">{stats.backorders}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Value</p>
            <p className="text-2xl font-bold text-success">{formatCurrency(stats.totalValue)}</p>
          </div>
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Total Profit</p>
            <p className="text-2xl font-bold text-success">{formatCurrency(stats.totalProfit)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="partial">Partial</SelectItem>
              <SelectItem value="packed">Packed</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          <AnimatePresence>
            {filteredOrders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.03 }}
                className={cn(
                  "bg-card rounded-xl border p-5 hover:shadow-lg transition-all",
                  order.isBackorder ? "border-destructive/50 bg-destructive/5" : "border-border"
                )}
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    <div className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center",
                      order.isBackorder ? "bg-destructive/10" : "bg-success/10"
                    )}>
                      <FileText className={cn("w-6 h-6", order.isBackorder ? "text-destructive" : "text-success")} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-foreground">{order.orderNumber}</p>
                        {order.isBackorder && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive">
                            Backorder
                          </span>
                        )}
                        <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium capitalize', getStatusColor(order.status))}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {order.customer}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          {getPackingStatusIcon(order.packingStatus)}
                          Packing: {order.packingStatus?.replace('_', ' ') || 'N/A'}
                        </span>
                        {order.dispatchDetails?.trackingNumber && (
                          <span className="text-xs text-info flex items-center gap-1">
                            <Truck className="w-3 h-3" />
                            {order.dispatchDetails.trackingNumber}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      {formatDate(order.date)}
                    </span>
                    <div className="text-right">
                      <span className="font-bold text-lg text-foreground">{formatCurrency(order.total)}</span>
                      {order.profit !== undefined && (
                        <p className="text-xs text-success flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          Profit: {formatCurrency(order.profit)}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleOpenFulfillModal(order)}>
                      <Package className="w-4 h-4 mr-1" />
                      Fulfill
                    </Button>
                    {order.status === 'packed' && (
                      <Button variant="outline" size="sm" onClick={() => handleOpenDispatchModal(order)}>
                        <Truck className="w-4 h-4 mr-1" />
                        Dispatch
                      </Button>
                    )}
                    {order.status === 'partial' && (
                      <Button variant="outline" size="sm" onClick={() => handleCreateBackorder(order.id)} className="text-destructive">
                        <Copy className="w-4 h-4 mr-1" />
                        Create Backorder
                      </Button>
                    )}
                    <Select value={order.status} onValueChange={(v: SalesOrder['status']) => handleStatusChange(order.id, v)}>
                      <SelectTrigger className="w-28 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="partial">Partial</SelectItem>
                        <SelectItem value="packed">Packed</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenModal(order)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(order.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filteredOrders.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">No orders found.</div>
          )}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>{editingOrder ? 'Edit Sales Order' : 'Create Sales Order'}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Customer</Label>
                  <Select value={formData.customerId} onValueChange={(v) => {
                    const customer = customers.find(c => c.id === v);
                    setFormData({ ...formData, customerId: v, customer: customer?.name || '' });
                  }}>
                    <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                    <SelectContent>
                      {customers.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Order Date</Label>
                  <Input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Expected Delivery Date</Label>
                <Input type="date" value={formData.deliveryDate} onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })} />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addItem}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Item
                  </Button>
                </div>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-2">Product</th>
                        <th className="text-center p-2 w-20">Qty</th>
                        <th className="text-center p-2 w-24">Price</th>
                        <th className="text-center p-2 w-24">Total</th>
                        <th className="w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {formData.items.map((item, index) => (
                        <tr key={index}>
                          <td className="p-2">
                            <Select value={item.productId} onValueChange={(v) => updateItem(index, 'productId', v)}>
                              <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                              <SelectContent>
                                {inventory.filter(p => p.status === 'active').map(p => (
                                  <SelectItem key={p.id} value={p.id}>{p.name} ({p.quantity} available)</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-2">
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                              className="text-center"
                            />
                          </td>
                          <td className="p-2">
                            <Input
                              type="number"
                              value={item.price}
                              onChange={(e) => updateItem(index, 'price', Number(e.target.value))}
                              className="text-center"
                            />
                          </td>
                          <td className="p-2 text-center font-medium">{formatCurrency(item.total)}</td>
                          <td className="p-2">
                            {formData.items.length > 1 && (
                              <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)}>
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-right font-bold text-lg">
                  Total: {formatCurrency(formData.items.reduce((sum, item) => sum + item.total, 0))}
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>{editingOrder ? 'Update' : 'Create'} Order</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isDispatchModalOpen} onOpenChange={setIsDispatchModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dispatch Order - {selectedOrder?.orderNumber}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Vehicle Number</Label>
                  <Input
                    value={dispatchForm.vehicleNumber}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, vehicleNumber: e.target.value })}
                    placeholder="ABC-1234"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Driver Name</Label>
                  <Input
                    value={dispatchForm.driverName}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, driverName: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Driver Phone</Label>
                  <Input
                    value={dispatchForm.driverPhone}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, driverPhone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Courier Name</Label>
                  <Input
                    value={dispatchForm.courierName}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, courierName: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tracking Number</Label>
                  <Input
                    value={dispatchForm.trackingNumber}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, trackingNumber: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Estimated Delivery</Label>
                  <Input
                    type="date"
                    value={dispatchForm.estimatedDelivery}
                    onChange={(e) => setDispatchForm({ ...dispatchForm, estimatedDelivery: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDispatchModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveDispatch}>
                <Truck className="w-4 h-4 mr-2" />
                Dispatch Now
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isFulfillModalOpen} onOpenChange={setIsFulfillModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Fulfill Order - {selectedOrder?.orderNumber}</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-3">Product</th>
                      <th className="text-center p-3">Ordered</th>
                      <th className="text-center p-3">Fulfilled</th>
                      <th className="text-center p-3">Pending</th>
                      <th className="text-center p-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {selectedOrder?.items.map((item) => {
                      const pending = item.quantity - item.fulfilledQuantity;
                      return (
                        <tr key={item.id}>
                          <td className="p-3 font-medium">{item.name}</td>
                          <td className="p-3 text-center">{item.quantity}</td>
                          <td className="p-3 text-center">
                            <span className={cn(
                              "font-medium",
                              item.fulfilledQuantity >= item.quantity ? "text-success" : "text-warning"
                            )}>
                              {item.fulfilledQuantity}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <span className={cn(pending > 0 ? "text-destructive" : "text-success")}>
                              {pending}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center justify-center gap-2">
                              <Input
                                type="number"
                                defaultValue={item.fulfilledQuantity}
                                min={0}
                                max={item.quantity}
                                className="w-20 text-center"
                                onBlur={(e) => handleFulfillItem(item.id, Number(e.target.value))}
                              />
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleFulfillItem(item.id, item.quantity)}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Fulfillment Progress</span>
                  <span className="font-medium">
                    {selectedOrder?.items.reduce((sum, i) => sum + i.fulfilledQuantity, 0)} / {selectedOrder?.items.reduce((sum, i) => sum + i.quantity, 0)} items
                  </span>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsFulfillModalOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
