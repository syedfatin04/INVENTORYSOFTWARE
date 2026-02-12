import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Globe, Ship, FileText, DollarSign, Package, Filter, Eye, Check } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getPurchaseOrders, savePurchaseOrder, getSuppliers, getInventory, generateId, formatCurrency, formatDate, initializeSampleData, PurchaseOrder } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function ImportPurchases() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [form, setForm] = useState({
    supplierId: '',
    expectedDate: '',
    items: [] as { productId: string; productName: string; quantity: number; price: number; total: number; }[],
    billOfEntry: '',
    portOfEntry: '',
    customsDuty: 0,
    shippingCharges: 0,
    insuranceCharges: 0,
    notes: '',
  });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => setOrders(getPurchaseOrders().filter(o => o.isImport));

  const suppliers = useMemo(() => getSuppliers(), []);
  const inventory = useMemo(() => getInventory(), []);

  const filteredOrders = useMemo(() => {
    return orders
      .filter(o => statusFilter === 'all' || o.status === statusFilter)
      .filter(o => o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) || o.supplierName.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [orders, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter(o => ['draft', 'sent', 'confirmed'].includes(o.status)).length,
    inTransit: orders.filter(o => o.status === 'partial').length,
    received: orders.filter(o => o.status === 'received').length,
    totalValue: orders.reduce((sum, o) => sum + o.total, 0),
    totalDuty: orders.reduce((sum, o) => sum + (o.importDetails?.customsDuty || 0), 0),
  }), [orders]);

  const handleAddItem = () => {
    setForm({ ...form, items: [...form.items, { productId: '', productName: '', quantity: 1, price: 0, total: 0 }] });
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...form.items];
    if (field === 'productId') {
      const product = inventory.find(p => p.id === value);
      if (product) {
        newItems[index] = { ...newItems[index], productId: value, productName: product.name, price: product.cost };
      }
    } else {
      newItems[index] = { ...newItems[index], [field]: value };
    }
    newItems[index].total = newItems[index].quantity * newItems[index].price;
    setForm({ ...form, items: newItems });
  };

  const calculateTotals = () => {
    const itemsTotal = form.items.reduce((sum, item) => sum + item.total, 0);
    const landingCost = form.customsDuty + form.shippingCharges + form.insuranceCharges;
    return { itemsTotal, landingCost, grandTotal: itemsTotal + landingCost };
  };

  const handleSave = () => {
    const supplier = suppliers.find(s => s.id === form.supplierId);
    if (!supplier || form.items.length === 0) {
      toast({ title: 'Error', description: 'Please select supplier and add items.', variant: 'destructive' });
      return;
    }

    const totals = calculateTotals();
    const order: PurchaseOrder = {
      id: generateId(),
      orderNumber: `IMP-${String(orders.length + 1).padStart(4, '0')}`,
      supplierId: form.supplierId,
      supplierName: supplier.name,
      date: new Date().toISOString(),
      expectedDate: form.expectedDate,
      items: form.items.map(item => ({ ...item, receivedQuantity: 0 })),
      total: totals.grandTotal,
      status: 'draft',
      isImport: true,
      importDetails: {
        billOfEntry: form.billOfEntry,
        portOfEntry: form.portOfEntry,
        customsDuty: form.customsDuty,
        shippingCharges: form.shippingCharges,
        insuranceCharges: form.insuranceCharges,
      },
    };

    savePurchaseOrder(order);
    loadData();
    setIsModalOpen(false);
    setForm({ supplierId: '', expectedDate: '', items: [], billOfEntry: '', portOfEntry: '', customsDuty: 0, shippingCharges: 0, insuranceCharges: 0, notes: '' });
    toast({ title: 'Import Order Created', description: `Order ${order.orderNumber} created.` });
  };

  const handleStatusChange = (id: string, status: PurchaseOrder['status']) => {
    const order = orders.find(o => o.id === id);
    if (!order) return;
    savePurchaseOrder({ ...order, status });
    loadData();
    toast({ title: 'Status Updated' });
  };

  const handleView = (order: PurchaseOrder) => {
    setSelectedOrder(order);
    setIsViewModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received': return 'bg-success/10 text-success';
      case 'confirmed': return 'bg-info/10 text-info';
      case 'partial': return 'bg-warning/10 text-warning';
      case 'sent': return 'bg-primary/10 text-primary';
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
                <Globe className="w-5 h-5 text-info" />
              </div>
              Import Purchases
            </h1>
            <p className="text-muted-foreground mt-1">Manage international purchases with customs & duties</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />New Import Order</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Orders</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">In Transit</p>
            <p className="text-2xl font-bold text-info">{stats.inTransit}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Received</p>
            <p className="text-2xl font-bold text-success">{stats.received}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">Total Value</p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(stats.totalValue)}</p>
          </div>
          <div className="bg-orange-500/10 rounded-xl p-4 border border-orange-500/20">
            <p className="text-sm text-muted-foreground">Total Duty</p>
            <p className="text-2xl font-bold text-orange-500">{formatCurrency(stats.totalDuty)}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search orders..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="partial">In Transit</SelectItem>
              <SelectItem value="received">Received</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <AnimatePresence>
            {filteredOrders.map((order, idx) => (
              <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.03 }} className="bg-card rounded-xl border border-border p-5">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-info/10 flex items-center justify-center">
                      <Ship className="w-6 h-6 text-info" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{order.orderNumber}</p>
                        <span className={cn("px-2 py-0.5 rounded-full text-xs capitalize", getStatusColor(order.status))}>{order.status}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{order.supplierName}</p>
                      {order.importDetails?.portOfEntry && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Globe className="w-3 h-3" />Port: {order.importDetails.portOfEntry}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Items Total</p>
                      <p className="font-medium">{formatCurrency(order.total - (order.importDetails?.customsDuty || 0) - (order.importDetails?.shippingCharges || 0) - (order.importDetails?.insuranceCharges || 0))}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Customs Duty</p>
                      <p className="font-medium text-orange-500">{formatCurrency(order.importDetails?.customsDuty || 0)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Landing Cost</p>
                      <p className="font-bold text-primary">{formatCurrency(order.total)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleView(order)}><Eye className="w-4 h-4 mr-1" />View</Button>
                      {order.status !== 'received' && (
                        <Select value={order.status} onValueChange={(v: PurchaseOrder['status']) => handleStatusChange(order.id, v)}>
                          <SelectTrigger className="w-32 h-8"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="sent">Sent</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="partial">In Transit</SelectItem>
                            <SelectItem value="received">Received</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filteredOrders.length === 0 && <div className="text-center py-8 text-muted-foreground">No import orders found.</div>}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Import Purchase Order</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Supplier</Label>
                  <Select value={form.supplierId} onValueChange={(v) => setForm({ ...form, supplierId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                    <SelectContent>
                      {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Expected Arrival</Label>
                  <Input type="date" value={form.expectedDate} onChange={(e) => setForm({ ...form, expectedDate: e.target.value })} />
                </div>
              </div>

              <div className="p-4 bg-muted/30 rounded-lg space-y-4">
                <h4 className="font-medium flex items-center gap-2"><FileText className="w-4 h-4" />Import Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Bill of Entry Number</Label>
                    <Input value={form.billOfEntry} onChange={(e) => setForm({ ...form, billOfEntry: e.target.value })} placeholder="BOE-XXXXX" />
                  </div>
                  <div className="space-y-2">
                    <Label>Port of Entry</Label>
                    <Input value={form.portOfEntry} onChange={(e) => setForm({ ...form, portOfEntry: e.target.value })} placeholder="e.g., Mumbai Port" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Customs Duty</Label>
                    <Input type="number" value={form.customsDuty} onChange={(e) => setForm({ ...form, customsDuty: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Shipping Charges</Label>
                    <Input type="number" value={form.shippingCharges} onChange={(e) => setForm({ ...form, shippingCharges: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Insurance</Label>
                    <Input type="number" value={form.insuranceCharges} onChange={(e) => setForm({ ...form, insuranceCharges: Number(e.target.value) })} />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddItem}><Plus className="w-4 h-4 mr-1" />Add</Button>
                </div>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-2">Product</th>
                        <th className="text-center p-2 w-20">Qty</th>
                        <th className="text-right p-2 w-28">Price</th>
                        <th className="text-right p-2 w-28">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {form.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-2">
                            <Select value={item.productId} onValueChange={(v) => handleItemChange(idx, 'productId', v)}>
                              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                              <SelectContent>
                                {inventory.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-2"><Input type="number" value={item.quantity} onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))} className="text-center" /></td>
                          <td className="p-2"><Input type="number" value={item.price} onChange={(e) => handleItemChange(idx, 'price', Number(e.target.value))} className="text-right" /></td>
                          <td className="p-2 text-right font-medium">{formatCurrency(item.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {form.items.length === 0 && <div className="p-4 text-center text-muted-foreground text-sm">No items added</div>}
                </div>
              </div>

              <div className="flex justify-end">
                <div className="w-72 space-y-2 text-sm p-4 bg-muted/30 rounded-lg">
                  <div className="flex justify-between"><span>Items Total:</span><span>{formatCurrency(calculateTotals().itemsTotal)}</span></div>
                  <div className="flex justify-between"><span>Customs Duty:</span><span>{formatCurrency(form.customsDuty)}</span></div>
                  <div className="flex justify-between"><span>Shipping:</span><span>{formatCurrency(form.shippingCharges)}</span></div>
                  <div className="flex justify-between"><span>Insurance:</span><span>{formatCurrency(form.insuranceCharges)}</span></div>
                  <div className="flex justify-between font-bold text-base border-t pt-2"><span>Landing Cost:</span><span className="text-primary">{formatCurrency(calculateTotals().grandTotal)}</span></div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>Create Order</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>Import Order - {selectedOrder?.orderNumber}</DialogTitle></DialogHeader>
            {selectedOrder && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-sm text-muted-foreground">Supplier</p><p className="font-medium">{selectedOrder.supplierName}</p></div>
                  <div><p className="text-sm text-muted-foreground">Status</p><span className={cn("px-2 py-1 rounded-full text-xs capitalize", getStatusColor(selectedOrder.status))}>{selectedOrder.status}</span></div>
                  <div><p className="text-sm text-muted-foreground">Bill of Entry</p><p className="font-mono">{selectedOrder.importDetails?.billOfEntry || '-'}</p></div>
                  <div><p className="text-sm text-muted-foreground">Port of Entry</p><p>{selectedOrder.importDetails?.portOfEntry || '-'}</p></div>
                </div>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3">Product</th>
                        <th className="text-center p-3">Qty</th>
                        <th className="text-right p-3">Price</th>
                        <th className="text-right p-3">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {selectedOrder.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-3">{item.productName}</td>
                          <td className="p-3 text-center">{item.quantity}</td>
                          <td className="p-3 text-right">{formatCurrency(item.price)}</td>
                          <td className="p-3 text-right font-medium">{formatCurrency(item.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="grid grid-cols-4 gap-4 p-4 bg-muted/30 rounded-lg">
                  <div className="text-center"><p className="text-xs text-muted-foreground">Items Total</p><p className="font-bold">{formatCurrency(selectedOrder.items.reduce((s, i) => s + i.total, 0))}</p></div>
                  <div className="text-center"><p className="text-xs text-muted-foreground">Customs</p><p className="font-bold text-orange-500">{formatCurrency(selectedOrder.importDetails?.customsDuty || 0)}</p></div>
                  <div className="text-center"><p className="text-xs text-muted-foreground">Shipping</p><p className="font-bold">{formatCurrency(selectedOrder.importDetails?.shippingCharges || 0)}</p></div>
                  <div className="text-center"><p className="text-xs text-muted-foreground">Landing Cost</p><p className="font-bold text-primary">{formatCurrency(selectedOrder.total)}</p></div>
                </div>
              </div>
            )}
            <DialogFooter><Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Close</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
