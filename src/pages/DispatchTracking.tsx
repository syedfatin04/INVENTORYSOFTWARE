import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Truck, MapPin, Phone, Clock, CheckCircle, XCircle, Navigation, Package, Calendar, Filter, Eye, RefreshCw } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getSalesOrders, saveSalesOrder, getDeliverySchedules, saveDeliverySchedule, getVehicles, getEmployees, formatCurrency, formatDate, generateId, initializeSampleData, SalesOrder, DeliverySchedule } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function DispatchTracking() {
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [schedules, setSchedules] = useState<DeliverySchedule[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [isPODModalOpen, setIsPODModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<SalesOrder | null>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<DeliverySchedule | null>(null);
  const [podForm, setPodForm] = useState({ signature: '', notes: '' });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => {
    setOrders(getSalesOrders().filter(o => o.status === 'shipped' || o.status === 'delivered'));
    setSchedules(getDeliverySchedules());
  };

  const vehicles = useMemo(() => getVehicles(), []);
  const employees = useMemo(() => getEmployees(), []);

  const filteredOrders = useMemo(() => {
    return orders
      .filter(o => statusFilter === 'all' || o.status === statusFilter)
      .filter(o => o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) || o.customer.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [orders, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: orders.length,
    inTransit: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    scheduledToday: schedules.filter(s => s.scheduledDate.split('T')[0] === new Date().toISOString().split('T')[0]).length,
    onTime: schedules.filter(s => s.status === 'delivered').length,
    failed: schedules.filter(s => s.status === 'failed').length,
  }), [orders, schedules]);

  const getScheduleForOrder = (orderId: string) => schedules.find(s => s.salesOrderId === orderId);

  const handleViewTracking = (order: SalesOrder) => {
    setSelectedOrder(order);
    setSelectedSchedule(getScheduleForOrder(order.id) || null);
    setIsTrackingModalOpen(true);
  };

  const handleUpdateStatus = (orderId: string, status: 'shipped' | 'delivered') => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    const schedule = getScheduleForOrder(orderId);
    if (schedule && status === 'delivered') {
      saveDeliverySchedule({ ...schedule, status: 'delivered', deliveredAt: new Date().toISOString() });
    }
    
    saveSalesOrder({ ...order, status });
    loadData();
    toast({ title: 'Status Updated', description: `Order marked as ${status}.` });
  };

  const handleOpenPOD = (order: SalesOrder) => {
    setSelectedOrder(order);
    setSelectedSchedule(getScheduleForOrder(order.id) || null);
    setPodForm({ signature: '', notes: '' });
    setIsPODModalOpen(true);
  };

  const handleSubmitPOD = () => {
    if (!selectedOrder) return;
    
    const schedule = getScheduleForOrder(selectedOrder.id);
    if (schedule) {
      saveDeliverySchedule({
        ...schedule,
        status: 'delivered',
        deliveredAt: new Date().toISOString(),
        podSignature: podForm.signature,
        podNotes: podForm.notes,
      });
    }
    
    saveSalesOrder({ ...selectedOrder, status: 'delivered' });
    loadData();
    setIsPODModalOpen(false);
    toast({ title: 'Delivery Confirmed', description: 'Proof of delivery recorded.' });
  };

  const handleMarkFailed = (orderId: string) => {
    const schedule = getScheduleForOrder(orderId);
    if (schedule) {
      saveDeliverySchedule({ ...schedule, status: 'failed' });
      loadData();
      toast({ title: 'Delivery Failed', description: 'Marked as failed delivery.' });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-success/10 text-success';
      case 'shipped': case 'in_transit': return 'bg-info/10 text-info';
      case 'failed': return 'bg-destructive/10 text-destructive';
      case 'scheduled': return 'bg-warning/10 text-warning';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getTrackingSteps = (order: SalesOrder) => {
    const steps = [
      { label: 'Order Placed', completed: true, date: order.date },
      { label: 'Processing', completed: true, date: order.date },
      { label: 'Packed', completed: ['packed', 'shipped', 'delivered'].includes(order.status), date: order.dispatchDetails?.dispatchDate },
      { label: 'Dispatched', completed: ['shipped', 'delivered'].includes(order.status), date: order.dispatchDetails?.dispatchDate },
      { label: 'In Transit', completed: ['shipped', 'delivered'].includes(order.status), date: order.dispatchDetails?.dispatchDate },
      { label: 'Delivered', completed: order.status === 'delivered', date: order.dispatchDetails?.actualDelivery },
    ];
    return steps;
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Truck className="w-5 h-5 text-primary" />
              </div>
              Dispatch Tracking
            </h1>
            <p className="text-muted-foreground mt-1">Track shipments and manage deliveries</p>
          </motion.div>
          <Button variant="outline" onClick={loadData}><RefreshCw className="w-4 h-4 mr-2" />Refresh</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Shipments</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">In Transit</p>
            <p className="text-2xl font-bold text-info">{stats.inTransit}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Delivered</p>
            <p className="text-2xl font-bold text-success">{stats.delivered}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Today's Deliveries</p>
            <p className="text-2xl font-bold text-warning">{stats.scheduledToday}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">On-Time</p>
            <p className="text-2xl font-bold text-primary">{stats.onTime}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Failed</p>
            <p className="text-2xl font-bold text-destructive">{stats.failed}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search shipments..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="shipped">In Transit</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <AnimatePresence>
            {filteredOrders.map((order, idx) => {
              const schedule = getScheduleForOrder(order.id);
              return (
                <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }} className="bg-card rounded-xl border border-border p-5">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
                    <div className="flex items-center gap-4">
                      <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", order.status === 'delivered' ? "bg-success/10" : "bg-info/10")}>
                        {order.status === 'delivered' ? <CheckCircle className="w-6 h-6 text-success" /> : <Truck className="w-6 h-6 text-info" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{order.orderNumber}</p>
                          <span className={cn("px-2 py-0.5 rounded-full text-xs capitalize", getStatusColor(order.status))}>{order.status}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{order.customer}</p>
                        {order.dispatchDetails?.trackingNumber && (
                          <p className="text-xs text-info flex items-center gap-1 mt-1">
                            <Navigation className="w-3 h-3" />
                            Tracking: {order.dispatchDetails.trackingNumber}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      {order.dispatchDetails?.vehicleNumber && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Truck className="w-4 h-4" />
                          {order.dispatchDetails.vehicleNumber}
                        </div>
                      )}
                      {order.dispatchDetails?.driverName && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Phone className="w-4 h-4" />
                          {order.dispatchDetails.driverName}
                        </div>
                      )}
                      {order.dispatchDetails?.estimatedDelivery && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          ETA: {formatDate(order.dispatchDetails.estimatedDelivery)}
                        </div>
                      )}
                      <p className="font-bold">{formatCurrency(order.total)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleViewTracking(order)}>
                        <Eye className="w-4 h-4 mr-1" />Track
                      </Button>
                      {order.status === 'shipped' && (
                        <>
                          <Button size="sm" onClick={() => handleOpenPOD(order)} className="bg-success hover:bg-success/90">
                            <CheckCircle className="w-4 h-4 mr-1" />POD
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleMarkFailed(order.id)} className="text-destructive">
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filteredOrders.length === 0 && <div className="text-center py-8 text-muted-foreground">No shipments found.</div>}
        </motion.div>

        {/* Tracking Modal */}
        <Dialog open={isTrackingModalOpen} onOpenChange={setIsTrackingModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>Track Shipment - {selectedOrder?.orderNumber}</DialogTitle></DialogHeader>
            {selectedOrder && (
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                  <div><p className="text-sm text-muted-foreground">Customer</p><p className="font-medium">{selectedOrder.customer}</p></div>
                  <div><p className="text-sm text-muted-foreground">Order Value</p><p className="font-medium">{formatCurrency(selectedOrder.total)}</p></div>
                  {selectedOrder.dispatchDetails?.vehicleNumber && (
                    <div><p className="text-sm text-muted-foreground">Vehicle</p><p className="font-medium">{selectedOrder.dispatchDetails.vehicleNumber}</p></div>
                  )}
                  {selectedOrder.dispatchDetails?.driverName && (
                    <div><p className="text-sm text-muted-foreground">Driver</p><p className="font-medium">{selectedOrder.dispatchDetails.driverName} ({selectedOrder.dispatchDetails.driverPhone})</p></div>
                  )}
                  {selectedOrder.dispatchDetails?.trackingNumber && (
                    <div><p className="text-sm text-muted-foreground">Tracking #</p><p className="font-mono">{selectedOrder.dispatchDetails.trackingNumber}</p></div>
                  )}
                  {selectedOrder.dispatchDetails?.courierName && (
                    <div><p className="text-sm text-muted-foreground">Courier</p><p className="font-medium">{selectedOrder.dispatchDetails.courierName}</p></div>
                  )}
                </div>

                <div className="relative">
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
                  <div className="space-y-4">
                    {getTrackingSteps(selectedOrder).map((step, idx) => (
                      <div key={idx} className="relative flex items-start gap-4 pl-2">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center z-10",
                          step.completed ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
                        )}>
                          {step.completed ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                        </div>
                        <div className="flex-1 pt-1">
                          <p className={cn("font-medium", step.completed ? "text-foreground" : "text-muted-foreground")}>{step.label}</p>
                          {step.date && <p className="text-xs text-muted-foreground">{formatDate(step.date)}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <DialogFooter><Button variant="outline" onClick={() => setIsTrackingModalOpen(false)}>Close</Button></DialogFooter>
          </DialogContent>
        </Dialog>

        {/* POD Modal */}
        <Dialog open={isPODModalOpen} onOpenChange={setIsPODModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Proof of Delivery - {selectedOrder?.orderNumber}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted/30 rounded-lg">
                <p className="text-sm text-muted-foreground">Customer</p>
                <p className="font-medium">{selectedOrder?.customer}</p>
              </div>
              <div className="space-y-2">
                <Label>Receiver's Name/Signature</Label>
                <Input value={podForm.signature} onChange={(e) => setPodForm({ ...podForm, signature: e.target.value })} placeholder="Name of person who received" />
              </div>
              <div className="space-y-2">
                <Label>Delivery Notes</Label>
                <Textarea value={podForm.notes} onChange={(e) => setPodForm({ ...podForm, notes: e.target.value })} placeholder="Any notes about the delivery..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsPODModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmitPOD} className="bg-success hover:bg-success/90">Confirm Delivery</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
