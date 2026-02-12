import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Building2, Edit, Trash2, Check, Settings, ArrowRightLeft, Globe } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { generateId, formatCurrency, initializeSampleData } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Company {
  id: string;
  name: string;
  code: string;
  address: string;
  gstin?: string;
  pan?: string;
  email: string;
  phone: string;
  currency: string;
  fiscalYearStart: string;
  isActive: boolean;
  isDefault: boolean;
  logo?: string;
  financials: {
    revenue: number;
    expenses: number;
    assets: number;
    liabilities: number;
  };
}

interface InterCompanyTransaction {
  id: string;
  date: string;
  fromCompanyId: string;
  fromCompanyName: string;
  toCompanyId: string;
  toCompanyName: string;
  type: 'transfer' | 'loan' | 'expense_allocation';
  amount: number;
  description: string;
  status: 'pending' | 'approved' | 'completed';
}

const COMPANIES_KEY = 'erp_companies';
const INTERCO_KEY = 'erp_intercompany_transactions';

function getCompanies(): Company[] {
  const data = localStorage.getItem(COMPANIES_KEY);
  if (!data) {
      const defaults: Company[] = [
        { id: '1', name: 'SwiftFlow Technologies Pvt Ltd', code: 'SFTECH', address: '123 Tech Park, Bangalore', gstin: '29ABCDE1234F1Z5', pan: 'ABCDE1234F', email: 'info@swiftflow.com', phone: '+91 9876543210', currency: 'AED', fiscalYearStart: '04-01', isActive: true, isDefault: true, financials: { revenue: 5000000, expenses: 3500000, assets: 8000000, liabilities: 2000000 } },
        { id: '2', name: 'SwiftFlow Trading Co', code: 'SFTRADE', address: '456 Commerce St, Mumbai', gstin: '27FGHIJ5678K2L3', pan: 'FGHIJ5678K', email: 'trading@swiftflow.com', phone: '+91 9876543211', currency: 'AED', fiscalYearStart: '04-01', isActive: true, isDefault: false, financials: { revenue: 3000000, expenses: 2200000, assets: 4500000, liabilities: 1500000 } },
        { id: '3', name: 'SwiftFlow International LLC', code: 'SFINTL', address: '789 Global Ave, Dubai', email: 'intl@swiftflow.com', phone: '+971 50 1234567', currency: 'AED', fiscalYearStart: '01-01', isActive: true, isDefault: false, financials: { revenue: 200000, expenses: 150000, assets: 500000, liabilities: 100000 } },
      ];
    localStorage.setItem(COMPANIES_KEY, JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(data);
}

function saveCompany(company: Company): void {
  const companies = getCompanies();
  if (company.isDefault) companies.forEach(c => c.isDefault = false);
  const index = companies.findIndex(c => c.id === company.id);
  if (index >= 0) companies[index] = company;
  else companies.push(company);
  localStorage.setItem(COMPANIES_KEY, JSON.stringify(companies));
}

function deleteCompany(id: string): void {
  const companies = getCompanies().filter(c => c.id !== id);
  localStorage.setItem(COMPANIES_KEY, JSON.stringify(companies));
}

function getInterCompanyTransactions(): InterCompanyTransaction[] {
  const data = localStorage.getItem(INTERCO_KEY);
  return data ? JSON.parse(data) : [];
}

function saveInterCompanyTransaction(txn: InterCompanyTransaction): void {
  const txns = getInterCompanyTransactions();
  const index = txns.findIndex(t => t.id === txn.id);
  if (index >= 0) txns[index] = txn;
  else txns.push(txn);
  localStorage.setItem(INTERCO_KEY, JSON.stringify(txns));
}

export default function MultiCompanyAccounting() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [transactions, setTransactions] = useState<InterCompanyTransaction[]>([]);
  const [activeTab, setActiveTab] = useState('companies');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [companyForm, setCompanyForm] = useState({ name: '', code: '', address: '', gstin: '', pan: '', email: '', phone: '', currency: 'INR', fiscalYearStart: '04-01' });
  const [txnForm, setTxnForm] = useState({ fromCompanyId: '', toCompanyId: '', type: 'transfer' as InterCompanyTransaction['type'], amount: 0, description: '' });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => { setCompanies(getCompanies()); setTransactions(getInterCompanyTransactions()); };

  const filteredCompanies = useMemo(() => {
    return companies.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.code.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [companies, searchQuery]);

  const stats = useMemo(() => ({
    totalCompanies: companies.length,
    activeCompanies: companies.filter(c => c.isActive).length,
    totalRevenue: companies.reduce((sum, c) => sum + c.financials.revenue, 0),
    totalAssets: companies.reduce((sum, c) => sum + c.financials.assets, 0),
    pendingTransactions: transactions.filter(t => t.status === 'pending').length,
  }), [companies, transactions]);

  const handleEditCompany = (company: Company) => {
    setEditingCompany(company);
    setCompanyForm({ name: company.name, code: company.code, address: company.address, gstin: company.gstin || '', pan: company.pan || '', email: company.email, phone: company.phone, currency: company.currency, fiscalYearStart: company.fiscalYearStart });
    setIsCompanyModalOpen(true);
  };

  const handleNewCompany = () => {
    setEditingCompany(null);
    setCompanyForm({ name: '', code: '', address: '', gstin: '', pan: '', email: '', phone: '', currency: 'AED', fiscalYearStart: '04-01' });
    setIsCompanyModalOpen(true);
  };

  const handleSaveCompany = () => {
    if (!companyForm.name || !companyForm.code) {
      toast({ title: 'Error', description: 'Please fill required fields.', variant: 'destructive' });
      return;
    }
    const company: Company = {
      id: editingCompany?.id || generateId(),
      name: companyForm.name,
      code: companyForm.code,
      address: companyForm.address,
      gstin: companyForm.gstin,
      pan: companyForm.pan,
      email: companyForm.email,
      phone: companyForm.phone,
      currency: companyForm.currency,
      fiscalYearStart: companyForm.fiscalYearStart,
      isActive: editingCompany?.isActive ?? true,
      isDefault: editingCompany?.isDefault ?? false,
      financials: editingCompany?.financials || { revenue: 0, expenses: 0, assets: 0, liabilities: 0 },
    };
    saveCompany(company);
    loadData();
    setIsCompanyModalOpen(false);
    toast({ title: editingCompany ? 'Company Updated' : 'Company Created' });
  };

  const handleDeleteCompany = (id: string) => {
    const company = companies.find(c => c.id === id);
    if (company?.isDefault) {
      toast({ title: 'Error', description: 'Cannot delete default company.', variant: 'destructive' });
      return;
    }
    deleteCompany(id);
    loadData();
    toast({ title: 'Company Deleted' });
  };

  const handleSetDefault = (company: Company) => {
    saveCompany({ ...company, isDefault: true });
    loadData();
    toast({ title: 'Default Company Set' });
  };

  const handleSaveTransaction = () => {
    if (!txnForm.fromCompanyId || !txnForm.toCompanyId || txnForm.amount <= 0) {
      toast({ title: 'Error', description: 'Please fill all fields.', variant: 'destructive' });
      return;
    }
    if (txnForm.fromCompanyId === txnForm.toCompanyId) {
      toast({ title: 'Error', description: 'Cannot transfer to same company.', variant: 'destructive' });
      return;
    }
    const fromCompany = companies.find(c => c.id === txnForm.fromCompanyId);
    const toCompany = companies.find(c => c.id === txnForm.toCompanyId);
    const txn: InterCompanyTransaction = {
      id: generateId(),
      date: new Date().toISOString(),
      fromCompanyId: txnForm.fromCompanyId,
      fromCompanyName: fromCompany?.name || '',
      toCompanyId: txnForm.toCompanyId,
      toCompanyName: toCompany?.name || '',
      type: txnForm.type,
      amount: txnForm.amount,
      description: txnForm.description,
      status: 'pending',
    };
    saveInterCompanyTransaction(txn);
    loadData();
    setIsTransactionModalOpen(false);
    setTxnForm({ fromCompanyId: '', toCompanyId: '', type: 'transfer', amount: 0, description: '' });
    toast({ title: 'Transaction Created' });
  };

  const handleApproveTransaction = (id: string) => {
    const txn = transactions.find(t => t.id === id);
    if (!txn) return;
    saveInterCompanyTransaction({ ...txn, status: 'completed' });
    loadData();
    toast({ title: 'Transaction Approved' });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-indigo-500" />
              </div>
              Multi-Company Accounting
            </h1>
            <p className="text-muted-foreground mt-1">Manage multiple companies and inter-company transactions</p>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Companies</p>
            <p className="text-2xl font-bold text-foreground">{stats.totalCompanies}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Active</p>
            <p className="text-2xl font-bold text-success">{stats.activeCompanies}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">Total Revenue</p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(stats.totalRevenue)}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Total Assets</p>
            <p className="text-2xl font-bold text-info">{formatCurrency(stats.totalAssets)}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Pending Transfers</p>
            <p className="text-2xl font-bold text-warning">{stats.pendingTransactions}</p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <TabsList>
              <TabsTrigger value="companies">Companies ({companies.length})</TabsTrigger>
              <TabsTrigger value="transactions">Inter-Company ({transactions.length})</TabsTrigger>
            </TabsList>
            <div className="flex gap-2">
              {activeTab === 'companies' && <Button onClick={handleNewCompany}><Plus className="w-4 h-4 mr-2" />Add Company</Button>}
              {activeTab === 'transactions' && <Button onClick={() => setIsTransactionModalOpen(true)}><ArrowRightLeft className="w-4 h-4 mr-2" />New Transfer</Button>}
            </div>
          </div>

          <TabsContent value="companies" className="mt-4">
            <div className="relative w-full sm:w-64 mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search companies..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <AnimatePresence>
                {filteredCompanies.map((company, index) => (
                  <motion.div key={company.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className={cn("bg-card rounded-xl border p-6", company.isDefault ? "border-primary" : "border-border")}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold", company.isDefault ? "bg-primary text-primary-foreground" : "bg-muted")}>
                          {company.code.substring(0, 2)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{company.name}</h3>
                            {company.isDefault && <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">Default</span>}
                          </div>
                          <p className="text-sm text-muted-foreground">{company.code}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                            <Globe className="w-3 h-3" />
                            <span>{company.currency}</span>
                          </div>
                        </div>
                      </div>
                      <span className={cn("px-2 py-1 rounded-full text-xs", company.isActive ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>{company.isActive ? 'Active' : 'Inactive'}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <p className="text-xs text-muted-foreground">Revenue</p>
                        <p className="font-bold text-success">{formatCurrency(company.financials.revenue)}</p>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <p className="text-xs text-muted-foreground">Expenses</p>
                        <p className="font-bold text-destructive">{formatCurrency(company.financials.expenses)}</p>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <p className="text-xs text-muted-foreground">Assets</p>
                        <p className="font-bold text-primary">{formatCurrency(company.financials.assets)}</p>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <p className="text-xs text-muted-foreground">Liabilities</p>
                        <p className="font-bold text-orange-500">{formatCurrency(company.financials.liabilities)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 border-t border-border pt-4">
                      <Button variant="outline" size="sm" onClick={() => handleEditCompany(company)} className="flex-1"><Edit className="w-4 h-4 mr-1" />Edit</Button>
                      {!company.isDefault && <Button variant="outline" size="sm" onClick={() => handleSetDefault(company)}><Check className="w-4 h-4" /></Button>}
                      {!company.isDefault && <Button variant="ghost" size="sm" onClick={() => handleDeleteCompany(company.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="transactions" className="mt-4">
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">From</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Type</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">To</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Amount</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {transactions.map((txn, index) => (
                      <motion.tr key={txn.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                        <td className="p-4 text-muted-foreground">{new Date(txn.date).toLocaleDateString()}</td>
                        <td className="p-4 font-medium">{txn.fromCompanyName}</td>
                        <td className="p-4 text-center"><ArrowRightLeft className="w-4 h-4 mx-auto text-muted-foreground" /></td>
                        <td className="p-4 font-medium">{txn.toCompanyName}</td>
                        <td className="p-4 text-right font-bold">{formatCurrency(txn.amount)}</td>
                        <td className="p-4 text-center">
                          <span className={cn("px-2 py-1 rounded-full text-xs capitalize", txn.status === 'completed' ? "bg-success/10 text-success" : txn.status === 'pending' ? "bg-warning/10 text-warning" : "bg-muted")}>{txn.status}</span>
                        </td>
                        <td className="p-4 text-center">
                          {txn.status === 'pending' && <Button size="sm" variant="outline" onClick={() => handleApproveTransaction(txn.id)}>Approve</Button>}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {transactions.length === 0 && <div className="p-8 text-center text-muted-foreground">No inter-company transactions.</div>}
            </div>
          </TabsContent>
        </Tabs>

        <Dialog open={isCompanyModalOpen} onOpenChange={setIsCompanyModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{editingCompany ? 'Edit Company' : 'Add Company'}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Company Name *</Label><Input value={companyForm.name} onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })} /></div>
                <div className="space-y-2"><Label>Company Code *</Label><Input value={companyForm.code} onChange={(e) => setCompanyForm({ ...companyForm, code: e.target.value.toUpperCase() })} maxLength={10} /></div>
              </div>
              <div className="space-y-2"><Label>Address</Label><Textarea value={companyForm.address} onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>GSTIN</Label><Input value={companyForm.gstin} onChange={(e) => setCompanyForm({ ...companyForm, gstin: e.target.value })} /></div>
                <div className="space-y-2"><Label>PAN</Label><Input value={companyForm.pan} onChange={(e) => setCompanyForm({ ...companyForm, pan: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Email</Label><Input type="email" value={companyForm.email} onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })} /></div>
                <div className="space-y-2"><Label>Phone</Label><Input value={companyForm.phone} onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select value={companyForm.currency} onValueChange={(v) => setCompanyForm({ ...companyForm, currency: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      <SelectItem value="AED">AED - UAE Dirham</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fiscal Year Start</Label>
                  <Select value={companyForm.fiscalYearStart} onValueChange={(v) => setCompanyForm({ ...companyForm, fiscalYearStart: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="01-01">January (Calendar Year)</SelectItem>
                      <SelectItem value="04-01">April (Indian FY)</SelectItem>
                      <SelectItem value="07-01">July</SelectItem>
                      <SelectItem value="10-01">October</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCompanyModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveCompany}>{editingCompany ? 'Update' : 'Create'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isTransactionModalOpen} onOpenChange={setIsTransactionModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Inter-Company Transfer</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>From Company</Label>
                  <Select value={txnForm.fromCompanyId} onValueChange={(v) => setTxnForm({ ...txnForm, fromCompanyId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {companies.filter(c => c.isActive).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>To Company</Label>
                  <Select value={txnForm.toCompanyId} onValueChange={(v) => setTxnForm({ ...txnForm, toCompanyId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {companies.filter(c => c.isActive && c.id !== txnForm.fromCompanyId).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={txnForm.type} onValueChange={(v: InterCompanyTransaction['type']) => setTxnForm({ ...txnForm, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="transfer">Fund Transfer</SelectItem>
                      <SelectItem value="loan">Inter-Company Loan</SelectItem>
                      <SelectItem value="expense_allocation">Expense Allocation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Amount</Label><Input type="number" value={txnForm.amount} onChange={(e) => setTxnForm({ ...txnForm, amount: Number(e.target.value) })} /></div>
              </div>
              <div className="space-y-2"><Label>Description</Label><Textarea value={txnForm.description} onChange={(e) => setTxnForm({ ...txnForm, description: e.target.value })} /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsTransactionModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveTransaction}>Create Transfer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
