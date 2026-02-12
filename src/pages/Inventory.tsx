import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  Download,
  Trash2,
  Edit,
  Package,
  AlertTriangle,
  Barcode,
  QrCode,
  Layers,
  Calendar,
  ArrowUpDown,
  Eye,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  getInventory,
  saveInventoryItem,
  deleteInventoryItem,
  formatCurrency,
  formatDate,
  generateId,
  getWarehouses,
  getStockFIFO,
  getStockFEFO,
  initializeSampleData,
  InventoryItem,
  InventoryBatch,
} from '@/lib/localStorage';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { exportToCSV } from '@/lib/export';

const categories = ['All', 'Dairy', 'Bakery', 'Oils', 'Grains', 'Fruits', 'Vegetables', 'Beverages', 'Meat', 'Frozen'];

export default function Inventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [stockMethod, setStockMethod] = useState<'fifo' | 'fefo'>('fifo');
  const barcodeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    initializeSampleData();
    loadData();
  }, []);

  const loadData = () => setInventory(getInventory());
  const warehouses = useMemo(() => getWarehouses(), []);

  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    category: 'Dairy',
    quantity: 0,
    minStock: 10,
    maxStock: 100,
    price: 0,
    cost: 0,
    unit: 'piece',
    location: 'Warehouse A',
    warehouseId: '',
    expiryDate: '',
    batchNumber: '',
    lotNumber: '',
    barcode: '',
    hsnCode: '',
    taxType: 'gst' as const,
    taxRate: 18,
  });

  const [batchForm, setBatchForm] = useState({
    batchNumber: '',
    lotNumber: '',
    quantity: 0,
    manufacturingDate: '',
    expiryDate: '',
    costPrice: 0,
    warehouseId: '',
  });

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.barcode && item.barcode.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [inventory, searchQuery, categoryFilter, statusFilter]);

  const handleOpenModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        sku: item.sku,
        name: item.name,
        description: item.description || '',
        category: item.category,
        quantity: item.quantity,
        minStock: item.minStock,
        maxStock: item.maxStock || 100,
        price: item.price,
        cost: item.cost,
        unit: item.unit,
        location: item.location,
        warehouseId: item.warehouseId || '',
        expiryDate: item.expiryDate || '',
        batchNumber: item.batchNumber || '',
        lotNumber: item.lotNumber || '',
        barcode: item.barcode || '',
        hsnCode: item.hsnCode || '',
        taxType: item.taxType || 'gst',
        taxRate: item.taxRate || 18,
      });
    } else {
      setEditingItem(null);
      const newSku = `PRD${String(inventory.length + 1).padStart(3, '0')}`;
      setFormData({
        sku: newSku,
        name: '',
        description: '',
        category: 'Dairy',
        quantity: 0,
        minStock: 10,
        maxStock: 100,
        price: 0,
        cost: 0,
        unit: 'piece',
        location: 'Warehouse A',
        warehouseId: warehouses[0]?.id || '',
        expiryDate: '',
        batchNumber: '',
        lotNumber: '',
        barcode: generateBarcode(),
        hsnCode: '',
        taxType: 'gst',
        taxRate: 18,
      });
    }
    setIsModalOpen(true);
  };

  const generateBarcode = () => {
    return `${Date.now()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  };

  const handleSave = () => {
    const newItem: InventoryItem = {
      id: editingItem?.id || generateId(),
      sku: formData.sku,
      name: formData.name,
      description: formData.description,
      category: formData.category,
      quantity: formData.quantity,
      minStock: formData.minStock,
      maxStock: formData.maxStock,
      price: formData.price,
      cost: formData.cost,
      unit: formData.unit,
      location: formData.location,
      warehouseId: formData.warehouseId,
      expiryDate: formData.expiryDate,
      batchNumber: formData.batchNumber,
      lotNumber: formData.lotNumber,
      barcode: formData.barcode,
      hsnCode: formData.hsnCode,
      taxType: formData.taxType,
      taxRate: formData.taxRate,
      lastUpdated: new Date().toISOString(),
      status: 'active',
      batches: editingItem?.batches || [],
    };
    
    saveInventoryItem(newItem);
    loadData();
    setIsModalOpen(false);
    toast({
      title: editingItem ? 'Item Updated' : 'Item Added',
      description: `${formData.name} has been ${editingItem ? 'updated' : 'added'} to inventory.`,
    });
  };

  const handleDelete = (id: string) => {
    deleteInventoryItem(id);
    loadData();
    toast({
      title: 'Item Deleted',
      description: 'The item has been removed from inventory.',
    });
  };

  const handleOpenBatchModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setBatchForm({
      batchNumber: `B${Date.now().toString().slice(-6)}`,
      lotNumber: '',
      quantity: 0,
      manufacturingDate: '',
      expiryDate: '',
      costPrice: item.cost,
      warehouseId: item.warehouseId || warehouses[0]?.id || '',
    });
    setIsBatchModalOpen(true);
  };

  const handleAddBatch = () => {
    if (!selectedItem) return;
    
    const newBatch: InventoryBatch = {
      id: generateId(),
      batchNumber: batchForm.batchNumber,
      lotNumber: batchForm.lotNumber,
      quantity: batchForm.quantity,
      manufacturingDate: batchForm.manufacturingDate,
      expiryDate: batchForm.expiryDate,
      costPrice: batchForm.costPrice,
      warehouseId: batchForm.warehouseId,
      receivedDate: new Date().toISOString(),
      status: 'active',
    };

    const updatedItem: InventoryItem = {
      ...selectedItem,
      batches: [...(selectedItem.batches || []), newBatch],
      quantity: selectedItem.quantity + batchForm.quantity,
      lastUpdated: new Date().toISOString(),
    };

    saveInventoryItem(updatedItem);
    loadData();
    setIsBatchModalOpen(false);
    toast({ title: 'Batch Added', description: `Batch ${newBatch.batchNumber} added successfully.` });
  };

  const handleBarcodeSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const barcode = (e.target as HTMLInputElement).value;
      const item = inventory.find(i => i.barcode === barcode);
      if (item) {
        handleOpenModal(item);
        toast({ title: 'Item Found', description: item.name });
      } else {
        toast({ title: 'Not Found', description: 'No item with this barcode.', variant: 'destructive' });
      }
      (e.target as HTMLInputElement).value = '';
    }
  };

  const handleViewBatches = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsBarcodeModalOpen(true);
  };

  const getStockByMethod = (item: InventoryItem) => {
    if (stockMethod === 'fifo') {
      return getStockFIFO(item.id, item.warehouseId);
    }
    return getStockFEFO(item.id, item.warehouseId);
  };

  const handleExport = () => {
    const exportData = filteredInventory.map(item => ({
      sku: item.sku,
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      price: item.price,
      cost: item.cost,
      location: item.location,
      batchNumber: item.batchNumber || '',
      expiryDate: item.expiryDate || '',
      status: item.status,
    }));
    exportToCSV(exportData, 'inventory', {
      sku: 'SKU',
      name: 'Product Name',
      category: 'Category',
      quantity: 'Quantity',
      unit: 'Unit',
      price: 'Price',
      cost: 'Cost',
      location: 'Location',
      batchNumber: 'Batch Number',
      expiryDate: 'Expiry Date',
      status: 'Status',
    });
    toast({ title: 'Export Complete', description: 'Inventory data exported successfully.' });
  };

  const totalValue = inventory.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const lowStockCount = inventory.filter(i => i.quantity <= i.minStock && i.quantity > 0).length;
  const outOfStockCount = inventory.filter(i => i.quantity === 0).length;
  const expiringSoon = inventory.filter(i => {
    if (!i.expiryDate) return false;
    const exp = new Date(i.expiryDate);
    const now = new Date();
    const diff = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff > 0 && diff <= 30;
  }).length;

  return (
    <MainLayout>
      <div className="page-transition space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-info/10 flex items-center justify-center">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-info" />
              </div>
              Inventory Management
            </h1>
            <p className="text-sm text-muted-foreground">Manage stock with batch tracking, barcodes & FIFO/FEFO</p>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-wrap gap-2">
            <div className="relative hidden sm:block">
              <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                ref={barcodeInputRef}
                placeholder="Scan barcode..."
                onKeyDown={handleBarcodeSearch}
                className="pl-10 w-32 lg:w-40"
              />
            </div>
            <Select value={stockMethod} onValueChange={(v: 'fifo' | 'fefo') => setStockMethod(v)}>
              <SelectTrigger className="w-24 sm:w-28">
                <ArrowUpDown className="w-4 h-4 mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fifo">FIFO</SelectItem>
                <SelectItem value="fefo">FEFO</SelectItem>
              </SelectContent>
            </Select>
<Button type="button" variant="outline" size="sm" className="hidden sm:flex" onClick={handleExport}>
                <Download className="w-4 h-4 sm:mr-2" />
                <span className="hidden lg:inline">Export</span>
              </Button>
            <Button type="button" onClick={() => handleOpenModal()} className="flex-1 sm:flex-none">
              <Plus className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Add Item</span>
            </Button>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4">
          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-info/10 flex items-center justify-center">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-info" />
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-bold">{inventory.length}</p>
                <p className="text-xs text-muted-foreground">Total Items</p>
              </div>
            </div>
          </div>
          
          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-warning" />
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-bold">{lowStockCount}</p>
                <p className="text-xs text-muted-foreground">Low Stock</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-destructive" />
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-bold">{outOfStockCount}</p>
                <p className="text-xs text-muted-foreground">Out of Stock</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-bold">{expiringSoon}</p>
                <p className="text-xs text-muted-foreground">Expiring Soon</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-success/20 col-span-2 sm:col-span-1">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Value</p>
            <p className="text-lg sm:text-2xl font-bold text-success">{formatCurrency(totalValue)}</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search by name, SKU, or barcode..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          
          <div className="flex gap-2">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-32">
                <Filter className="w-4 h-4 mr-1 sm:mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-28">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="damaged">Damaged</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="quarantine">Quarantine</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Mobile Card View */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="md:hidden space-y-3">
          <AnimatePresence>
            {filteredInventory.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, delay: index * 0.02 }}
                className="bg-card rounded-lg border border-border p-4 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.category} • {item.sku}</p>
                  </div>
                  <span className={cn(
                    "px-2 py-1 rounded-full text-xs font-medium capitalize",
                    item.status === 'active' ? "bg-success/10 text-success" :
                    item.status === 'damaged' ? "bg-destructive/10 text-destructive" :
                    item.status === 'expired' ? "bg-orange-500/10 text-orange-500" :
                    "bg-warning/10 text-warning"
                  )}>
                    {item.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className={cn(
                      "text-lg font-bold",
                      item.quantity === 0 ? "text-destructive" : item.quantity <= item.minStock ? "text-warning" : ""
                    )}>
                      {item.quantity} {item.unit}
                    </span>
                    {item.batchNumber && (
                      <span className="ml-2 px-2 py-0.5 rounded text-xs bg-info/10 text-info font-mono">
                        {item.batchNumber}
                      </span>
                    )}
                  </div>
                  <p className="font-medium">{formatCurrency(item.price)}</p>
                </div>
                <div className="flex items-center justify-between">
                  {item.expiryDate && (
                    <span className={cn(
                      "text-xs",
                      new Date(item.expiryDate) < new Date() ? "text-destructive" :
                      (new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24) <= 30 ? "text-warning" : "text-muted-foreground"
                    )}>
                      Exp: {formatDate(item.expiryDate)}
                    </span>
                  )}
                  <div className="flex items-center gap-1 ml-auto">
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleOpenBatchModal(item)} className="h-8 w-8">
                      <Layers className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleOpenModal(item)} className="h-8 w-8">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="h-8 w-8 text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Desktop Table View */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="hidden md:block bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Product</th>
                  <th className="text-left p-4 font-medium text-muted-foreground hidden md:table-cell">SKU/Barcode</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Batch/Lot</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Qty</th>
                  <th className="text-right p-4 font-medium text-muted-foreground hidden lg:table-cell">Price</th>
                  <th className="text-left p-4 font-medium text-muted-foreground hidden lg:table-cell">Expiry</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence>
                  {filteredInventory.map((item, index) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2, delay: index * 0.02 }}
                      className="hover:bg-secondary/30 transition-colors"
                    >
                      <td className="p-4">
                        <p className="font-medium text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.category}</p>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <p className="font-mono text-sm">{item.sku}</p>
                        {item.barcode && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Barcode className="w-3 h-3" />
                            {item.barcode}
                          </p>
                        )}
                      </td>
                      <td className="p-4">
                        {item.batchNumber && (
                          <span className="px-2 py-0.5 rounded text-xs bg-info/10 text-info font-mono">
                            {item.batchNumber}
                          </span>
                        )}
                        {item.lotNumber && (
                          <p className="text-xs text-muted-foreground mt-1">Lot: {item.lotNumber}</p>
                        )}
                        {item.batches && item.batches.length > 0 && (
                          <Button variant="ghost" size="sm" className="text-xs mt-1 h-6 px-2" onClick={() => handleViewBatches(item)}>
                            <Layers className="w-3 h-3 mr-1" />
                            {item.batches.length} batches
                          </Button>
                        )}
                      </td>
                      <td className="p-4 text-right font-medium">
                        <span className={cn(
                          item.quantity === 0 ? "text-destructive" : item.quantity <= item.minStock ? "text-warning" : ""
                        )}>
                          {item.quantity} {item.unit}
                        </span>
                      </td>
                      <td className="p-4 text-right hidden lg:table-cell">{formatCurrency(item.price)}</td>
                      <td className="p-4 hidden lg:table-cell">
                        {item.expiryDate && (
                          <span className={cn(
                            "text-sm",
                            new Date(item.expiryDate) < new Date() ? "text-destructive" :
                            (new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24) <= 30 ? "text-warning" : ""
                          )}>
                            {formatDate(item.expiryDate)}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <span className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium capitalize",
                          item.status === 'active' ? "bg-success/10 text-success" :
                          item.status === 'damaged' ? "bg-destructive/10 text-destructive" :
                          item.status === 'expired' ? "bg-orange-500/10 text-orange-500" :
                          "bg-warning/10 text-warning"
                        )}>
                          {item.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenBatchModal(item)} className="h-8 w-8" title="Add Batch">
                            <Layers className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleOpenModal(item)} className="h-8 w-8">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="h-8 w-8 text-destructive hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          
          {filteredInventory.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              No items found matching your criteria.
            </div>
          )}
        </motion.div>

        {/* Add/Edit Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="batch">Batch/Lot</TabsTrigger>
                <TabsTrigger value="pricing">Pricing & Tax</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input id="sku" value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {categories.filter(c => c !== 'All').map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name</Label>
                  <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={2} />
                </div>
                
                <div className="grid grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input id="quantity" type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="minStock">Min Stock</Label>
                    <Input id="minStock" type="number" value={formData.minStock} onChange={(e) => setFormData({ ...formData, minStock: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxStock">Max Stock</Label>
                    <Input id="maxStock" type="number" value={formData.maxStock} onChange={(e) => setFormData({ ...formData, maxStock: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit">Unit</Label>
                    <Select value={formData.unit} onValueChange={(v) => setFormData({ ...formData, unit: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="piece">Piece</SelectItem>
                        <SelectItem value="kg">KG</SelectItem>
                        <SelectItem value="liter">Liter</SelectItem>
                        <SelectItem value="box">Box</SelectItem>
                        <SelectItem value="bag">Bag</SelectItem>
                        <SelectItem value="dozen">Dozen</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="warehouseId">Warehouse</Label>
                    <Select value={formData.warehouseId} onValueChange={(v) => setFormData({ ...formData, warehouseId: v })}>
                      <SelectTrigger><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                      <SelectContent>
                        {warehouses.map(w => (
                          <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="batch" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="barcode">Barcode</Label>
                    <div className="flex gap-2">
                      <Input id="barcode" value={formData.barcode} onChange={(e) => setFormData({ ...formData, barcode: e.target.value })} className="font-mono" />
                      <Button type="button" variant="outline" onClick={() => setFormData({ ...formData, barcode: generateBarcode() })}>
                        <QrCode className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiryDate">Expiry Date</Label>
                    <Input id="expiryDate" type="date" value={formData.expiryDate} onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="batchNumber">Batch Number</Label>
                    <Input id="batchNumber" value={formData.batchNumber} onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })} placeholder="e.g., B20240115001" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lotNumber">Lot Number</Label>
                    <Input id="lotNumber" value={formData.lotNumber} onChange={(e) => setFormData({ ...formData, lotNumber: e.target.value })} placeholder="e.g., LOT-2024-001" />
                  </div>
                </div>

                <div className="p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm font-medium mb-2">Stock Method: {stockMethod.toUpperCase()}</p>
                  <p className="text-xs text-muted-foreground">
                    {stockMethod === 'fifo' 
                      ? 'First In, First Out - Oldest stock is used first'
                      : 'First Expired, First Out - Stock expiring soonest is used first'}
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="pricing" className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cost">Cost Price</Label>
                    <Input id="cost" type="number" step="0.01" value={formData.cost} onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price">Selling Price</Label>
                    <Input id="price" type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hsnCode">HSN Code</Label>
                    <Input id="hsnCode" value={formData.hsnCode} onChange={(e) => setFormData({ ...formData, hsnCode: e.target.value })} placeholder="e.g., 0401" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taxType">Tax Type</Label>
                    <Select value={formData.taxType} onValueChange={(v: 'gst' | 'vat' | 'none') => setFormData({ ...formData, taxType: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gst">GST</SelectItem>
                        <SelectItem value="vat">VAT</SelectItem>
                        <SelectItem value="none">None</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taxRate">Tax Rate (%)</Label>
                    <Input id="taxRate" type="number" value={formData.taxRate} onChange={(e) => setFormData({ ...formData, taxRate: Number(e.target.value) })} />
                  </div>
                </div>

                {formData.cost > 0 && formData.price > 0 && (
                  <div className="p-4 bg-success/10 rounded-lg">
                    <p className="text-sm font-medium">Profit Margin</p>
                    <p className="text-2xl font-bold text-success">
                      {((formData.price - formData.cost) / formData.price * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Profit per unit: {formatCurrency(formData.price - formData.cost)}
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="button" onClick={handleSave}>{editingItem ? 'Update' : 'Add'} Item</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Batch Modal */}
        <Dialog open={isBatchModalOpen} onOpenChange={setIsBatchModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Batch - {selectedItem?.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Batch Number</Label>
                  <Input value={batchForm.batchNumber} onChange={(e) => setBatchForm({ ...batchForm, batchNumber: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Lot Number</Label>
                  <Input value={batchForm.lotNumber} onChange={(e) => setBatchForm({ ...batchForm, lotNumber: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <Input type="number" value={batchForm.quantity} onChange={(e) => setBatchForm({ ...batchForm, quantity: Number(e.target.value) })} />
                </div>
                <div className="space-y-2">
                  <Label>Cost Price</Label>
                  <Input type="number" step="0.01" value={batchForm.costPrice} onChange={(e) => setBatchForm({ ...batchForm, costPrice: Number(e.target.value) })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Manufacturing Date</Label>
                  <Input type="date" value={batchForm.manufacturingDate} onChange={(e) => setBatchForm({ ...batchForm, manufacturingDate: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Expiry Date</Label>
                  <Input type="date" value={batchForm.expiryDate} onChange={(e) => setBatchForm({ ...batchForm, expiryDate: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Warehouse</Label>
                <Select value={batchForm.warehouseId} onValueChange={(v) => setBatchForm({ ...batchForm, warehouseId: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsBatchModalOpen(false)}>Cancel</Button>
              <Button onClick={handleAddBatch}>Add Batch</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Batches Modal */}
        <Dialog open={isBarcodeModalOpen} onOpenChange={setIsBarcodeModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Batches - {selectedItem?.name}</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <div className="flex gap-4 mb-4">
                <Button variant={stockMethod === 'fifo' ? 'default' : 'outline'} size="sm" onClick={() => setStockMethod('fifo')}>FIFO Order</Button>
                <Button variant={stockMethod === 'fefo' ? 'default' : 'outline'} size="sm" onClick={() => setStockMethod('fefo')}>FEFO Order</Button>
              </div>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-3">Batch #</th>
                      <th className="text-left p-3">Lot #</th>
                      <th className="text-right p-3">Qty</th>
                      <th className="text-right p-3">Cost</th>
                      <th className="text-left p-3">Expiry</th>
                      <th className="text-left p-3">Received</th>
                      <th className="text-center p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {selectedItem?.batches && getStockByMethod(selectedItem).map((batch, idx) => (
                      <tr key={batch.id} className={idx === 0 ? 'bg-success/5' : ''}>
                        <td className="p-3 font-mono">{batch.batchNumber}</td>
                        <td className="p-3">{batch.lotNumber || '-'}</td>
                        <td className="p-3 text-right font-medium">{batch.quantity}</td>
                        <td className="p-3 text-right">{formatCurrency(batch.costPrice)}</td>
                        <td className="p-3">{batch.expiryDate ? formatDate(batch.expiryDate) : '-'}</td>
                        <td className="p-3">{formatDate(batch.receivedDate)}</td>
                        <td className="p-3 text-center">
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-xs capitalize",
                            batch.status === 'active' ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                          )}>
                            {batch.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!selectedItem?.batches || selectedItem.batches.length === 0) && (
                  <div className="p-4 text-center text-muted-foreground">No batches found.</div>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                * First row shows the batch that should be used next based on {stockMethod.toUpperCase()} method
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsBarcodeModalOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
