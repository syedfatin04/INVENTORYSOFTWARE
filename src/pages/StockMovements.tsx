import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, ArrowDownLeft, ArrowUpRight, Package, Filter, RefreshCw, AlertTriangle } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getStockMovements, saveStockMovement, getInventory, getWarehouses, generateId, formatDate, initializeSampleData, StockMovement } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function StockMovements() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ type: 'in' as StockMovement['type'], productId: '', quantity: 0, batchNumber: '', warehouseId: '', reason: '', reference: '' });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => setMovements(getStockMovements());
  const inventory = useMemo(() => getInventory(), []);
  const warehouses = useMemo(() => getWarehouses(), []);

  const filteredMovements = useMemo(() => {
    return movements.filter(m => typeFilter === 'all' || m.type === typeFilter).filter(m => m.productName.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [movements, searchQuery, typeFilter]);

  const stats = useMemo(() => ({
    totalIn: movements.filter(m => m.type === 'in').reduce((sum, m) => sum + m.quantity, 0),
    totalOut: movements.filter(m => m.type === 'out').reduce((sum, m) => sum + m.quantity, 0),
    adjustments: movements.filter(m => m.type === 'adjustment').length,
    damages: movements.filter(m => m.type === 'damage').length,
  }), [movements]);

  const handleSave = () => {
    if (!form.productId || form.quantity <= 0 || !form.warehouseId) {
      toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }
    const product = inventory.find(p => p.id === form.productId);
    const movement: StockMovement = {
      id: generateId(),
      type: form.type,
      productId: form.productId,
      productName: product?.name || '',
      quantity: form.quantity,
      batchNumber: form.batchNumber,
      warehouseId: form.warehouseId,
      date: new Date().toISOString(),
      reason: form.reason,
      reference: form.reference,
    };
    saveStockMovement(movement);
    loadData();
    setIsModalOpen(false);
    setForm({ type: 'in', productId: '', quantity: 0, batchNumber: '', warehouseId: '', reason: '', reference: '' });
    toast({ title: 'Stock Movement Recorded', description: `${form.type === 'in' ? 'Stock In' : 'Stock Out'} recorded successfully.` });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'in': return <ArrowDownLeft className="w-4 h-4 text-success" />;
      case 'out': return <ArrowUpRight className="w-4 h-4 text-destructive" />;
      case 'adjustment': return <RefreshCw className="w-4 h-4 text-info" />;
      case 'damage': return <AlertTriangle className="w-4 h-4 text-warning" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-primary" />
              </div>
              Stock Movements
            </h1>
            <p className="text-muted-foreground mt-1">Track all stock in/out records</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Record Movement</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <div className="flex items-center gap-2 mb-2"><ArrowDownLeft className="w-5 h-5 text-success" /><span className="text-sm text-muted-foreground">Total Stock In</span></div>
            <p className="text-2xl font-bold text-success">{stats.totalIn}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <div className="flex items-center gap-2 mb-2"><ArrowUpRight className="w-5 h-5 text-destructive" /><span className="text-sm text-muted-foreground">Total Stock Out</span></div>
            <p className="text-2xl font-bold text-destructive">{stats.totalOut}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <div className="flex items-center gap-2 mb-2"><RefreshCw className="w-5 h-5 text-info" /><span className="text-sm text-muted-foreground">Adjustments</span></div>
            <p className="text-2xl font-bold text-info">{stats.adjustments}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <div className="flex items-center gap-2 mb-2"><AlertTriangle className="w-5 h-5 text-warning" /><span className="text-sm text-muted-foreground">Damages</span></div>
            <p className="text-2xl font-bold text-warning">{stats.damages}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="in">Stock In</SelectItem>
              <SelectItem value="out">Stock Out</SelectItem>
              <SelectItem value="adjustment">Adjustment</SelectItem>
              <SelectItem value="damage">Damage</SelectItem>
              <SelectItem value="expiry">Expiry</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Product</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Batch</th>
                  <th className="text-center p-4 font-medium text-muted-foreground">Quantity</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Warehouse</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence>
                  {filteredMovements.map((movement, index) => {
                    const warehouse = warehouses.find(w => w.id === movement.warehouseId);
                    return (
                      <motion.tr key={movement.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                        <td className="p-4 text-muted-foreground">{formatDate(movement.date)}</td>
                        <td className="p-4"><span className={cn("inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium capitalize", movement.type === 'in' ? "bg-success/10 text-success" : movement.type === 'out' ? "bg-destructive/10 text-destructive" : movement.type === 'damage' ? "bg-warning/10 text-warning" : "bg-info/10 text-info")}>{getTypeIcon(movement.type)}{movement.type}</span></td>
                        <td className="p-4 font-medium">{movement.productName}</td>
                        <td className="p-4 font-mono text-sm">{movement.batchNumber || '-'}</td>
                        <td className="p-4 text-center font-bold">{movement.type === 'in' ? '+' : '-'}{movement.quantity}</td>
                        <td className="p-4">{warehouse?.name || '-'}</td>
                        <td className="p-4 text-muted-foreground max-w-xs truncate">{movement.reason || '-'}</td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {filteredMovements.length === 0 && <div className="p-8 text-center text-muted-foreground">No movements found.</div>}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Record Stock Movement</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Movement Type</Label>
                  <Select value={form.type} onValueChange={(v: StockMovement['type']) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in">Stock In</SelectItem>
                      <SelectItem value="out">Stock Out</SelectItem>
                      <SelectItem value="adjustment">Adjustment</SelectItem>
                      <SelectItem value="damage">Damage</SelectItem>
                      <SelectItem value="expiry">Expiry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Warehouse</Label>
                  <Select value={form.warehouseId} onValueChange={(v) => setForm({ ...form, warehouseId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select warehouse" /></SelectTrigger>
                    <SelectContent>
                      {warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Product</Label>
                <Select value={form.productId} onValueChange={(v) => setForm({ ...form, productId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                  <SelectContent>
                    {inventory.map(p => <SelectItem key={p.id} value={p.id}>{p.name} ({p.quantity} in stock)</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Quantity</Label><Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} /></div>
                <div className="space-y-2"><Label>Batch Number</Label><Input value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} placeholder="Optional" /></div>
              </div>
              <div className="space-y-2"><Label>Reference</Label><Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="PO/SO/GRN number" /></div>
              <div className="space-y-2"><Label>Reason</Label><Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Reason for movement" /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className={form.type === 'in' ? 'bg-success hover:bg-success/90' : ''} variant={form.type !== 'in' ? 'destructive' : 'default'}>Record {form.type === 'in' ? 'Stock In' : 'Stock Out'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
