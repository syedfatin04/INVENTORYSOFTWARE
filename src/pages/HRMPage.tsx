import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Users, Calendar, Clock, DollarSign, FileText, Check, X, Edit } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getEmployees, saveEmployee, getAttendance, saveAttendance, getShifts, saveShift, getLeaves, saveLeave, getPayrolls, savePayroll, getExpenseClaims, saveExpenseClaim, generateId, formatCurrency, formatDate, initializeSampleData, Employee, Attendance, Shift, Leave, Payroll, ExpenseClaim } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function HRMPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [expenseClaims, setExpenseClaims] = useState<ExpenseClaim[]>([]);
  const [activeTab, setActiveTab] = useState('employees');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isPayrollModalOpen, setIsPayrollModalOpen] = useState(false);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [employeeForm, setEmployeeForm] = useState({ name: '', email: '', phone: '', department: '', designation: '', salary: 0, salaryType: 'monthly' as Employee['salaryType'] });
  const [attendanceForm, setAttendanceForm] = useState({ employeeId: '', date: new Date().toISOString().split('T')[0], checkIn: '', checkOut: '', status: 'present' as Attendance['status'] });
  const [leaveForm, setLeaveForm] = useState({ employeeId: '', leaveType: 'casual' as Leave['leaveType'], startDate: '', endDate: '', reason: '' });
  const [payrollForm, setPayrollForm] = useState({ employeeId: '', month: new Date().toISOString().slice(0, 7), overtime: 0, allowances: 0, deductions: 0 });
  const [claimForm, setClaimForm] = useState({ employeeId: '', category: '', amount: 0, description: '' });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => {
    setEmployees(getEmployees());
    setAttendance(getAttendance());
    setShifts(getShifts());
    setLeaves(getLeaves());
    setPayrolls(getPayrolls());
    setExpenseClaims(getExpenseClaims());
  };

  const stats = useMemo(() => ({
    totalEmployees: employees.filter(e => e.status === 'active').length,
    presentToday: attendance.filter(a => a.date === new Date().toISOString().split('T')[0] && a.status === 'present').length,
    pendingLeaves: leaves.filter(l => l.status === 'pending').length,
    pendingClaims: expenseClaims.filter(c => c.status === 'pending').length,
    totalPayroll: payrolls.filter(p => p.status === 'processed').reduce((sum, p) => sum + p.netSalary, 0),
  }), [employees, attendance, leaves, expenseClaims, payrolls]);

  const handleSaveEmployee = () => {
    if (!employeeForm.name || !employeeForm.email) {
      toast({ title: 'Error', description: 'Please fill required fields.', variant: 'destructive' });
      return;
    }
    const employee: Employee = {
      id: generateId(),
      employeeId: `EMP-${String(employees.length + 1).padStart(4, '0')}`,
      name: employeeForm.name,
      email: employeeForm.email,
      phone: employeeForm.phone,
      department: employeeForm.department,
      designation: employeeForm.designation,
      joiningDate: new Date().toISOString(),
      salary: employeeForm.salary,
      salaryType: employeeForm.salaryType,
      status: 'active',
    };
    saveEmployee(employee);
    loadData();
    setIsEmployeeModalOpen(false);
    setEmployeeForm({ name: '', email: '', phone: '', department: '', designation: '', salary: 0, salaryType: 'monthly' });
    toast({ title: 'Employee Added', description: `${employee.name} has been added.` });
  };

  const handleSaveAttendance = () => {
    const emp = employees.find(e => e.id === attendanceForm.employeeId);
    let hoursWorked = 0;
    if (attendanceForm.checkIn && attendanceForm.checkOut) {
      const [inH, inM] = attendanceForm.checkIn.split(':').map(Number);
      const [outH, outM] = attendanceForm.checkOut.split(':').map(Number);
      hoursWorked = (outH * 60 + outM - inH * 60 - inM) / 60;
    }
    const record: Attendance = {
      id: generateId(),
      employeeId: attendanceForm.employeeId,
      employeeName: emp?.name || '',
      date: attendanceForm.date,
      checkIn: attendanceForm.checkIn,
      checkOut: attendanceForm.checkOut,
      status: attendanceForm.status,
      hoursWorked: hoursWorked > 0 ? hoursWorked : undefined,
      overtime: hoursWorked > 8 ? hoursWorked - 8 : 0,
    };
    saveAttendance(record);
    loadData();
    setIsAttendanceModalOpen(false);
    toast({ title: 'Attendance Recorded' });
  };

  const handleSaveLeave = () => {
    const emp = employees.find(e => e.id === leaveForm.employeeId);
    const days = Math.ceil((new Date(leaveForm.endDate).getTime() - new Date(leaveForm.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const leave: Leave = {
      id: generateId(),
      employeeId: leaveForm.employeeId,
      employeeName: emp?.name || '',
      leaveType: leaveForm.leaveType,
      startDate: leaveForm.startDate,
      endDate: leaveForm.endDate,
      days,
      reason: leaveForm.reason,
      status: 'pending',
    };
    saveLeave(leave);
    loadData();
    setIsLeaveModalOpen(false);
    toast({ title: 'Leave Request Submitted' });
  };

  const handleApproveLeave = (id: string, approved: boolean) => {
    const leave = leaves.find(l => l.id === id);
    if (!leave) return;
    saveLeave({ ...leave, status: approved ? 'approved' : 'rejected', approvedDate: new Date().toISOString() });
    loadData();
    toast({ title: approved ? 'Leave Approved' : 'Leave Rejected' });
  };

  const handleSavePayroll = () => {
    const emp = employees.find(e => e.id === payrollForm.employeeId);
    if (!emp) return;
    const overtimeAmount = payrollForm.overtime * (emp.salary / 176) * 1.5;
    const payroll: Payroll = {
      id: generateId(),
      employeeId: payrollForm.employeeId,
      employeeName: emp.name,
      month: payrollForm.month.split('-')[1],
      year: parseInt(payrollForm.month.split('-')[0]),
      basicSalary: emp.salary,
      overtime: payrollForm.overtime,
      overtimeAmount,
      allowances: payrollForm.allowances,
      deductions: payrollForm.deductions,
      netSalary: emp.salary + overtimeAmount + payrollForm.allowances - payrollForm.deductions,
      status: 'draft',
    };
    savePayroll(payroll);
    loadData();
    setIsPayrollModalOpen(false);
    toast({ title: 'Payroll Created' });
  };

  const handleProcessPayroll = (id: string) => {
    const payroll = payrolls.find(p => p.id === id);
    if (!payroll) return;
    savePayroll({ ...payroll, status: 'processed' });
    loadData();
    toast({ title: 'Payroll Processed' });
  };

  const handleSaveClaim = () => {
    const emp = employees.find(e => e.id === claimForm.employeeId);
    const claim: ExpenseClaim = {
      id: generateId(),
      claimNumber: `CLM-${String(expenseClaims.length + 1).padStart(4, '0')}`,
      employeeId: claimForm.employeeId,
      employeeName: emp?.name || '',
      date: new Date().toISOString(),
      category: claimForm.category,
      amount: claimForm.amount,
      description: claimForm.description,
      status: 'pending',
    };
    saveExpenseClaim(claim);
    loadData();
    setIsClaimModalOpen(false);
    toast({ title: 'Expense Claim Submitted' });
  };

  const handleApproveClaim = (id: string, approved: boolean) => {
    const claim = expenseClaims.find(c => c.id === id);
    if (!claim) return;
    saveExpenseClaim({ ...claim, status: approved ? 'approved' : 'rejected', approvedDate: new Date().toISOString() });
    loadData();
    toast({ title: approved ? 'Claim Approved' : 'Claim Rejected' });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-500" />
              </div>
              Human Resources
            </h1>
            <p className="text-muted-foreground mt-1">Manage employees, attendance, leaves, and payroll</p>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Active Employees</p>
            <p className="text-2xl font-bold text-foreground">{stats.totalEmployees}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Present Today</p>
            <p className="text-2xl font-bold text-success">{stats.presentToday}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Pending Leaves</p>
            <p className="text-2xl font-bold text-warning">{stats.pendingLeaves}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Pending Claims</p>
            <p className="text-2xl font-bold text-info">{stats.pendingClaims}</p>
          </div>
          <div className="bg-purple-500/10 rounded-xl p-4 border border-purple-500/20">
            <p className="text-sm text-muted-foreground">Processed Payroll</p>
            <p className="text-2xl font-bold text-purple-500">{formatCurrency(stats.totalPayroll)}</p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <TabsList>
              <TabsTrigger value="employees">Employees</TabsTrigger>
              <TabsTrigger value="attendance">Attendance</TabsTrigger>
              <TabsTrigger value="leaves">Leaves</TabsTrigger>
              <TabsTrigger value="payroll">Payroll</TabsTrigger>
              <TabsTrigger value="claims">Expense Claims</TabsTrigger>
            </TabsList>
            <div className="flex gap-2">
              {activeTab === 'employees' && <Button onClick={() => setIsEmployeeModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Add Employee</Button>}
              {activeTab === 'attendance' && <Button onClick={() => setIsAttendanceModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Mark Attendance</Button>}
              {activeTab === 'leaves' && <Button onClick={() => setIsLeaveModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Apply Leave</Button>}
              {activeTab === 'payroll' && <Button onClick={() => setIsPayrollModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Create Payroll</Button>}
              {activeTab === 'claims' && <Button onClick={() => setIsClaimModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Submit Claim</Button>}
            </div>
          </div>

          <TabsContent value="employees" className="mt-4">
            <motion.div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Employee ID</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Name</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Department</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Designation</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Salary</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {employees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-muted/30">
                        <td className="p-4 font-mono text-sm">{emp.employeeId}</td>
                        <td className="p-4"><div><p className="font-medium">{emp.name}</p><p className="text-xs text-muted-foreground">{emp.email}</p></div></td>
                        <td className="p-4">{emp.department}</td>
                        <td className="p-4">{emp.designation}</td>
                        <td className="p-4 text-right font-medium">{formatCurrency(emp.salary)}</td>
                        <td className="p-4 text-center"><span className={cn("px-2 py-1 rounded-full text-xs", emp.status === 'active' ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>{emp.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {employees.length === 0 && <div className="p-8 text-center text-muted-foreground">No employees found.</div>}
            </motion.div>
          </TabsContent>

          <TabsContent value="attendance" className="mt-4">
            <motion.div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Employee</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Check In</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Check Out</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Hours</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Overtime</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {attendance.map((att) => (
                      <tr key={att.id} className="hover:bg-muted/30">
                        <td className="p-4">{formatDate(att.date)}</td>
                        <td className="p-4 font-medium">{att.employeeName}</td>
                        <td className="p-4 text-center">{att.checkIn || '-'}</td>
                        <td className="p-4 text-center">{att.checkOut || '-'}</td>
                        <td className="p-4 text-center">{att.hoursWorked?.toFixed(1) || '-'}</td>
                        <td className="p-4 text-center">{att.overtime ? <span className="text-warning">{att.overtime.toFixed(1)}h</span> : '-'}</td>
                        <td className="p-4 text-center"><span className={cn("px-2 py-1 rounded-full text-xs capitalize", att.status === 'present' ? "bg-success/10 text-success" : att.status === 'absent' ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning")}>{att.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {attendance.length === 0 && <div className="p-8 text-center text-muted-foreground">No attendance records found.</div>}
            </motion.div>
          </TabsContent>

          <TabsContent value="leaves" className="mt-4">
            <motion.div className="space-y-4">
              {leaves.map((leave) => (
                <div key={leave.id} className="bg-card rounded-xl border border-border p-4 flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center"><Calendar className="w-5 h-5 text-warning" /></div>
                    <div>
                      <p className="font-semibold">{leave.employeeName}</p>
                      <p className="text-sm text-muted-foreground">{leave.leaveType} leave - {leave.days} days ({formatDate(leave.startDate)} to {formatDate(leave.endDate)})</p>
                      <p className="text-xs text-muted-foreground mt-1">{leave.reason}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("px-2 py-1 rounded-full text-xs capitalize", leave.status === 'approved' ? "bg-success/10 text-success" : leave.status === 'rejected' ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning")}>{leave.status}</span>
                    {leave.status === 'pending' && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => handleApproveLeave(leave.id, true)} className="text-success"><Check className="w-4 h-4" /></Button>
                        <Button size="sm" variant="outline" onClick={() => handleApproveLeave(leave.id, false)} className="text-destructive"><X className="w-4 h-4" /></Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {leaves.length === 0 && <div className="text-center py-8 text-muted-foreground">No leave requests.</div>}
            </motion.div>
          </TabsContent>

          <TabsContent value="payroll" className="mt-4">
            <motion.div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Employee</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Month</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Basic</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Overtime</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Allowances</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Deductions</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Net Salary</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Status</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {payrolls.map((p) => (
                      <tr key={p.id} className="hover:bg-muted/30">
                        <td className="p-4 font-medium">{p.employeeName}</td>
                        <td className="p-4 text-center">{p.month}/{p.year}</td>
                        <td className="p-4 text-right">{formatCurrency(p.basicSalary)}</td>
                        <td className="p-4 text-right text-warning">{formatCurrency(p.overtimeAmount)}</td>
                        <td className="p-4 text-right text-success">{formatCurrency(p.allowances)}</td>
                        <td className="p-4 text-right text-destructive">{formatCurrency(p.deductions)}</td>
                        <td className="p-4 text-right font-bold">{formatCurrency(p.netSalary)}</td>
                        <td className="p-4 text-center"><span className={cn("px-2 py-1 rounded-full text-xs", p.status === 'paid' ? "bg-success/10 text-success" : p.status === 'processed' ? "bg-info/10 text-info" : "bg-warning/10 text-warning")}>{p.status}</span></td>
                        <td className="p-4 text-center">{p.status === 'draft' && <Button size="sm" variant="outline" onClick={() => handleProcessPayroll(p.id)}>Process</Button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {payrolls.length === 0 && <div className="p-8 text-center text-muted-foreground">No payroll records.</div>}
            </motion.div>
          </TabsContent>

          <TabsContent value="claims" className="mt-4">
            <motion.div className="space-y-4">
              {expenseClaims.map((claim) => (
                <div key={claim.id} className="bg-card rounded-xl border border-border p-4 flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center"><FileText className="w-5 h-5 text-info" /></div>
                    <div>
                      <p className="font-semibold">{claim.claimNumber}</p>
                      <p className="text-sm text-muted-foreground">{claim.employeeName} - {claim.category}</p>
                      <p className="text-xs text-muted-foreground mt-1">{claim.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-lg">{formatCurrency(claim.amount)}</span>
                    <span className={cn("px-2 py-1 rounded-full text-xs capitalize", claim.status === 'approved' || claim.status === 'paid' ? "bg-success/10 text-success" : claim.status === 'rejected' ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning")}>{claim.status}</span>
                    {claim.status === 'pending' && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => handleApproveClaim(claim.id, true)} className="text-success"><Check className="w-4 h-4" /></Button>
                        <Button size="sm" variant="outline" onClick={() => handleApproveClaim(claim.id, false)} className="text-destructive"><X className="w-4 h-4" /></Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {expenseClaims.length === 0 && <div className="text-center py-8 text-muted-foreground">No expense claims.</div>}
            </motion.div>
          </TabsContent>
        </Tabs>

        <Dialog open={isEmployeeModalOpen} onOpenChange={setIsEmployeeModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Employee</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Name</Label><Input value={employeeForm.name} onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })} /></div>
                <div className="space-y-2"><Label>Email</Label><Input type="email" value={employeeForm.email} onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Phone</Label><Input value={employeeForm.phone} onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })} /></div>
                <div className="space-y-2"><Label>Department</Label><Input value={employeeForm.department} onChange={(e) => setEmployeeForm({ ...employeeForm, department: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Designation</Label><Input value={employeeForm.designation} onChange={(e) => setEmployeeForm({ ...employeeForm, designation: e.target.value })} /></div>
                <div className="space-y-2"><Label>Salary</Label><Input type="number" value={employeeForm.salary} onChange={(e) => setEmployeeForm({ ...employeeForm, salary: Number(e.target.value) })} /></div>
              </div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setIsEmployeeModalOpen(false)}>Cancel</Button><Button onClick={handleSaveEmployee}>Add Employee</Button></DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isAttendanceModalOpen} onOpenChange={setIsAttendanceModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Mark Attendance</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Employee</Label>
                <Select value={attendanceForm.employeeId} onValueChange={(v) => setAttendanceForm({ ...attendanceForm, employeeId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>Date</Label><Input type="date" value={attendanceForm.date} onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })} /></div>
                <div className="space-y-2"><Label>Check In</Label><Input type="time" value={attendanceForm.checkIn} onChange={(e) => setAttendanceForm({ ...attendanceForm, checkIn: e.target.value })} /></div>
                <div className="space-y-2"><Label>Check Out</Label><Input type="time" value={attendanceForm.checkOut} onChange={(e) => setAttendanceForm({ ...attendanceForm, checkOut: e.target.value })} /></div>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={attendanceForm.status} onValueChange={(v: Attendance['status']) => setAttendanceForm({ ...attendanceForm, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="half_day">Half Day</SelectItem>
                    <SelectItem value="leave">Leave</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setIsAttendanceModalOpen(false)}>Cancel</Button><Button onClick={handleSaveAttendance}>Save</Button></DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isLeaveModalOpen} onOpenChange={setIsLeaveModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Apply Leave</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Employee</Label>
                <Select value={leaveForm.employeeId} onValueChange={(v) => setLeaveForm({ ...leaveForm, employeeId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Leave Type</Label>
                <Select value={leaveForm.leaveType} onValueChange={(v: Leave['leaveType']) => setLeaveForm({ ...leaveForm, leaveType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="sick">Sick</SelectItem>
                    <SelectItem value="annual">Annual</SelectItem>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Start Date</Label><Input type="date" value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} /></div>
                <div className="space-y-2"><Label>End Date</Label><Input type="date" value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Reason</Label><Textarea value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} /></div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setIsLeaveModalOpen(false)}>Cancel</Button><Button onClick={handleSaveLeave}>Submit</Button></DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isPayrollModalOpen} onOpenChange={setIsPayrollModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Payroll</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Employee</Label>
                  <Select value={payrollForm.employeeId} onValueChange={(v) => setPayrollForm({ ...payrollForm, employeeId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>{employees.map(e => <SelectItem key={e.id} value={e.id}>{e.name} - {formatCurrency(e.salary)}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Month</Label><Input type="month" value={payrollForm.month} onChange={(e) => setPayrollForm({ ...payrollForm, month: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>Overtime Hours</Label><Input type="number" value={payrollForm.overtime} onChange={(e) => setPayrollForm({ ...payrollForm, overtime: Number(e.target.value) })} /></div>
                <div className="space-y-2"><Label>Allowances</Label><Input type="number" value={payrollForm.allowances} onChange={(e) => setPayrollForm({ ...payrollForm, allowances: Number(e.target.value) })} /></div>
                <div className="space-y-2"><Label>Deductions</Label><Input type="number" value={payrollForm.deductions} onChange={(e) => setPayrollForm({ ...payrollForm, deductions: Number(e.target.value) })} /></div>
              </div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setIsPayrollModalOpen(false)}>Cancel</Button><Button onClick={handleSavePayroll}>Create</Button></DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isClaimModalOpen} onOpenChange={setIsClaimModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Submit Expense Claim</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Employee</Label>
                  <Select value={claimForm.employeeId} onValueChange={(v) => setClaimForm({ ...claimForm, employeeId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>{employees.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Category</Label><Input value={claimForm.category} onChange={(e) => setClaimForm({ ...claimForm, category: e.target.value })} placeholder="Travel, Food, etc." /></div>
              </div>
              <div className="space-y-2"><Label>Amount</Label><Input type="number" value={claimForm.amount} onChange={(e) => setClaimForm({ ...claimForm, amount: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Description</Label><Textarea value={claimForm.description} onChange={(e) => setClaimForm({ ...claimForm, description: e.target.value })} /></div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setIsClaimModalOpen(false)}>Cancel</Button><Button onClick={handleSaveClaim}>Submit Claim</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
