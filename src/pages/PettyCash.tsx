import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Download,
  Trash2,
  Edit,
  Wallet,
  ArrowRightLeft,
  Calendar,
  Filter,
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
import {
  getTransactions,
  saveTransaction,
  deleteTransaction,
  formatCurrency,
  formatDate,
  generateId,
  Transaction,
} from '@/lib/localStorage';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const pettyCashCategories = ['Office Supplies', 'Staff Refreshments', 'Local Travel', 'Maintenance', 'Stationery', 'Miscellaneous'];
const paymentMethods = ['Cash', 'Digital Wallet'];

export default function PettyCash() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    let pettyCashTxns = getTransactions().filter(t => t.type === 'petty_cash');
    
    if (pettyCashTxns.length === 0) {
      const today = new Date();
      const samplePettyCash: Transaction[] = [
        { id: generateId(), type: 'petty_cash', category: 'Office Supplies', amount: 45.50, date: today.toISOString(), description: 'Printer paper and ink cartridges', paymentMethod: 'Cash', reference: 'PC-001', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Local Travel', amount: 25.00, date: today.toISOString(), description: 'Taxi fare for urgent delivery', paymentMethod: 'Cash', reference: 'PC-002', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Staff Refreshments', amount: 32.75, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1).toISOString(), description: 'Tea and snacks for client meeting', paymentMethod: 'Cash', reference: 'PC-003', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Miscellaneous', amount: 18.50, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1).toISOString(), description: 'Courier charges for documents', paymentMethod: 'Cash', reference: 'PC-004', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Maintenance', amount: 75.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2).toISOString(), description: 'Emergency AC repair', paymentMethod: 'Cash', reference: 'PC-005', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Stationery', amount: 28.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2).toISOString(), description: 'Pens, markers, sticky notes', paymentMethod: 'Cash', reference: 'PC-006', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Maintenance', amount: 50.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3).toISOString(), description: 'Cleaning supplies for warehouse', paymentMethod: 'Cash', reference: 'PC-007', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Local Travel', amount: 35.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3).toISOString(), description: 'Fuel for delivery bike', paymentMethod: 'Cash', reference: 'PC-008', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Staff Refreshments', amount: 22.50, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 4).toISOString(), description: 'Coffee and water bottles for staff', paymentMethod: 'Cash', reference: 'PC-009', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Miscellaneous', amount: 15.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 4).toISOString(), description: 'Parking fees for client visit', paymentMethod: 'Cash', reference: 'PC-010', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Office Supplies', amount: 62.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5).toISOString(), description: 'File folders and document organizers', paymentMethod: 'Cash', reference: 'PC-011', status: 'completed' },
        { id: generateId(), type: 'petty_cash', category: 'Local Travel', amount: 40.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5).toISOString(), description: 'Metro card recharge for staff', paymentMethod: 'Cash', reference: 'PC-012', status: 'completed' },
      ];
      
      samplePettyCash.forEach(txn => saveTransaction(txn));
      pettyCashTxns = samplePettyCash;
    }
    
    setTransactions(pettyCashTxns);
  }, []);

  const [formData, setFormData] = useState({
    category: 'Office Supplies',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: '',
    paymentMethod: 'Cash',
    reference: '',
  });

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || t.category === categoryFilter;
      return matchesSearch && matchesCategory;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchQuery, categoryFilter]);

  const totalSpent = transactions.reduce((sum, t) => sum + t.amount, 0);
  const thisMonthSpent = transactions
    .filter(t => {
      const tDate = new Date(t.date);
      const now = new Date();
      return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
    })
    .reduce((sum, t) => sum + t.amount, 0);

  const handleOpenModal = (transaction?: Transaction) => {
    if (transaction) {
      setEditingTransaction(transaction);
      setFormData({
        category: transaction.category,
        amount: transaction.amount,
        date: transaction.date.split('T')[0],
        description: transaction.description,
        paymentMethod: transaction.paymentMethod,
        reference: transaction.reference || '',
      });
    } else {
      setEditingTransaction(null);
      setFormData({
        category: 'Office Supplies',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        description: '',
        paymentMethod: 'Cash',
        reference: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const newTransaction: Transaction = {
      id: editingTransaction?.id || generateId(),
      type: 'petty_cash',
      ...formData,
      date: new Date(formData.date).toISOString(),
      status: 'completed',
    };
    
    saveTransaction(newTransaction);
    setTransactions(getTransactions().filter(t => t.type === 'petty_cash'));
    setIsModalOpen(false);
    toast({
      title: editingTransaction ? 'Petty Cash Updated' : 'Petty Cash Recorded',
      description: `${formatCurrency(formData.amount)} has been ${editingTransaction ? 'updated' : 'recorded'}.`,
    });
  };

  const handleDelete = (id: string) => {
    deleteTransaction(id);
    setTransactions(getTransactions().filter(t => t.type === 'petty_cash'));
    toast({
      title: 'Record Deleted',
      description: 'The petty cash record has been removed.',
    });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-warning" />
              </div>
              Petty Cash
            </h1>
            <p className="text-muted-foreground mt-1">Manage small daily expenses and cash float</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-3"
          >
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Log Report
            </Button>
            <Button onClick={() => handleOpenModal()} className="bg-warning hover:bg-warning/90 text-warning-foreground">
              <Plus className="w-4 h-4 mr-2" />
              Add Expense
            </Button>
          </motion.div>
        </div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div className="bg-gradient-to-br from-warning/10 to-warning/5 rounded-xl p-6 border border-warning/20">
            <p className="text-sm text-muted-foreground mb-1">Total Petty Cash Spent</p>
            <p className="text-3xl font-bold text-warning">{formatCurrency(totalSpent)}</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <p className="text-sm text-muted-foreground mb-1">Spent This Month</p>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(thisMonthSpent)}</p>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search petty cash..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              {pettyCashCategories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>

        {/* Transactions List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          <AnimatePresence>
            {filteredTransactions.map((transaction, index) => (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center">
                    <ArrowRightLeft className="w-6 h-6 text-warning" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-foreground truncate">{transaction.description}</p>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-warning">
                        {transaction.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(transaction.date)}
                      </span>
                      <span>{transaction.paymentMethod}</span>
                    </div>
                  </div>
                  
                  <p className="text-xl font-bold text-foreground">
                    {formatCurrency(transaction.amount)}
                  </p>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenModal(transaction)}
                      className="h-8 w-8"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(transaction.id)}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {filteredTransactions.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No petty cash records found.
            </div>
          )}
        </motion.div>

        {/* Add/Edit Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingTransaction ? 'Edit Petty Cash' : 'Record Petty Cash Expense'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(v) => setFormData({ ...formData, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {pettyCashCategories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., Office tea/coffee"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={(v) => setFormData({ ...formData, paymentMethod: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentMethods.map(m => (
                        <SelectItem key={m} value={m}>{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} className="bg-warning hover:bg-warning/90 text-warning-foreground">
                {editingTransaction ? 'Update' : 'Record'} Expense
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
