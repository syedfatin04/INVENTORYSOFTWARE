import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Tag, Users, Edit, Trash2, DollarSign, Percent, Save } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getCustomers, saveCustomer, getSuppliers, saveSupplier, getInventory, generateId, formatCurrency, initializeSampleData, Customer, Supplier, CustomerPrice, SupplierProductPrice } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface PricingTier {
  id: string;
  name: string;
  discount: number;
  minOrderValue?: number;
}

const TIERS_KEY = 'erp_pricing_tiers';

function getPricingTiers(): PricingTier[] {
  const data = localStorage.getItem(TIERS_KEY);
  if (!data) {
    const defaults: PricingTier[] = [
      { id: '1', name: 'Standard', discount: 0 },
      { id: '2', name: 'Silver', discount: 5, minOrderValue: 10000 },
      { id: '3', name: 'Gold', discount: 10, minOrderValue: 50000 },
      { id: '4', name: 'Platinum', discount: 15, minOrderValue: 100000 },
    ];
    localStorage.setItem(TIERS_KEY, JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(data);
}

function savePricingTier(tier: PricingTier): void {
  const tiers = getPricingTiers();
  const idx = tiers.findIndex(t => t.id === tier.id);
  if (idx >= 0) tiers[idx] = tier;
  else tiers.push(tier);
  localStorage.setItem(TIERS_KEY, JSON.stringify(tiers));
}

function deletePricingTier(id: string): void {
  const tiers = getPricingTiers().filter(t => t.id !== id);
  localStorage.setItem(TIERS_KEY, JSON.stringify(tiers));
}

export default function PartyRateSettings() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [tiers, setTiers] = useState<PricingTier[]>([]);
  const [activeTab, setActiveTab] = useState('customers');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isTierModalOpen, setIsTierModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [tierForm, setTierForm] = useState({ id: '', name: '', discount: 0, minOrderValue: 0 });
  const [priceForm, setPriceForm] = useState<{ productId: string; price: number }[]>([]);

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => {
    setCustomers(getCustomers());
    setSuppliers(getSuppliers());
    setTiers(getPricingTiers());
  };

  const inventory = useMemo(() => getInventory(), []);

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [customers, searchQuery]);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [suppliers, searchQuery]);

  const handleOpenCustomerPricing = (customer: Customer) => {
    setSelectedCustomer(customer);
    setPriceForm(customer.customPrices?.map(p => ({ productId: p.productId, price: p.price })) || []);
    setIsCustomerModalOpen(true);
  };

  const handleOpenSupplierPricing = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setPriceForm(supplier.productPrices?.map(p => ({ productId: p.productId, price: p.price })) || []);
    setIsCustomerModalOpen(true);
  };

  const handleAddPriceRow = () => {
    setPriceForm([...priceForm, { productId: '', price: 0 }]);
  };

  const handlePriceChange = (index: number, field: string, value: any) => {
    const newPrices = [...priceForm];
    newPrices[index] = { ...newPrices[index], [field]: value };
    if (field === 'productId') {
      const product = inventory.find(p => p.id === value);
      if (product) newPrices[index].price = product.price;
    }
    setPriceForm(newPrices);
  };

  const handleRemovePriceRow = (index: number) => {
    setPriceForm(priceForm.filter((_, i) => i !== index));
  };

  const handleSaveCustomerPrices = () => {
    if (!selectedCustomer) return;
    const customPrices: CustomerPrice[] = priceForm.filter(p => p.productId).map(p => ({ productId: p.productId, price: p.price }));
    saveCustomer({ ...selectedCustomer, customPrices });
    loadData();
    setIsCustomerModalOpen(false);
    toast({ title: 'Prices Saved', description: `Custom prices updated for ${selectedCustomer.name}.` });
  };

  const handleSaveSupplierPrices = () => {
    if (!selectedSupplier) return;
    const productPrices: SupplierProductPrice[] = priceForm.filter(p => p.productId).map(p => ({
      productId: p.productId,
      price: p.price,
      lastUpdated: new Date().toISOString(),
    }));
    saveSupplier({ ...selectedSupplier, productPrices });
    loadData();
    setIsCustomerModalOpen(false);
    setSelectedSupplier(null);
    toast({ title: 'Prices Saved', description: `Product prices updated for ${selectedSupplier.name}.` });
  };

  const handleChangeTier = (customerId: string, tierId: string) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;
    saveCustomer({ ...customer, pricingTier: tierId });
    loadData();
    toast({ title: 'Tier Updated' });
  };

  const handleOpenTierModal = (tier?: PricingTier) => {
    if (tier) {
      setTierForm({ id: tier.id, name: tier.name, discount: tier.discount, minOrderValue: tier.minOrderValue || 0 });
    } else {
      setTierForm({ id: '', name: '', discount: 0, minOrderValue: 0 });
    }
    setIsTierModalOpen(true);
  };

  const handleSaveTier = () => {
    if (!tierForm.name) {
      toast({ title: 'Error', description: 'Enter tier name.', variant: 'destructive' });
      return;
    }
    const tier: PricingTier = {
      id: tierForm.id || generateId(),
      name: tierForm.name,
      discount: tierForm.discount,
      minOrderValue: tierForm.minOrderValue || undefined,
    };
    savePricingTier(tier);
    loadData();
    setIsTierModalOpen(false);
    toast({ title: tierForm.id ? 'Tier Updated' : 'Tier Created' });
  };

  const handleDeleteTier = (id: string) => {
    if (id === '1') {
      toast({ title: 'Cannot Delete', description: 'Standard tier cannot be deleted.', variant: 'destructive' });
      return;
    }
    deletePricingTier(id);
    loadData();
    toast({ title: 'Tier Deleted' });
  };

  const getTierName = (tierId?: string) => tiers.find(t => t.id === tierId)?.name || 'Standard';

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Tag className="w-5 h-5 text-purple-500" />
              </div>
              Party-wise Rate Settings
            </h1>
            <p className="text-muted-foreground mt-1">Manage custom pricing for customers and suppliers</p>
          </motion.div>
          <Button onClick={() => handleOpenTierModal()}><Plus className="w-4 h-4 mr-2" />Add Pricing Tier</Button>
        </div>

        {/* Pricing Tiers */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {tiers.map(tier => (
            <div key={tier.id} className="bg-card rounded-xl p-4 border border-border">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold">{tier.name}</h4>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleOpenTierModal(tier)}><Edit className="w-3 h-3" /></Button>
                  {tier.id !== '1' && <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDeleteTier(tier.id)}><Trash2 className="w-3 h-3" /></Button>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-success" />
                <span className="text-2xl font-bold text-success">{tier.discount}%</span>
                <span className="text-sm text-muted-foreground">discount</span>
              </div>
              {tier.minOrderValue && (
                <p className="text-xs text-muted-foreground mt-1">Min order: {formatCurrency(tier.minOrderValue)}</p>
              )}
              <p className="text-xs text-muted-foreground mt-2">{customers.filter(c => c.pricingTier === tier.id).length} customers</p>
            </div>
          ))}
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <TabsList>
              <TabsTrigger value="customers">Customers ({customers.length})</TabsTrigger>
              <TabsTrigger value="suppliers">Suppliers ({suppliers.length})</TabsTrigger>
            </TabsList>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
          </div>

          <TabsContent value="customers" className="mt-4">
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Type</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Pricing Tier</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Custom Prices</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredCustomers.map((customer, idx) => (
                      <motion.tr key={customer.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.02 }} className="hover:bg-muted/30">
                        <td className="p-4">
                          <p className="font-medium">{customer.name}</p>
                          <p className="text-xs text-muted-foreground">{customer.email}</p>
                        </td>
                        <td className="p-4">
                          <span className={cn("px-2 py-1 rounded-full text-xs capitalize", customer.type === 'wholesale' ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>{customer.type}</span>
                        </td>
                        <td className="p-4">
                          <Select value={customer.pricingTier || '1'} onValueChange={(v) => handleChangeTier(customer.id, v)}>
                            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {tiers.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="p-4 text-center">
                          <span className={cn("px-2 py-1 rounded-full text-xs", customer.customPrices && customer.customPrices.length > 0 ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>
                            {customer.customPrices?.length || 0} products
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <Button variant="outline" size="sm" onClick={() => handleOpenCustomerPricing(customer)}>
                            <DollarSign className="w-4 h-4 mr-1" />Set Prices
                          </Button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredCustomers.length === 0 && <div className="p-8 text-center text-muted-foreground">No customers found.</div>}
            </div>
          </TabsContent>

          <TabsContent value="suppliers" className="mt-4">
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Supplier</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Contact</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Product Prices</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredSuppliers.map((supplier, idx) => (
                      <motion.tr key={supplier.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.02 }} className="hover:bg-muted/30">
                        <td className="p-4">
                          <p className="font-medium">{supplier.name}</p>
                          <p className="text-xs text-muted-foreground">{supplier.email}</p>
                        </td>
                        <td className="p-4 text-muted-foreground">{supplier.phone}</td>
                        <td className="p-4 text-center">
                          <span className={cn("px-2 py-1 rounded-full text-xs", supplier.productPrices && supplier.productPrices.length > 0 ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>
                            {supplier.productPrices?.length || 0} products
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <Button variant="outline" size="sm" onClick={() => handleOpenSupplierPricing(supplier)}>
                            <DollarSign className="w-4 h-4 mr-1" />Set Prices
                          </Button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredSuppliers.length === 0 && <div className="p-8 text-center text-muted-foreground">No suppliers found.</div>}
            </div>
          </TabsContent>
        </Tabs>

        {/* Customer/Supplier Pricing Modal */}
        <Dialog open={isCustomerModalOpen} onOpenChange={(open) => { setIsCustomerModalOpen(open); if (!open) { setSelectedCustomer(null); setSelectedSupplier(null); } }}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Custom Pricing - {selectedCustomer?.name || selectedSupplier?.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                <Label>Product-wise Prices</Label>
                <Button variant="outline" size="sm" onClick={handleAddPriceRow}><Plus className="w-4 h-4 mr-1" />Add Product</Button>
              </div>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-3">Product</th>
                      <th className="text-right p-3">Standard Price</th>
                      <th className="text-right p-3">Custom Price</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {priceForm.map((item, idx) => {
                      const product = inventory.find(p => p.id === item.productId);
                      return (
                        <tr key={idx}>
                          <td className="p-3">
                            <Select value={item.productId} onValueChange={(v) => handlePriceChange(idx, 'productId', v)}>
                              <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                              <SelectContent>
                                {inventory.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="p-3 text-right text-muted-foreground">{product ? formatCurrency(product.price) : '-'}</td>
                          <td className="p-3">
                            <Input type="number" value={item.price} onChange={(e) => handlePriceChange(idx, 'price', Number(e.target.value))} className="text-right w-28 ml-auto" />
                          </td>
                          <td className="p-3">
                            <Button variant="ghost" size="icon" onClick={() => handleRemovePriceRow(idx)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {priceForm.length === 0 && <div className="p-4 text-center text-muted-foreground text-sm">No custom prices set</div>}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCustomerModalOpen(false)}>Cancel</Button>
              <Button onClick={selectedCustomer ? handleSaveCustomerPrices : handleSaveSupplierPrices}><Save className="w-4 h-4 mr-2" />Save Prices</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Tier Modal */}
        <Dialog open={isTierModalOpen} onOpenChange={setIsTierModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>{tierForm.id ? 'Edit' : 'Create'} Pricing Tier</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Tier Name</Label>
                <Input value={tierForm.name} onChange={(e) => setTierForm({ ...tierForm, name: e.target.value })} placeholder="e.g., Gold, Premium" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Discount (%)</Label>
                  <Input type="number" value={tierForm.discount} onChange={(e) => setTierForm({ ...tierForm, discount: Number(e.target.value) })} />
                </div>
                <div className="space-y-2">
                  <Label>Min Order Value</Label>
                  <Input type="number" value={tierForm.minOrderValue} onChange={(e) => setTierForm({ ...tierForm, minOrderValue: Number(e.target.value) })} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsTierModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveTier}>{tierForm.id ? 'Update' : 'Create'} Tier</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
