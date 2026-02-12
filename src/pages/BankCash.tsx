import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Building,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  RefreshCw,
  Edit,
  Trash2,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import { formatCurrency, formatDate } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

interface Account {
  id: string;
  name: string;
  type: 'bank' | 'cash';
  accountNumber?: string;
  balance: number;
  currency: string;
}

interface Transaction {
  id: string;
  accountId: string;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  date: string;
  description: string;
  reference: string;
}

const initialAccounts: Account[] = [
  { id: '1', name: 'Main Business Account', type: 'bank', accountNumber: '****1234', balance: 150000, currency: 'USD' },
  { id: '2', name: 'Payroll Account', type: 'bank', accountNumber: '****5678', balance: 45000, currency: 'USD' },
  { id: '3', name: 'Petty Cash', type: 'cash', balance: 2500, currency: 'USD' },
  { id: '4', name: 'Store Cash Register', type: 'cash', balance: 1200, currency: 'USD' },
];

const initialTransactions: Transaction[] = [
  { id: '1', accountId: '1', type: 'deposit', amount: 15000, date: '2026-01-15', description: 'Customer payment - Invoice #001', reference: 'DEP-001' },
  { id: '2', accountId: '1', type: 'withdrawal', amount: 5000, date: '2026-01-14', description: 'Supplier payment', reference: 'WTH-001' },
  { id: '3', accountId: '2', type: 'withdrawal', amount: 25000, date: '2026-01-13', description: 'Monthly payroll', reference: 'PAY-001' },
  { id: '4', accountId: '3', type: 'deposit', amount: 500, date: '2026-01-12', description: 'Cash replenishment', reference: 'CSH-001' },
  { id: '5', accountId: '1', type: 'transfer', amount: 10000, date: '2026-01-11', description: 'Transfer to payroll account', reference: 'TRF-001' },
];

export default function BankCash() {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

  const [accountForm, setAccountForm] = useState({
    name: '',
    type: 'bank' as const,
    accountNumber: '',
    balance: 0,
  });

  const [transactionForm, setTransactionForm] = useState({
    accountId: '',
    type: 'deposit' as const,
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: '',
  });

  const totals = useMemo(() => ({
    totalBank: accounts.filter(a => a.type === 'bank').reduce((sum, a) => sum + a.balance, 0),
    totalCash: accounts.filter(a => a.type === 'cash').reduce((sum, a) => sum + a.balance, 0),
    totalBalance: accounts.reduce((sum, a) => sum + a.balance, 0),
  }), [accounts]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesAccount = selectedAccount === 'all' || t.accountId === selectedAccount;
      return matchesSearch && matchesAccount;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, searchQuery, selectedAccount]);

  const handleSaveAccount = () => {
    const newAccount: Account = {
      id: Date.now().toString(),
      ...accountForm,
      currency: 'USD',
    };
    setAccounts([...accounts, newAccount]);
    setIsAccountModalOpen(false);
    setAccountForm({ name: '', type: 'bank', accountNumber: '', balance: 0 });
    toast({ title: 'Account Added', description: 'New account has been created.' });
  };

  const handleSaveTransaction = () => {
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      ...transactionForm,
      reference: `TXN-${Date.now().toString().slice(-6)}`,
    };
    setTransactions([...transactions, newTransaction]);
    
    setAccounts(accounts.map(a => {
      if (a.id === transactionForm.accountId) {
        const newBalance = transactionForm.type === 'deposit'
          ? a.balance + transactionForm.amount
          : a.balance - transactionForm.amount;
        return { ...a, balance: newBalance };
      }
      return a;
    }));
    
    setIsTransactionModalOpen(false);
    setTransactionForm({ accountId: '', type: 'deposit', amount: 0, date: new Date().toISOString().split('T')[0], description: '' });
    toast({ title: 'Transaction Recorded', description: 'Transaction has been saved.' });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <Building className="w-5 h-5 text-success" />
              </div>
              Bank & Cash
            </h1>
            <p className="text-muted-foreground mt-1">Manage bank accounts, cash balances, and transactions</p>
          </motion.div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsAccountModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Account
            </Button>
            <Button onClick={() => setIsTransactionModalOpen(true)}>
              <RefreshCw className="w-4 h-4 mr-2" />
              New Transaction
            </Button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-xl p-6 border border-success/20">
            <div className="flex items-center gap-3 mb-2">
              <Building className="w-6 h-6 text-success" />
              <p className="text-sm text-muted-foreground">Total Bank Balance</p>
            </div>
            <p className="text-3xl font-bold text-success">{formatCurrency(totals.totalBank)}</p>
          </div>
          <div className="bg-gradient-to-br from-warning/10 to-warning/5 rounded-xl p-6 border border-warning/20">
            <div className="flex items-center gap-3 mb-2">
              <Wallet className="w-6 h-6 text-warning" />
              <p className="text-sm text-muted-foreground">Total Cash Balance</p>
            </div>
            <p className="text-3xl font-bold text-warning">{formatCurrency(totals.totalCash)}</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <p className="text-sm text-muted-foreground mb-2">Total Available Funds</p>
            <p className="text-3xl font-bold text-foreground">{formatCurrency(totals.totalBalance)}</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1 space-y-4"
          >
            <h2 className="text-lg font-semibold">Accounts</h2>
            {accounts.map((account, index) => (
              <motion.div
                key={account.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  'bg-card rounded-xl border p-4 cursor-pointer transition-all',
                  selectedAccount === account.id ? 'border-primary shadow-md' : 'border-border hover:border-primary/50'
                )}
                onClick={() => setSelectedAccount(selectedAccount === account.id ? 'all' : account.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center',
                      account.type === 'bank' ? 'bg-success/10' : 'bg-warning/10'
                    )}>
                      {account.type === 'bank' ? (
                        <Building className="w-5 h-5 text-success" />
                      ) : (
                        <Wallet className="w-5 h-5 text-warning" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{account.name}</p>
                      {account.accountNumber && (
                        <p className="text-xs text-muted-foreground">{account.accountNumber}</p>
                      )}
                    </div>
                  </div>
                  <p className="font-bold text-foreground">{formatCurrency(account.balance)}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Recent Transactions</h2>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-3">
              <AnimatePresence>
                {filteredTransactions.map((transaction, index) => {
                  const account = accounts.find(a => a.id === transaction.accountId);
                  return (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ delay: index * 0.03 }}
                      className="bg-card rounded-xl border border-border p-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center',
                          transaction.type === 'deposit' ? 'bg-success/10' : 'bg-destructive/10'
                        )}>
                          {transaction.type === 'deposit' ? (
                            <ArrowDownRight className="w-5 h-5 text-success" />
                          ) : (
                            <ArrowUpRight className="w-5 h-5 text-destructive" />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{transaction.description}</p>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <span>{account?.name}</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatDate(transaction.date)}
                            </span>
                          </div>
                        </div>
                        
                        <p className={cn(
                          'text-lg font-bold',
                          transaction.type === 'deposit' ? 'text-success' : 'text-destructive'
                        )}>
                          {transaction.type === 'deposit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        <Dialog open={isAccountModalOpen} onOpenChange={setIsAccountModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Account</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Account Name</Label>
                <Input
                  value={accountForm.name}
                  onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                  placeholder="e.g., Main Business Account"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Account Type</Label>
                  <Select value={accountForm.type} onValueChange={(v: 'bank' | 'cash') => setAccountForm({ ...accountForm, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bank">Bank Account</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Opening Balance</Label>
                  <Input
                    type="number"
                    value={accountForm.balance}
                    onChange={(e) => setAccountForm({ ...accountForm, balance: Number(e.target.value) })}
                  />
                </div>
              </div>
              {accountForm.type === 'bank' && (
                <div className="space-y-2">
                  <Label>Account Number (optional)</Label>
                  <Input
                    value={accountForm.accountNumber}
                    onChange={(e) => setAccountForm({ ...accountForm, accountNumber: e.target.value })}
                    placeholder="****1234"
                  />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAccountModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveAccount}>Add Account</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isTransactionModalOpen} onOpenChange={setIsTransactionModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Transaction</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Account</Label>
                <Select value={transactionForm.accountId} onValueChange={(v) => setTransactionForm({ ...transactionForm, accountId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger>
                  <SelectContent>
                    {accounts.map(a => (
                      <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Transaction Type</Label>
                  <Select value={transactionForm.type} onValueChange={(v: 'deposit' | 'withdrawal' | 'transfer') => setTransactionForm({ ...transactionForm, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="deposit">Deposit</SelectItem>
                      <SelectItem value="withdrawal">Withdrawal</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input
                    type="number"
                    value={transactionForm.amount}
                    onChange={(e) => setTransactionForm({ ...transactionForm, amount: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={transactionForm.date}
                  onChange={(e) => setTransactionForm({ ...transactionForm, date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={transactionForm.description}
                  onChange={(e) => setTransactionForm({ ...transactionForm, description: e.target.value })}
                  placeholder="Enter description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsTransactionModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveTransaction}>Save Transaction</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
