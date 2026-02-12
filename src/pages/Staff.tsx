import { useState, useMemo, useEffect } from 'react';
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
  Briefcase,
  Calendar,
  DollarSign,
  UserCheck,
  UserX,
  Building2,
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
  getEmployees,
  saveEmployee,
  formatCurrency,
  formatDate,
  generateId,
  Employee,
  initializeSampleData,
} from '@/lib/localStorage';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { exportToCSV } from '@/lib/export';

const sampleStaff: Employee[] = [
  {
    id: 'emp-001',
    employeeId: 'EMP-001',
    name: 'Ahmed Al Maktoum',
    email: 'ahmed.maktoum@saqr.ae',
    phone: '+971 50 123 4567',
    department: 'Sales',
    designation: 'Sales Manager',
    joiningDate: '2023-01-15',
    salary: 15000,
    salaryType: 'monthly',
    bankAccount: '1234567890123456',
    bankName: 'Emirates NBD',
    ifscCode: 'EBILAEAD',
    status: 'active',
  },
  {
    id: 'emp-002',
    employeeId: 'EMP-002',
    name: 'Fatima Hassan',
    email: 'fatima.hassan@saqr.ae',
    phone: '+971 55 234 5678',
    department: 'Finance',
    designation: 'Accountant',
    joiningDate: '2023-03-01',
    salary: 12000,
    salaryType: 'monthly',
    bankAccount: '2345678901234567',
    bankName: 'Dubai Islamic Bank',
    ifscCode: 'DUIBAEAD',
    status: 'active',
  },
  {
    id: 'emp-003',
    employeeId: 'EMP-003',
    name: 'Mohammed Ali',
    email: 'mohammed.ali@saqr.ae',
    phone: '+971 52 345 6789',
    department: 'Warehouse',
    designation: 'Warehouse Supervisor',
    joiningDate: '2022-08-20',
    salary: 8000,
    salaryType: 'monthly',
    bankAccount: '3456789012345678',
    bankName: 'Abu Dhabi Commercial Bank',
    ifscCode: 'ADCBAEAD',
    status: 'active',
  },
  {
    id: 'emp-004',
    employeeId: 'EMP-004',
    name: 'Sara Khan',
    email: 'sara.khan@saqr.ae',
    phone: '+971 56 456 7890',
    department: 'HR',
    designation: 'HR Executive',
    joiningDate: '2023-06-10',
    salary: 10000,
    salaryType: 'monthly',
    bankAccount: '4567890123456789',
    bankName: 'Mashreq Bank',
    ifscCode: 'BOMLAEAD',
    status: 'active',
  },
  {
    id: 'emp-005',
    employeeId: 'EMP-005',
    name: 'Khalid Rahman',
    email: 'khalid.rahman@saqr.ae',
    phone: '+971 54 567 8901',
    department: 'Operations',
    designation: 'Operations Executive',
    joiningDate: '2024-01-05',
    salary: 7500,
    salaryType: 'monthly',
    bankAccount: '5678901234567890',
    bankName: 'First Abu Dhabi Bank',
    ifscCode: 'NBADAEAD',
    status: 'active',
  },
  {
    id: 'emp-006',
    employeeId: 'EMP-006',
    name: 'Aisha Patel',
    email: 'aisha.patel@saqr.ae',
    phone: '+971 58 678 9012',
    department: 'Sales',
    designation: 'Sales Executive',
    joiningDate: '2023-09-15',
    salary: 6500,
    salaryType: 'monthly',
    bankAccount: '6789012345678901',
    bankName: 'Emirates NBD',
    ifscCode: 'EBILAEAD',
    status: 'active',
  },
  {
    id: 'emp-007',
    employeeId: 'EMP-007',
    name: 'Omar Hussain',
    email: 'omar.hussain@saqr.ae',
    phone: '+971 50 789 0123',
    department: 'IT',
    designation: 'IT Support',
    joiningDate: '2024-02-01',
    salary: 9000,
    salaryType: 'monthly',
    bankAccount: '7890123456789012',
    bankName: 'RAK Bank',
    ifscCode: 'NABORAKX',
    status: 'active',
  },
  {
    id: 'emp-008',
    employeeId: 'EMP-008',
    name: 'Layla Ahmed',
    email: 'layla.ahmed@saqr.ae',
    phone: '+971 55 890 1234',
    department: 'Warehouse',
    designation: 'Stock Keeper',
    joiningDate: '2023-04-20',
    salary: 5500,
    salaryType: 'monthly',
    bankAccount: '8901234567890123',
    bankName: 'Dubai Islamic Bank',
    ifscCode: 'DUIBAEAD',
    status: 'inactive',
  },
];

const departments = ['Sales', 'Finance', 'HR', 'Operations', 'Warehouse', 'IT', 'Marketing', 'Admin'];

export default function Staff() {
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const existing = getEmployees();
    if (existing.length === 0) {
      sampleStaff.forEach(emp => saveEmployee(emp));
      return sampleStaff;
    }
    return existing;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const [formData, setFormData] = useState({
    employeeId: '',
    name: '',
    email: '',
    phone: '',
    department: 'Sales',
    designation: '',
    joiningDate: new Date().toISOString().split('T')[0],
    salary: 5000,
    salaryType: 'monthly' as 'monthly' | 'hourly' | 'daily',
    bankAccount: '',
    bankName: '',
    ifscCode: '',
    status: 'active' as 'active' | 'inactive' | 'terminated',
  });

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      const matchesSearch = 
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.employeeId.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDepartment = departmentFilter === 'All' || e.department === departmentFilter;
      const matchesStatus = statusFilter === 'All' || e.status === statusFilter;
      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [employees, searchQuery, departmentFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = employees.length;
    const active = employees.filter(e => e.status === 'active').length;
    const inactive = employees.filter(e => e.status === 'inactive').length;
    const totalSalary = employees.filter(e => e.status === 'active').reduce((sum, e) => sum + e.salary, 0);
    return { total, active, inactive, totalSalary };
  }, [employees]);

  const handleOpenModal = (employee?: Employee) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData({
        employeeId: employee.employeeId,
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        designation: employee.designation,
        joiningDate: employee.joiningDate,
        salary: employee.salary,
        salaryType: employee.salaryType,
        bankAccount: employee.bankAccount || '',
        bankName: employee.bankName || '',
        ifscCode: employee.ifscCode || '',
        status: employee.status,
      });
    } else {
      setEditingEmployee(null);
      const nextId = `EMP-${String(employees.length + 1).padStart(3, '0')}`;
      setFormData({
        employeeId: nextId,
        name: '',
        email: '',
        phone: '',
        department: 'Sales',
        designation: '',
        joiningDate: new Date().toISOString().split('T')[0],
        salary: 5000,
        salaryType: 'monthly',
        bankAccount: '',
        bankName: '',
        ifscCode: '',
        status: 'active',
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const newEmployee: Employee = {
      id: editingEmployee?.id || generateId(),
      ...formData,
    };
    
    saveEmployee(newEmployee);
    setEmployees(getEmployees());
    setIsModalOpen(false);
    toast({
      title: editingEmployee ? 'Employee Updated' : 'Employee Added',
      description: `${formData.name} has been ${editingEmployee ? 'updated' : 'added'}.`,
    });
  };

  const handleDelete = (id: string) => {
    const updated = employees.filter(e => e.id !== id);
    localStorage.setItem('erp_employees', JSON.stringify(updated));
    setEmployees(updated);
    toast({
      title: 'Employee Deleted',
      description: 'The employee has been removed.',
    });
  };

  const handleExport = () => {
    exportToCSV(filteredEmployees, 'staff_list', {
      employeeId: 'Employee ID',
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      department: 'Department',
      designation: 'Designation',
      joiningDate: 'Joining Date',
      salary: 'Salary',
      salaryType: 'Salary Type',
      status: 'Status',
    });
    toast({ title: 'Export Complete', description: 'Staff data exported successfully.' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-success/10 text-success';
      case 'inactive': return 'bg-warning/10 text-warning';
      case 'terminated': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              Staff Management
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your employees and staff</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2"
          >
<Button variant="outline" size="sm" className="hidden sm:flex" onClick={handleExport}>
                <Download className="w-4 h-4 sm:mr-2" />
                <span className="hidden lg:inline">Export</span>
              </Button>
            <Button onClick={() => handleOpenModal()} className="bg-primary hover:bg-primary/90 flex-1 sm:flex-none">
              <Plus className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Add Employee</span>
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4"
        >
          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <p className="text-xs sm:text-sm text-muted-foreground">Total Staff</p>
            <p className="text-lg sm:text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-success/20">
            <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1">
              <UserCheck className="w-3 h-3" /> Active
            </p>
            <p className="text-lg sm:text-2xl font-bold text-success">{stats.active}</p>
          </div>
          <div className="bg-gradient-to-br from-warning/10 to-warning/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-warning/20">
            <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1">
              <UserX className="w-3 h-3" /> Inactive
            </p>
            <p className="text-lg sm:text-2xl font-bold text-warning">{stats.inactive}</p>
          </div>
          <div className="bg-gradient-to-br from-info/10 to-info/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-info/20">
            <p className="text-xs sm:text-sm text-muted-foreground">Monthly Payroll</p>
            <p className="text-lg sm:text-2xl font-bold text-info">{formatCurrency(stats.totalSalary)}</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-2 sm:gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search staff..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Departments</SelectItem>
              {departments.map(dept => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="terminated">Terminated</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
        >
          <AnimatePresence>
            {filteredEmployees.map((employee, index) => (
              <motion.div
                key={employee.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="bg-card rounded-lg sm:rounded-xl border border-border p-4 sm:p-5 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-white font-bold text-sm sm:text-lg">
                      {employee.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm sm:text-base text-foreground">{employee.name}</h3>
                      <p className="text-xs text-muted-foreground">{employee.employeeId}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenModal(employee)}
                      className="h-8 w-8"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(employee.id)}
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>{employee.designation}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>{employee.department}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="truncate">{employee.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>{employee.phone}</span>
                  </div>
                </div>

                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-border flex justify-between items-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Salary</p>
                    <p className="font-medium text-sm sm:text-base">{formatCurrency(employee.salary)}</p>
                  </div>
                  <div className="text-right">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-xs font-medium capitalize",
                      getStatusColor(employee.status)
                    )}>
                      {employee.status}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredEmployees.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No employees found.
          </div>
        )}

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="w-[95vw] max-w-md sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="grid gap-3 sm:gap-4 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employeeId">Employee ID</Label>
                  <Input
                    id="employeeId"
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    placeholder="EMP-001"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter full name"
                  />
                </div>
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
                    placeholder="+971 50 123 4567"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Select
                    value={formData.department}
                    onValueChange={(v) => setFormData({ ...formData, department: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="designation">Designation</Label>
                  <Input
                    id="designation"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="Job title"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label htmlFor="joiningDate">Joining Date</Label>
                  <Input
                    id="joiningDate"
                    type="date"
                    value={formData.joiningDate}
                    onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salary">Salary (AED)</Label>
                  <Input
                    id="salary"
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Salary Type</Label>
                  <Select
                    value={formData.salaryType}
                    onValueChange={(v) => setFormData({ ...formData, salaryType: v as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    placeholder="Emirates NBD"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankAccount">Account Number</Label>
                  <Input
                    id="bankAccount"
                    value={formData.bankAccount}
                    onChange={(e) => setFormData({ ...formData, bankAccount: e.target.value })}
                    placeholder="1234567890"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(v) => setFormData({ ...formData, status: v as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="terminated">Terminated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
                {editingEmployee ? 'Update' : 'Add'} Employee
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
