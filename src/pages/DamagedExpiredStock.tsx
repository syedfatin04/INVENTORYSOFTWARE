import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, AlertTriangle, Trash2, Package, Calendar, Filter, RefreshCw, Archive } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getInventory, saveInventoryItem, getWarehouses, generateId, formatCurrency, formatDate, initializeSampleData, InventoryItem } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface StockIssue {
  id: string;
  productId: string;
  productName: string;
  batchNumber?: string;
  type: 'damaged' | 'expired' | 'near_expiry';
  quantity: number;
  reason: string;
  reportedDate: string;
  resolvedDate?: string;
  status: 'pending' | 'written_off' | 'returned' | 'disposed';
  warehouseId?: string;
  value: number;
}

const STORAGE_KEY = 'erp_stock_issues';

function getStockIssues(): StockIssue[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveStockIssue(issue: StockIssue): void {
  const issues = getStockIssues();
  const index = issues.findIndex(i => i.id === issue.id);
  if (index >= 0) issues[index] = issue;
  else issues.push(issue);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
}

export default function DamagedExpiredStock() {
  const [issues, setIssues] = useState<StockIssue[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    productId: '',
    batchNumber: '',
    type: 'damaged' as StockIssue['type'],
    quantity: 0,
    reason: '',
    warehouseId: '',
  });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => { setIssues(getStockIssues()); setInventory(getInventory()); };
  const warehouses = useMemo(() => getWarehouses(), []);

  // Auto-detect expired and near-expiry items
  useEffect(() => {
    const today = new Date();
    const nearExpiryDays = 30;
    
    inventory.forEach(item => {
      if (item.expiryDate) {
        const expiry = new Date(item.expiryDate);
        const daysToExpiry = (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
        
        const existingIssue = issues.find(i => i.productId === item.id && (i.type === 'expired' || i.type === 'near_expiry') && i.status === 'pending');
        
        if (daysToExpiry < 0 && !existingIssue) {
          const issue: StockIssue = {
            id: generateId(),
            productId: item.id,
            productName: item.name,
            batchNumber: item.batchNumber,
            type: 'expired',
            quantity: item.quantity,
            reason: 'Product has expired',
            reportedDate: new Date().toISOString(),
            status: 'pending',
            warehouseId: item.warehouseId,
            value: item.quantity * item.cost,
          };
          saveStockIssue(issue);
        } else if (daysToExpiry > 0 && daysToExpiry <= nearExpiryDays && !existingIssue) {
          const issue: StockIssue = {
            id: generateId(),
            productId: item.id,
            productName: item.name,
            batchNumber: item.batchNumber,
            type: 'near_expiry',
            quantity: item.quantity,
            reason: `Expiring in ${Math.ceil(daysToExpiry)} days`,
            reportedDate: new Date().toISOString(),
            status: 'pending',
            warehouseId: item.warehouseId,
            value: item.quantity * item.cost,
          };
          saveStockIssue(issue);
        }
      }
    });
    setIssues(getStockIssues());
  }, [inventory]);

  const filteredIssues = useMemo(() => {
    return issues
      .filter(i => activeTab === 'all' || i.type === activeTab || (activeTab === 'pending' && i.status === 'pending'))
      .filter(i => i.productName.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [issues, activeTab, searchQuery]);

  const stats = useMemo(() => ({
    total: issues.length,
    damaged: issues.filter(i => i.type === 'damaged').length,
    expired: issues.filter(i => i.type === 'expired').length,
    nearExpiry: issues.filter(i => i.type === 'near_expiry').length,
    pending: issues.filter(i => i.status === 'pending').length,
    totalValue: issues.filter(i => i.status === 'pending').reduce((sum, i) => sum + i.value, 0),
  }), [issues]);

  const handleSubmit = () => {
    const product = inventory.find(p => p.id === form.productId);
    if (!product || form.quantity <= 0) {
      toast({ title: 'Error', description: 'Please select product and enter quantity.', variant: 'destructive' });
      return;
    }

    const issue: StockIssue = {
      id: generateId(),
      productId: form.productId,
      productName: product.name,
      batchNumber: form.batchNumber,
      type: form.type,
      quantity: form.quantity,
      reason: form.reason,
      reportedDate: new Date().toISOString(),
      status: 'pending',
      warehouseId: form.warehouseId,
      value: form.quantity * product.cost,
    };

    saveStockIssue(issue);
    loadData();
    setIsModalOpen(false);
    setForm({ productId: '', batchNumber: '', type: 'damaged', quantity: 0, reason: '', warehouseId: '' });
    toast({ title: 'Stock Issue Reported', description: `${product.name} reported as ${form.type}.` });
  };

  const handleResolve = (id: string, status: StockIssue['status']) => {
    const issue = issues.find(i => i.id === id);
    if (!issue) return;

    saveStockIssue({ ...issue, status, resolvedDate: new Date().toISOString() });

    if (status === 'written_off' || status === 'disposed') {
      const product = inventory.find(p => p.id === issue.productId);
      if (product) {
        saveInventoryItem({ ...product, quantity: Math.max(0, product.quantity - issue.quantity), lastUpdated: new Date().toISOString() });
      }
    }

    loadData();
    toast({ title: 'Issue Resolved', description: `Stock marked as ${status.replace('_', ' ')}.` });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'damaged': return 'bg-destructive/10 text-destructive';
      case 'expired': return 'bg-orange-500/10 text-orange-500';
      case 'near_expiry': return 'bg-warning/10 text-warning';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              Damaged & Expired Stock
            </h1>
            <p className="text-muted-foreground mt-1">Manage damaged, expired and near-expiry inventory</p>
          </motion.div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadData}><RefreshCw className="w-4 h-4 mr-2" />Refresh</Button>
            <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Report Issue</Button>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Issues</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Damaged</p>
            <p className="text-2xl font-bold text-destructive">{stats.damaged}</p>
          </div>
          <div className="bg-orange-500/10 rounded-xl p-4 border border-orange-500/20">
            <p className="text-sm text-muted-foreground">Expired</p>
            <p className="text-2xl font-bold text-orange-500">{stats.expired}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Near Expiry</p>
            <p className="text-2xl font-bold text-warning">{stats.nearExpiry}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-info">{stats.pending}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">At Risk Value</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(stats.totalValue)}</p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="damaged">Damaged</TabsTrigger>
              <TabsTrigger value="expired">Expired</TabsTrigger>
              <TabsTrigger value="near_expiry">Near Expiry</TabsTrigger>
            </TabsList>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
          </div>

          <TabsContent value={activeTab} className="mt-4">
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Product</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Batch</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Type</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Qty</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Value</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Reason</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <AnimatePresence>
                      {filteredIssues.map((issue, idx) => (
                        <motion.tr key={issue.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.02 }} className="hover:bg-muted/30">
                          <td className="p-4 font-medium">{issue.productName}</td>
                          <td className="p-4 font-mono text-sm">{issue.batchNumber || '-'}</td>
                          <td className="p-4 text-center">
                            <span className={cn("px-2 py-1 rounded-full text-xs font-medium capitalize", getTypeColor(issue.type))}>{issue.type.replace('_', ' ')}</span>
                          </td>
                          <td className="p-4 text-right font-medium">{issue.quantity}</td>
                          <td className="p-4 text-right text-destructive">{formatCurrency(issue.value)}</td>
                          <td className="p-4 text-sm text-muted-foreground">{issue.reason}</td>
                          <td className="p-4 text-center">
                            <span className={cn("px-2 py-1 rounded-full text-xs capitalize", issue.status === 'pending' ? "bg-warning/10 text-warning" : "bg-success/10 text-success")}>{issue.status.replace('_', ' ')}</span>
                          </td>
                          <td className="p-4">
                            {issue.status === 'pending' && (
                              <div className="flex items-center justify-center gap-1">
                                <Button variant="outline" size="sm" onClick={() => handleResolve(issue.id, 'written_off')}>Write Off</Button>
                                <Button variant="ghost" size="sm" onClick={() => handleResolve(issue.id, 'disposed')} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                              </div>
                            )}
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
              {filteredIssues.length === 0 && <div className="p-8 text-center text-muted-foreground">No issues found.</div>}
            </div>
          </TabsContent>
        </Tabs>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Report Stock Issue</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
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
                <div className="space-y-2">
                  <Label>Issue Type</Label>
                  <Select value={form.type} onValueChange={(v: StockIssue['type']) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="damaged">Damaged</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                      <SelectItem value="near_expiry">Near Expiry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Batch Number (Optional)</Label>
                <Input value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Reason</Label>
                <Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Describe the issue..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSubmit}>Report Issue</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
