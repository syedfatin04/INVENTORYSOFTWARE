import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Shield, Users, Edit, Trash2, Check, X, Lock, Unlock } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { generateId, initializeSampleData } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isActive: boolean;
  userCount: number;
}

const PERMISSION_GROUPS = [
  { group: 'Sales', permissions: ['sales.view', 'sales.create', 'sales.edit', 'sales.delete', 'sales.approve'] },
  { group: 'Purchase', permissions: ['purchase.view', 'purchase.create', 'purchase.edit', 'purchase.delete', 'purchase.approve'] },
  { group: 'Inventory', permissions: ['inventory.view', 'inventory.create', 'inventory.edit', 'inventory.delete', 'inventory.adjust'] },
  { group: 'Accounting', permissions: ['accounting.view', 'accounting.create', 'accounting.edit', 'accounting.delete', 'accounting.close'] },
  { group: 'Reports', permissions: ['reports.view', 'reports.export', 'reports.financial'] },
  { group: 'Settings', permissions: ['settings.view', 'settings.edit', 'settings.users', 'settings.roles'] },
  { group: 'Customers', permissions: ['customers.view', 'customers.create', 'customers.edit', 'customers.delete'] },
  { group: 'Suppliers', permissions: ['suppliers.view', 'suppliers.create', 'suppliers.edit', 'suppliers.delete'] },
];

const STORAGE_KEY = 'erp_roles';

function getRoles(): Role[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    const defaults: Role[] = [
      { id: 'admin', name: 'Administrator', description: 'Full access to all features', permissions: ['all'], isActive: true, userCount: 1 },
      { id: 'manager', name: 'Manager', description: 'Manage day-to-day operations', permissions: ['sales.view', 'sales.create', 'sales.edit', 'purchase.view', 'purchase.create', 'inventory.view', 'reports.view', 'reports.export'], isActive: true, userCount: 2 },
      { id: 'sales', name: 'Sales Executive', description: 'Handle sales and customers', permissions: ['sales.view', 'sales.create', 'customers.view', 'customers.create', 'customers.edit'], isActive: true, userCount: 5 },
      { id: 'accountant', name: 'Accountant', description: 'Manage finances and reports', permissions: ['accounting.view', 'accounting.create', 'accounting.edit', 'reports.view', 'reports.export', 'reports.financial'], isActive: true, userCount: 2 },
      { id: 'warehouse', name: 'Warehouse Staff', description: 'Manage inventory operations', permissions: ['inventory.view', 'inventory.create', 'inventory.edit', 'inventory.adjust'], isActive: true, userCount: 3 },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(data);
}

function saveRole(role: Role): void {
  const roles = getRoles();
  const index = roles.findIndex(r => r.id === role.id);
  if (index >= 0) roles[index] = role;
  else roles.push(role);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(roles));
}

function deleteRole(id: string): void {
  const roles = getRoles().filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(roles));
}

export default function RolesPermissions() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [form, setForm] = useState({ name: '', description: '', permissions: [] as string[] });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => setRoles(getRoles());

  const filteredRoles = useMemo(() => {
    return roles.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [roles, searchQuery]);

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setForm({ name: role.name, description: role.description, permissions: [...role.permissions] });
    setIsModalOpen(true);
  };

  const handleNew = () => {
    setEditingRole(null);
    setForm({ name: '', description: '', permissions: [] });
    setIsModalOpen(true);
  };

  const handleTogglePermission = (permission: string) => {
    if (form.permissions.includes(permission)) {
      setForm({ ...form, permissions: form.permissions.filter(p => p !== permission) });
    } else {
      setForm({ ...form, permissions: [...form.permissions, permission] });
    }
  };

  const handleToggleGroup = (group: { group: string; permissions: string[] }) => {
    const allSelected = group.permissions.every(p => form.permissions.includes(p));
    if (allSelected) {
      setForm({ ...form, permissions: form.permissions.filter(p => !group.permissions.includes(p)) });
    } else {
      const newPermissions = [...new Set([...form.permissions, ...group.permissions])];
      setForm({ ...form, permissions: newPermissions });
    }
  };

  const handleSave = () => {
    if (!form.name) {
      toast({ title: 'Error', description: 'Please enter role name.', variant: 'destructive' });
      return;
    }
    const role: Role = {
      id: editingRole?.id || generateId(),
      name: form.name,
      description: form.description,
      permissions: form.permissions,
      isActive: editingRole?.isActive ?? true,
      userCount: editingRole?.userCount ?? 0,
    };
    saveRole(role);
    loadData();
    setIsModalOpen(false);
    toast({ title: editingRole ? 'Role Updated' : 'Role Created' });
  };

  const handleDelete = (id: string) => {
    if (id === 'admin') {
      toast({ title: 'Error', description: 'Cannot delete Administrator role.', variant: 'destructive' });
      return;
    }
    deleteRole(id);
    loadData();
    toast({ title: 'Role Deleted' });
  };

  const handleToggleStatus = (role: Role) => {
    if (role.id === 'admin') return;
    saveRole({ ...role, isActive: !role.isActive });
    loadData();
    toast({ title: role.isActive ? 'Role Deactivated' : 'Role Activated' });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-500" />
              </div>
              Roles & Permissions
            </h1>
            <p className="text-muted-foreground mt-1">Manage user roles and access control</p>
          </motion.div>
          <Button onClick={handleNew}><Plus className="w-4 h-4 mr-2" />Create Role</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Roles</p>
            <p className="text-2xl font-bold text-foreground">{roles.length}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Active Roles</p>
            <p className="text-2xl font-bold text-success">{roles.filter(r => r.isActive).length}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">Total Users</p>
            <p className="text-2xl font-bold text-primary">{roles.reduce((sum, r) => sum + r.userCount, 0)}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Permission Groups</p>
            <p className="text-2xl font-bold text-info">{PERMISSION_GROUPS.length}</p>
          </div>
        </motion.div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search roles..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filteredRoles.map((role, index) => (
              <motion.div key={role.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className={cn("bg-card rounded-xl border p-5", role.isActive ? "border-border" : "border-muted bg-muted/30")}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", role.id === 'admin' ? "bg-destructive/10" : "bg-primary/10")}>
                      <Shield className={cn("w-6 h-6", role.id === 'admin' ? "text-destructive" : "text-primary")} />
                    </div>
                    <div>
                      <h3 className="font-semibold">{role.name}</h3>
                      <p className="text-xs text-muted-foreground">{role.userCount} users</p>
                    </div>
                  </div>
                  <span className={cn("px-2 py-1 rounded-full text-xs", role.isActive ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>{role.isActive ? 'Active' : 'Inactive'}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-4">{role.description}</p>
                <div className="flex flex-wrap gap-1 mb-4">
                  {role.permissions.includes('all') ? (
                    <span className="px-2 py-1 rounded text-xs bg-destructive/10 text-destructive">Full Access</span>
                  ) : (
                    role.permissions.slice(0, 4).map(p => (
                      <span key={p} className="px-2 py-1 rounded text-xs bg-muted">{p.split('.')[0]}</span>
                    ))
                  )}
                  {role.permissions.length > 4 && <span className="px-2 py-1 rounded text-xs bg-muted">+{role.permissions.length - 4} more</span>}
                </div>
                <div className="flex items-center gap-2 border-t border-border pt-4">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(role)} className="flex-1"><Edit className="w-4 h-4 mr-1" />Edit</Button>
                  {role.id !== 'admin' && (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => handleToggleStatus(role)}>{role.isActive ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(role.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingRole ? 'Edit Role' : 'Create Role'}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Role Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Sales Manager" /></div>
                <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description" /></div>
              </div>
              <div className="space-y-4">
                <Label>Permissions</Label>
                <div className="space-y-4">
                  {PERMISSION_GROUPS.map(group => {
                    const selectedCount = group.permissions.filter(p => form.permissions.includes(p)).length;
                    const allSelected = selectedCount === group.permissions.length;
                    return (
                      <div key={group.group} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => handleToggleGroup(group)} className={cn("w-5 h-5 rounded border flex items-center justify-center transition-colors", allSelected ? "bg-primary border-primary" : "border-muted-foreground")}>
                              {allSelected && <Check className="w-3 h-3 text-primary-foreground" />}
                            </button>
                            <span className="font-medium">{group.group}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">{selectedCount}/{group.permissions.length}</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {group.permissions.map(permission => {
                            const isSelected = form.permissions.includes(permission);
                            const label = permission.split('.')[1];
                            return (
                              <button key={permission} type="button" onClick={() => handleTogglePermission(permission)} className={cn("flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors", isSelected ? "bg-primary/10 text-primary" : "bg-muted hover:bg-muted/80")}>
                                <div className={cn("w-4 h-4 rounded border flex items-center justify-center", isSelected ? "bg-primary border-primary" : "border-muted-foreground")}>
                                  {isSelected && <Check className="w-2.5 h-2.5 text-primary-foreground" />}
                                </div>
                                <span className="capitalize">{label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <p className="text-sm font-medium mb-2">Selected Permissions: {form.permissions.length}</p>
                <div className="flex flex-wrap gap-1">
                  {form.permissions.map(p => <span key={p} className="px-2 py-1 rounded text-xs bg-primary/10 text-primary">{p}</span>)}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>{editingRole ? 'Update Role' : 'Create Role'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
