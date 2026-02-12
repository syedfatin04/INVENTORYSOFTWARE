import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  BookOpen,
  Calendar,
  Filter,
  Download,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

interface LedgerEntry {
  id: string;
  date: string;
  account: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  reference: string;
}

const accountTypes = ['All Accounts', 'Cash', 'Bank', 'Accounts Receivable', 'Accounts Payable', 'Sales Revenue', 'Expenses', 'Inventory'];

const sampleEntries: LedgerEntry[] = [
  { id: '1', date: '2026-01-15', account: 'Sales Revenue', description: 'Invoice #INV-001 - Customer A', debit: 0, credit: 5000, balance: 125000, reference: 'INV-001' },
  { id: '2', date: '2026-01-14', account: 'Accounts Receivable', description: 'Invoice #INV-001 - Customer A', debit: 5000, credit: 0, balance: 35000, reference: 'INV-001' },
  { id: '3', date: '2026-01-14', account: 'Cash', description: 'Payment received - Customer B', debit: 3500, credit: 0, balance: 45000, reference: 'PMT-001' },
  { id: '4', date: '2026-01-13', account: 'Accounts Receivable', description: 'Payment received - Customer B', debit: 0, credit: 3500, balance: 30000, reference: 'PMT-001' },
  { id: '5', date: '2026-01-13', account: 'Expenses', description: 'Office supplies purchase', debit: 250, credit: 0, balance: 8750, reference: 'EXP-001' },
  { id: '6', date: '2026-01-12', account: 'Cash', description: 'Office supplies purchase', debit: 0, credit: 250, balance: 41500, reference: 'EXP-001' },
  { id: '7', date: '2026-01-12', account: 'Inventory', description: 'Stock purchase - Supplier X', debit: 12000, credit: 0, balance: 85000, reference: 'PO-001' },
  { id: '8', date: '2026-01-12', account: 'Accounts Payable', description: 'Stock purchase - Supplier X', debit: 0, credit: 12000, balance: 28000, reference: 'PO-001' },
  { id: '9', date: '2026-01-11', account: 'Bank', description: 'Bank transfer to cash', debit: 0, credit: 10000, balance: 150000, reference: 'TRF-001' },
  { id: '10', date: '2026-01-11', account: 'Cash', description: 'Bank transfer to cash', debit: 10000, credit: 0, balance: 41750, reference: 'TRF-001' },
];

export default function GeneralLedger() {
  const [entries] = useState<LedgerEntry[]>(sampleEntries);
  const [searchQuery, setSearchQuery] = useState('');
  const [accountFilter, setAccountFilter] = useState('All Accounts');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const filteredEntries = useMemo(() => {
    return entries.filter(e => {
      const matchesSearch = e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.reference.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesAccount = accountFilter === 'All Accounts' || e.account === accountFilter;
      return matchesSearch && matchesAccount;
    });
  }, [entries, searchQuery, accountFilter]);

  const totals = useMemo(() => ({
    totalDebit: filteredEntries.reduce((sum, e) => sum + e.debit, 0),
    totalCredit: filteredEntries.reduce((sum, e) => sum + e.credit, 0),
  }), [filteredEntries]);

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              General Ledger
            </h1>
            <p className="text-muted-foreground mt-1">View all accounting entries and transactions</p>
          </motion.div>
          
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Ledger
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Entries</p>
            <p className="text-2xl font-bold text-foreground">{filteredEntries.length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Debits</p>
            <p className="text-2xl font-bold text-success">{formatCurrency(totals.totalDebit)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Credits</p>
            <p className="text-2xl font-bold text-info">{formatCurrency(totals.totalCredit)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Balance Check</p>
            <p className={cn('text-2xl font-bold', totals.totalDebit === totals.totalCredit ? 'text-success' : 'text-destructive')}>
              {totals.totalDebit === totals.totalCredit ? 'Balanced' : 'Unbalanced'}
            </p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by description or reference..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={accountFilter} onValueChange={setAccountFilter}>
            <SelectTrigger className="w-full sm:w-56">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Account" />
            </SelectTrigger>
            <SelectContent>
              {accountTypes.map(a => (
                <SelectItem key={a} value={a}>{a}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-xl border border-border overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Account</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Description</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Reference</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Debit</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Credit</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Balance</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry, index) => (
                  <motion.tr
                    key={entry.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="border-t border-border hover:bg-muted/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        {formatDate(entry.date)}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-1 rounded-md bg-muted text-xs font-medium">
                        {entry.account}
                      </span>
                    </td>
                    <td className="p-4 text-sm">{entry.description}</td>
                    <td className="p-4 text-sm text-muted-foreground">{entry.reference}</td>
                    <td className="p-4 text-right">
                      {entry.debit > 0 && (
                        <span className="flex items-center justify-end gap-1 text-success font-medium">
                          <ArrowUpRight className="w-4 h-4" />
                          {formatCurrency(entry.debit)}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {entry.credit > 0 && (
                        <span className="flex items-center justify-end gap-1 text-info font-medium">
                          <ArrowDownRight className="w-4 h-4" />
                          {formatCurrency(entry.credit)}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right font-semibold">{formatCurrency(entry.balance)}</td>
                  </motion.tr>
                ))}
              </tbody>
              <tfoot className="bg-muted/50 font-semibold">
                <tr className="border-t border-border">
                  <td colSpan={4} className="p-4 text-right">Totals:</td>
                  <td className="p-4 text-right text-success">{formatCurrency(totals.totalDebit)}</td>
                  <td className="p-4 text-right text-info">{formatCurrency(totals.totalCredit)}</td>
                  <td className="p-4"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
