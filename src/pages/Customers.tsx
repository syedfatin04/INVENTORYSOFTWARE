import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Download,
  Trash2,
  Edit,
  Users,
  Phone,
  Mail,
  MapPin,
  CreditCard,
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
  getCustomers,
  saveCustomer,
  deleteCustomer,
  formatCurrency,
  formatDate,
  generateId,
  Customer,
} from '@/lib/localStorage';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { exportToCSV } from '@/lib/export';

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>(getCustomers());
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    type: 'retail' as 'retail' | 'wholesale',
    creditLimit: 10000,
  });

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchesSearch = 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'All' || c.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [customers, searchQuery, typeFilter]);

  const stats = useMemo(() => {
    const total = customers.length;
    const retail = customers.filter(c => c.type === 'retail').length;
    const wholesale = customers.filter(c => c.type === 'wholesale').length;
    const totalOutstanding = customers.reduce((sum, c) => sum + c.outstanding, 0);
    return { total, retail, wholesale, totalOutstanding };
  }, [customers]);

  const handleOpenModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        type: customer.type,
        creditLimit: customer.creditLimit,
      });
    } else {
      setEditingCustomer(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        type: 'retail',
        creditLimit: 10000,
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const newCustomer: Customer = {
      id: editingCustomer?.id || generateId(),
      ...formData,
      outstanding: editingCustomer?.outstanding || 0,
      createdAt: editingCustomer?.createdAt || new Date().toISOString(),
    };
    
    saveCustomer(newCustomer);
    setCustomers(getCustomers());
    setIsModalOpen(false);
    toast({
      title: editingCustomer ? 'Customer Updated' : 'Customer Added',
      description: `${formData.name} has been ${editingCustomer ? 'updated' : 'added'}.`,
    });
  };

  const handleDelete = (id: string) => {
    deleteCustomer(id);
    setCustomers(getCustomers());
    toast({
      title: 'Customer Deleted',
      description: 'The customer has been removed.',
    });
  };

  const handleExport = () => {
    exportToCSV(filteredCustomers, 'customers', {
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      address: 'Address',
      type: 'Type',
      creditLimit: 'Credit Limit',
      outstanding: 'Outstanding',
    });
    toast({ title: 'Export Complete', description: 'Customer data exported successfully.' });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              Customers
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your customer relationships</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2"
          >
            <Button type="button" variant="outline" size="sm" className="hidden sm:flex" onClick={handleExport}>
                <Download className="w-4 h-4 sm:mr-2" />
                <span className="hidden lg:inline">Export</span>
              </Button>
            <Button type="button" onClick={() => handleOpenModal()} className="bg-primary hover:bg-primary/90 flex-1 sm:flex-none">
              <Plus className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Add Customer</span>
            </Button>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4"
        >
          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <p className="text-xs sm:text-sm text-muted-foreground">Total Customers</p>
            <p className="text-lg sm:text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <p className="text-xs sm:text-sm text-muted-foreground">Retail</p>
            <p className="text-lg sm:text-2xl font-bold text-info">{stats.retail}</p>
          </div>
          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <p className="text-xs sm:text-sm text-muted-foreground">Wholesale</p>
            <p className="text-lg sm:text-2xl font-bold text-success">{stats.wholesale}</p>
          </div>
          <div className="bg-gradient-to-br from-warning/10 to-warning/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-warning/20">
            <p className="text-xs sm:text-sm text-muted-foreground">Total Outstanding</p>
            <p className="text-lg sm:text-2xl font-bold text-warning">{formatCurrency(stats.totalOutstanding)}</p>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-2 sm:gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Types</SelectItem>
              <SelectItem value="retail">Retail</SelectItem>
              <SelectItem value="wholesale">Wholesale</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Customers Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
        >
          <AnimatePresence>
            {filteredCustomers.map((customer, index) => (
              <motion.div
                key={customer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-5 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-white font-bold text-sm sm:text-lg">
                      {customer.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm sm:text-base text-foreground">{customer.name}</h3>
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-medium",
                        customer.type === 'wholesale' 
                          ? "bg-success/10 text-success" 
                          : "bg-info/10 text-info"
                      )}>
                        {customer.type.charAt(0).toUpperCase() + customer.type.slice(1)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenModal(customer)}
                      className="h-8 w-8"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(customer.id)}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="truncate">{customer.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>{customer.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="truncate">{customer.address}</span>
                  </div>
                </div>

                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-border flex justify-between items-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Credit Limit</p>
                    <p className="font-medium text-sm sm:text-base">{formatCurrency(customer.creditLimit)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Outstanding</p>
                    <p className={cn(
                      "font-medium text-sm sm:text-base",
                      customer.outstanding > 0 ? "text-warning" : "text-success"
                    )}>
                      {formatCurrency(customer.outstanding)}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredCustomers.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No customers found.
          </div>
        )}

        {/* Add/Edit Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="w-[95vw] max-w-md sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="grid gap-3 sm:gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Customer Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter customer name"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 234 567 8900"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="123 Street, City, Country"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label>Customer Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v) => setFormData({ ...formData, type: v as 'retail' | 'wholesale' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="retail">Retail</SelectItem>
                      <SelectItem value="wholesale">Wholesale</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="creditLimit">Credit Limit</Label>
                  <Input
                    id="creditLimit"
                    type="number"
                    value={formData.creditLimit}
                    onChange={(e) => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
            
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button type="button" onClick={handleSave} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
                {editingCustomer ? 'Update' : 'Add'} Customer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
