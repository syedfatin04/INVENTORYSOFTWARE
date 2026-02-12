import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Package,
  Calendar,
  Filter,
  Edit,
  Eye,
  CheckCircle,
  ClipboardCheck,
  Truck,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { formatDate, generateId } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

interface GRNItem {
  name: string;
  orderedQty: number;
  receivedQty: number;
  accepted: number;
  rejected: number;
}

interface GRNRecord {
  id: string;
  grnNumber: string;
  poNumber: string;
  supplier: string;
  receiveDate: string;
  items: GRNItem[];
  status: 'pending' | 'partial' | 'complete' | 'rejected';
  notes: string;
}

const initialGRNs: GRNRecord[] = [
  {
    id: '1',
    grnNumber: 'GRN-001',
    poNumber: 'PO-001',
    supplier: 'ABC Supplies Ltd',
    receiveDate: '2026-01-15',
    items: [
      { name: 'Office Chairs', orderedQty: 10, receivedQty: 10, accepted: 10, rejected: 0 },
      { name: 'Desks', orderedQty: 5, receivedQty: 5, accepted: 4, rejected: 1 },
    ],
    status: 'complete',
    notes: 'One desk had minor damage',
  },
  {
    id: '2',
    grnNumber: 'GRN-002',
    poNumber: 'PO-002',
    supplier: 'XYZ Materials',
    receiveDate: '2026-01-14',
    items: [
      { name: 'Raw Materials', orderedQty: 100, receivedQty: 80, accepted: 80, rejected: 0 },
    ],
    status: 'partial',
    notes: 'Partial delivery - remaining items to follow',
  },
  {
    id: '3',
    grnNumber: 'GRN-003',
    poNumber: 'PO-003',
    supplier: 'Tech Solutions',
    receiveDate: '2026-01-12',
    items: [
      { name: 'Laptop', orderedQty: 3, receivedQty: 3, accepted: 3, rejected: 0 },
    ],
    status: 'complete',
    notes: '',
  },
];

const suppliers = ['ABC Supplies Ltd', 'XYZ Materials', 'Tech Solutions', 'Global Trading Co'];

export default function GRN() {
  const [grns, setGrns] = useState<GRNRecord[]>(initialGRNs);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingGRN, setViewingGRN] = useState<GRNRecord | null>(null);

  const [formData, setFormData] = useState({
    poNumber: '',
    supplier: '',
    receiveDate: new Date().toISOString().split('T')[0],
    items: [{ name: '', orderedQty: 0, receivedQty: 0, accepted: 0, rejected: 0 }],
    notes: '',
  });

  const filteredGRNs = useMemo(() => {
    return grns.filter(g => {
      const matchesSearch = g.grnNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.supplier.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || g.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [grns, searchQuery, statusFilter]);

  const stats = useMemo(() => ({
    total: grns.length,
    complete: grns.filter(g => g.status === 'complete').length,
    partial: grns.filter(g => g.status === 'partial').length,
    pending: grns.filter(g => g.status === 'pending').length,
  }), [grns]);

  const handleSave = () => {
    const totalReceived = formData.items.reduce((sum, i) => sum + i.receivedQty, 0);
    const totalOrdered = formData.items.reduce((sum, i) => sum + i.orderedQty, 0);
    let status: GRNRecord['status'] = 'pending';
    if (totalReceived === totalOrdered) status = 'complete';
    else if (totalReceived > 0) status = 'partial';

    const newGRN: GRNRecord = {
      id: generateId(),
      grnNumber: `GRN-${String(grns.length + 1).padStart(3, '0')}`,
      ...formData,
      status,
    };
    setGrns([newGRN, ...grns]);
    setIsModalOpen(false);
    setFormData({
      poNumber: '',
      supplier: '',
      receiveDate: new Date().toISOString().split('T')[0],
      items: [{ name: '', orderedQty: 0, receivedQty: 0, accepted: 0, rejected: 0 }],
      notes: '',
    });
    toast({ title: 'GRN Created', description: 'Goods receipt note has been recorded.' });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { name: '', orderedQty: 0, receivedQty: 0, accepted: 0, rejected: 0 }],
    });
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return 'bg-success/10 text-success';
      case 'partial': return 'bg-warning/10 text-warning';
      case 'pending': return 'bg-info/10 text-info';
      case 'rejected': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5 text-success" />
              </div>
              Goods Receipt Notes
            </h1>
            <p className="text-muted-foreground mt-1">Record and manage incoming stock receipts</p>
          </motion.div>
          
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New GRN
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total GRNs</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Complete</p>
            <p className="text-2xl font-bold text-success">{stats.complete}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Partial</p>
            <p className="text-2xl font-bold text-warning">{stats.partial}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-info">{stats.pending}</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search GRN, PO, or supplier..."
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
              <SelectItem value="complete">Complete</SelectItem>
              <SelectItem value="partial">Partial</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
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
            {filteredGRNs.map((grn, index) => (
              <motion.div
                key={grn.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.03 }}
                className="bg-card rounded-xl border border-border p-5 hover:shadow-lg transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
                      <Package className="w-6 h-6 text-success" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground">{grn.grnNumber}</p>
                        <span className="text-muted-foreground">→</span>
                        <p className="text-sm text-muted-foreground">{grn.poNumber}</p>
                        <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium capitalize', getStatusColor(grn.status))}>
                          {grn.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{grn.supplier}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(grn.receiveDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Package className="w-4 h-4" />
                      {grn.items.length} item(s)
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-4 h-4 text-success" />
                      {grn.items.reduce((sum, i) => sum + i.accepted, 0)} accepted
                    </span>
                  </div>
                  
                  <Button variant="ghost" size="sm" onClick={() => setViewingGRN(grn)}>
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Goods Receipt Note</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>PO Number</Label>
                  <Input
                    value={formData.poNumber}
                    onChange={(e) => setFormData({ ...formData, poNumber: e.target.value })}
                    placeholder="PO-001"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Supplier</Label>
                  <Select value={formData.supplier} onValueChange={(v) => setFormData({ ...formData, supplier: v })}>
                    <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                    <SelectContent>
                      {suppliers.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Receive Date</Label>
                <Input
                  type="date"
                  value={formData.receiveDate}
                  onChange={(e) => setFormData({ ...formData, receiveDate: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Items</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addItem}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Item
                  </Button>
                </div>
                {formData.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-5 gap-2 p-3 bg-muted/30 rounded-lg">
                    <Input
                      placeholder="Item name"
                      value={item.name}
                      onChange={(e) => updateItem(index, 'name', e.target.value)}
                      className="col-span-2"
                    />
                    <Input
                      type="number"
                      placeholder="Ordered"
                      value={item.orderedQty}
                      onChange={(e) => updateItem(index, 'orderedQty', Number(e.target.value))}
                    />
                    <Input
                      type="number"
                      placeholder="Received"
                      value={item.receivedQty}
                      onChange={(e) => updateItem(index, 'receivedQty', Number(e.target.value))}
                    />
                    <Input
                      type="number"
                      placeholder="Accepted"
                      value={item.accepted}
                      onChange={(e) => updateItem(index, 'accepted', Number(e.target.value))}
                    />
                  </div>
                ))}
              </div>
              
              <div className="space-y-2">
                <Label>Notes</Label>
                <Input
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any remarks or observations"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>Create GRN</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!viewingGRN} onOpenChange={() => setViewingGRN(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{viewingGRN?.grnNumber} Details</DialogTitle>
            </DialogHeader>
            {viewingGRN && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">PO Number</p>
                    <p className="font-medium">{viewingGRN.poNumber}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Supplier</p>
                    <p className="font-medium">{viewingGRN.supplier}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Receive Date</p>
                    <p className="font-medium">{formatDate(viewingGRN.receiveDate)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium capitalize', getStatusColor(viewingGRN.status))}>
                      {viewingGRN.status}
                    </span>
                  </div>
                </div>
                
                <div>
                  <p className="font-medium mb-2">Items Received</p>
                  <div className="space-y-2">
                    {viewingGRN.items.map((item, i) => (
                      <div key={i} className="flex justify-between p-3 bg-muted/30 rounded-lg text-sm">
                        <span>{item.name}</span>
                        <span>
                          {item.accepted}/{item.receivedQty} accepted
                          {item.rejected > 0 && <span className="text-destructive ml-2">({item.rejected} rejected)</span>}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {viewingGRN.notes && (
                  <div>
                    <p className="text-muted-foreground text-sm">Notes</p>
                    <p className="text-sm">{viewingGRN.notes}</p>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
