import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Warehouse as WarehouseIcon,
  ArrowRightLeft,
  Package,
  MapPin,
  Phone,
  CheckCircle,
  Clock,
  Truck,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  getWarehouses,
  saveWarehouse,
  deleteWarehouse,
  getStockTransfers,
  saveStockTransfer,
  processStockTransfer,
  getInventory,
  getInventoryByWarehouse,
  generateId,
  generateTransferNumber,
  formatDate,
  formatCurrency,
  initializeSampleData,
  Warehouse,
  StockTransfer,
  StockTransferItem,
} from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('warehouses');
  const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);

  const [warehouseForm, setWarehouseForm] = useState({
    name: '',
    code: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    phone: '',
    email: '',
    manager: '',
    isDefault: false,
    isActive: true,
  });

  const [transferForm, setTransferForm] = useState({
    fromWarehouseId: '',
    toWarehouseId: '',
    notes: '',
    items: [] as StockTransferItem[],
  });

  useEffect(() => {
    initializeSampleData();
    loadData();
  }, []);

  const loadData = () => {
    setWarehouses(getWarehouses());
    setTransfers(getStockTransfers());
  };

  const inventory = useMemo(() => getInventory(), []);

  const filteredWarehouses = useMemo(() => {
    return warehouses.filter(w =>
      w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.city.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [warehouses, searchQuery]);

  const filteredTransfers = useMemo(() => {
    return transfers.filter(t => {
      const fromWh = warehouses.find(w => w.id === t.fromWarehouseId);
      const toWh = warehouses.find(w => w.id === t.toWarehouseId);
      return (
        t.transferNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fromWh?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        toWh?.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [transfers, warehouses, searchQuery]);

  const fromWarehouseInventory = useMemo(() => {
    if (!transferForm.fromWarehouseId) return [];
    return getInventoryByWarehouse(transferForm.fromWarehouseId);
  }, [transferForm.fromWarehouseId]);

  const handleOpenWarehouseModal = (warehouse?: Warehouse) => {
    if (warehouse) {
      setEditingWarehouse(warehouse);
      setWarehouseForm({
        name: warehouse.name,
        code: warehouse.code,
        address: warehouse.address,
        city: warehouse.city,
        state: warehouse.state,
        country: warehouse.country,
        postalCode: warehouse.postalCode,
        phone: warehouse.phone || '',
        email: warehouse.email || '',
        manager: warehouse.manager || '',
        isDefault: warehouse.isDefault,
        isActive: warehouse.isActive,
      });
    } else {
      setEditingWarehouse(null);
      setWarehouseForm({
        name: '',
        code: '',
        address: '',
        city: '',
        state: '',
        country: '',
        postalCode: '',
        phone: '',
        email: '',
        manager: '',
        isDefault: false,
        isActive: true,
      });
    }
    setIsWarehouseModalOpen(true);
  };

  const handleSaveWarehouse = () => {
    const newWarehouse: Warehouse = {
      id: editingWarehouse?.id || generateId(),
      ...warehouseForm,
    };
    saveWarehouse(newWarehouse);
    loadData();
    setIsWarehouseModalOpen(false);
    toast({
      title: editingWarehouse ? 'Warehouse Updated' : 'Warehouse Added',
      description: `${warehouseForm.name} has been ${editingWarehouse ? 'updated' : 'added'}.`,
    });
  };

  const handleDeleteWarehouse = (id: string) => {
    const wh = warehouses.find(w => w.id === id);
    if (wh?.isDefault) {
      toast({ title: 'Cannot Delete', description: 'Default warehouse cannot be deleted.', variant: 'destructive' });
      return;
    }
    deleteWarehouse(id);
    loadData();
    toast({ title: 'Warehouse Deleted', description: 'The warehouse has been removed.' });
  };

  const handleOpenTransferModal = () => {
    setTransferForm({
      fromWarehouseId: '',
      toWarehouseId: '',
      notes: '',
      items: [],
    });
    setIsTransferModalOpen(true);
  };

  const handleAddTransferItem = () => {
    setTransferForm({
      ...transferForm,
      items: [
        ...transferForm.items,
        { productId: '', productName: '', quantity: 0, unit: '' },
      ],
    });
  };

  const handleUpdateTransferItem = (index: number, field: string, value: string | number) => {
    const items = [...transferForm.items];
    if (field === 'productId') {
      const product = inventory.find(p => p.id === value);
      if (product) {
        items[index] = {
          ...items[index],
          productId: product.id,
          productName: product.name,
          unit: product.unit,
        };
      }
    } else {
      items[index] = { ...items[index], [field]: value };
    }
    setTransferForm({ ...transferForm, items });
  };

  const handleRemoveTransferItem = (index: number) => {
    const items = transferForm.items.filter((_, i) => i !== index);
    setTransferForm({ ...transferForm, items });
  };

  const handleSaveTransfer = () => {
    if (!transferForm.fromWarehouseId || !transferForm.toWarehouseId) {
      toast({ title: 'Error', description: 'Please select both warehouses.', variant: 'destructive' });
      return;
    }
    if (transferForm.fromWarehouseId === transferForm.toWarehouseId) {
      toast({ title: 'Error', description: 'Source and destination must be different.', variant: 'destructive' });
      return;
    }
    if (transferForm.items.length === 0) {
      toast({ title: 'Error', description: 'Please add at least one item.', variant: 'destructive' });
      return;
    }

    const transfer: StockTransfer = {
      id: generateId(),
      transferNumber: generateTransferNumber(),
      fromWarehouseId: transferForm.fromWarehouseId,
      toWarehouseId: transferForm.toWarehouseId,
      date: new Date().toISOString(),
      items: transferForm.items.filter(i => i.productId && i.quantity > 0),
      status: 'pending',
      notes: transferForm.notes,
    };

    saveStockTransfer(transfer);
    loadData();
    setIsTransferModalOpen(false);
    toast({ title: 'Transfer Created', description: `Transfer ${transfer.transferNumber} has been created.` });
  };

  const handleProcessTransfer = (transferId: string) => {
    processStockTransfer(transferId);
    loadData();
    toast({ title: 'Transfer Completed', description: 'Stock has been transferred successfully.' });
  };

  const getWarehouseName = (id: string) => warehouses.find(w => w.id === id)?.name || 'Unknown';

  const getWarehouseStats = (warehouseId: string) => {
    const items = getInventoryByWarehouse(warehouseId);
    return {
      totalItems: items.length,
      totalQuantity: items.reduce((sum, i) => sum + i.quantity, 0),
      totalValue: items.reduce((sum, i) => sum + i.quantity * i.cost, 0),
    };
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <WarehouseIcon className="w-5 h-5 text-primary" />
              </div>
              Warehouse Management
            </h1>
            <p className="text-muted-foreground mt-1">Manage warehouses and stock transfers</p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Warehouses</p>
            <p className="text-2xl font-bold text-foreground">{warehouses.length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Active Warehouses</p>
            <p className="text-2xl font-bold text-success">{warehouses.filter(w => w.isActive).length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Pending Transfers</p>
            <p className="text-2xl font-bold text-warning">{transfers.filter(t => t.status === 'pending').length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Stock Value</p>
            <p className="text-2xl font-bold text-info">{formatCurrency(inventory.reduce((sum, i) => sum + i.quantity * i.cost, 0))}</p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <TabsList>
              <TabsTrigger value="warehouses">Warehouses</TabsTrigger>
              <TabsTrigger value="transfers">Stock Transfers</TabsTrigger>
            </TabsList>

            <div className="flex gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              {activeTab === 'warehouses' ? (
                <Button onClick={() => handleOpenWarehouseModal()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Warehouse
                </Button>
              ) : (
                <Button onClick={handleOpenTransferModal}>
                  <ArrowRightLeft className="w-4 h-4 mr-2" />
                  New Transfer
                </Button>
              )}
            </div>
          </div>

          <TabsContent value="warehouses" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {filteredWarehouses.map((warehouse, index) => {
                  const stats = getWarehouseStats(warehouse.id);
                  return (
                    <motion.div
                      key={warehouse.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-card rounded-xl border border-border p-5 hover:shadow-lg transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center",
                            warehouse.isDefault ? "bg-primary/10" : "bg-muted"
                          )}>
                            <WarehouseIcon className={cn("w-6 h-6", warehouse.isDefault ? "text-primary" : "text-muted-foreground")} />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">{warehouse.name}</h3>
                            <p className="text-sm text-muted-foreground">{warehouse.code}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {warehouse.isDefault && (
                            <span className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">Default</span>
                          )}
                          <span className={cn(
                            "px-2 py-0.5 text-xs rounded-full",
                            warehouse.isActive ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                          )}>
                            {warehouse.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span>{warehouse.city}, {warehouse.state}</span>
                        </div>
                        {warehouse.phone && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="w-4 h-4" />
                            <span>{warehouse.phone}</span>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-3 bg-muted/30 rounded-lg mb-4">
                        <div className="text-center">
                          <p className="text-lg font-bold text-foreground">{stats.totalItems}</p>
                          <p className="text-xs text-muted-foreground">Products</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-foreground">{stats.totalQuantity}</p>
                          <p className="text-xs text-muted-foreground">Units</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-info">{formatCurrency(stats.totalValue)}</p>
                          <p className="text-xs text-muted-foreground">Value</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => handleOpenWarehouseModal(warehouse)}>
                          <Edit className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleDeleteWarehouse(warehouse.id)} className="text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="transfers" className="mt-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Transfer #</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">From</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">To</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Items</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <AnimatePresence>
                      {filteredTransfers.map((transfer, index) => (
                        <motion.tr
                          key={transfer.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: index * 0.02 }}
                          className="hover:bg-muted/30"
                        >
                          <td className="p-4 font-medium">{transfer.transferNumber}</td>
                          <td className="p-4 text-muted-foreground">{formatDate(transfer.date)}</td>
                          <td className="p-4">{getWarehouseName(transfer.fromWarehouseId)}</td>
                          <td className="p-4">{getWarehouseName(transfer.toWarehouseId)}</td>
                          <td className="p-4 text-center">{transfer.items.length}</td>
                          <td className="p-4 text-center">
                            <span className={cn(
                              "px-2 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1",
                              transfer.status === 'completed' ? "bg-success/10 text-success" :
                              transfer.status === 'in_transit' ? "bg-info/10 text-info" :
                              transfer.status === 'cancelled' ? "bg-destructive/10 text-destructive" :
                              "bg-warning/10 text-warning"
                            )}>
                              {transfer.status === 'completed' ? <CheckCircle className="w-3 h-3" /> :
                               transfer.status === 'in_transit' ? <Truck className="w-3 h-3" /> :
                               <Clock className="w-3 h-3" />}
                              {transfer.status}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-1">
                              {transfer.status === 'pending' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleProcessTransfer(transfer.id)}
                                  className="text-success"
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Complete
                                </Button>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
              {filteredTransfers.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">No transfers found.</div>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>

        <Dialog open={isWarehouseModalOpen} onOpenChange={setIsWarehouseModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingWarehouse ? 'Edit Warehouse' : 'Add Warehouse'}</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label>Warehouse Name</Label>
                <Input
                  value={warehouseForm.name}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, name: e.target.value })}
                  placeholder="Main Warehouse"
                />
              </div>
              <div className="space-y-2">
                <Label>Code</Label>
                <Input
                  value={warehouseForm.code}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, code: e.target.value })}
                  placeholder="WH-001"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Address</Label>
                <Textarea
                  value={warehouseForm.address}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, address: e.target.value })}
                  placeholder="123 Industrial Area"
                />
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  value={warehouseForm.city}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, city: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input
                  value={warehouseForm.state}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, state: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Country</Label>
                <Input
                  value={warehouseForm.country}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, country: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Postal Code</Label>
                <Input
                  value={warehouseForm.postalCode}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, postalCode: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={warehouseForm.phone}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Manager</Label>
                <Input
                  value={warehouseForm.manager}
                  onChange={(e) => setWarehouseForm({ ...warehouseForm, manager: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={warehouseForm.isDefault}
                    onCheckedChange={(checked) => setWarehouseForm({ ...warehouseForm, isDefault: checked })}
                  />
                  <Label>Default Warehouse</Label>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={warehouseForm.isActive}
                  onCheckedChange={(checked) => setWarehouseForm({ ...warehouseForm, isActive: checked })}
                />
                <Label>Active</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsWarehouseModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveWarehouse}>{editingWarehouse ? 'Update' : 'Add'} Warehouse</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isTransferModalOpen} onOpenChange={setIsTransferModalOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>New Stock Transfer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>From Warehouse</Label>
                  <Select
                    value={transferForm.fromWarehouseId}
                    onValueChange={(value) => setTransferForm({ ...transferForm, fromWarehouseId: value, items: [] })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select source" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouses.filter(w => w.isActive).map(w => (
                        <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>To Warehouse</Label>
                  <Select
                    value={transferForm.toWarehouseId}
                    onValueChange={(value) => setTransferForm({ ...transferForm, toWarehouseId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select destination" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouses.filter(w => w.isActive && w.id !== transferForm.fromWarehouseId).map(w => (
                        <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Items to Transfer</Label>
                  <Button variant="outline" size="sm" onClick={handleAddTransferItem} disabled={!transferForm.fromWarehouseId}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Item
                  </Button>
                </div>
                <div className="border rounded-lg">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3 text-sm font-medium">Product</th>
                        <th className="text-center p-3 text-sm font-medium">Available</th>
                        <th className="text-center p-3 text-sm font-medium">Quantity</th>
                        <th className="text-center p-3 text-sm font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {transferForm.items.map((item, index) => {
                        const product = fromWarehouseInventory.find(p => p.id === item.productId);
                        return (
                          <tr key={index}>
                            <td className="p-3">
                              <Select
                                value={item.productId}
                                onValueChange={(value) => handleUpdateTransferItem(index, 'productId', value)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select product" />
                                </SelectTrigger>
                                <SelectContent>
                                  {fromWarehouseInventory.map(p => (
                                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-3 text-center text-muted-foreground">
                              {product?.quantity || 0} {product?.unit || ''}
                            </td>
                            <td className="p-3">
                              <Input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleUpdateTransferItem(index, 'quantity', Number(e.target.value))}
                                className="w-24 mx-auto"
                                max={product?.quantity || 0}
                              />
                            </td>
                            <td className="p-3 text-center">
                              <Button variant="ghost" size="icon" onClick={() => handleRemoveTransferItem(index)}>
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                      {transferForm.items.length === 0 && (
                        <tr>
                          <td colSpan={4} className="p-4 text-center text-muted-foreground">
                            No items added yet
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  value={transferForm.notes}
                  onChange={(e) => setTransferForm({ ...transferForm, notes: e.target.value })}
                  placeholder="Optional notes..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsTransferModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveTransfer}>Create Transfer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
