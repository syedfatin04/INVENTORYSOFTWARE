import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Download,
  Calendar,
  Clock,
  UserCheck,
  UserX,
  Users,
  ChevronLeft,
  ChevronRight,
  Edit,
  Check,
  X,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  getAttendance,
  saveAttendance,
  getEmployees,
  generateId,
  Attendance,
  Employee,
} from '@/lib/localStorage';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { exportToCSV } from '@/lib/export';

const sampleStaff: Employee[] = [
  { id: 'emp-001', employeeId: 'EMP-001', name: 'Ahmed Al Maktoum', email: 'ahmed@saqr.ae', phone: '+971 50 123 4567', department: 'Sales', designation: 'Sales Manager', joiningDate: '2023-01-15', salary: 15000, salaryType: 'monthly', status: 'active' },
  { id: 'emp-002', employeeId: 'EMP-002', name: 'Fatima Hassan', email: 'fatima@saqr.ae', phone: '+971 55 234 5678', department: 'Finance', designation: 'Accountant', joiningDate: '2023-03-01', salary: 12000, salaryType: 'monthly', status: 'active' },
  { id: 'emp-003', employeeId: 'EMP-003', name: 'Mohammed Ali', email: 'mohammed@saqr.ae', phone: '+971 52 345 6789', department: 'Warehouse', designation: 'Warehouse Supervisor', joiningDate: '2022-08-20', salary: 8000, salaryType: 'monthly', status: 'active' },
  { id: 'emp-004', employeeId: 'EMP-004', name: 'Sara Khan', email: 'sara@saqr.ae', phone: '+971 56 456 7890', department: 'HR', designation: 'HR Executive', joiningDate: '2023-06-10', salary: 10000, salaryType: 'monthly', status: 'active' },
  { id: 'emp-005', employeeId: 'EMP-005', name: 'Khalid Rahman', email: 'khalid@saqr.ae', phone: '+971 54 567 8901', department: 'Operations', designation: 'Operations Executive', joiningDate: '2024-01-05', salary: 7500, salaryType: 'monthly', status: 'active' },
  { id: 'emp-006', employeeId: 'EMP-006', name: 'Aisha Patel', email: 'aisha@saqr.ae', phone: '+971 58 678 9012', department: 'Sales', designation: 'Sales Executive', joiningDate: '2023-09-15', salary: 6500, salaryType: 'monthly', status: 'active' },
  { id: 'emp-007', employeeId: 'EMP-007', name: 'Omar Hussain', email: 'omar@saqr.ae', phone: '+971 50 789 0123', department: 'IT', designation: 'IT Support', joiningDate: '2024-02-01', salary: 9000, salaryType: 'monthly', status: 'active' },
];

function generateSampleAttendance(): Attendance[] {
  const attendance: Attendance[] = [];
  const today = new Date();
  
  for (let dayOffset = 0; dayOffset < 15; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() - dayOffset);
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();
    
    if (dayOfWeek === 5 || dayOfWeek === 6) continue;
    
    sampleStaff.forEach(emp => {
      const rand = Math.random();
      let status: 'present' | 'absent' | 'half_day' | 'leave' | 'holiday' = 'present';
      let checkIn = '09:00';
      let checkOut = '18:00';
      let hoursWorked = 8;
      let overtime = 0;
      
      if (rand < 0.7) {
        const checkInMinutes = Math.floor(Math.random() * 30);
        const checkOutMinutes = Math.floor(Math.random() * 60) + 30;
        checkIn = `09:${String(checkInMinutes).padStart(2, '0')}`;
        checkOut = `18:${String(checkOutMinutes).padStart(2, '0')}`;
        hoursWorked = 8 + (checkOutMinutes / 60) - (checkInMinutes / 60);
        overtime = hoursWorked > 8 ? hoursWorked - 8 : 0;
        status = 'present';
      } else if (rand < 0.8) {
        status = 'half_day';
        checkIn = '09:00';
        checkOut = '13:00';
        hoursWorked = 4;
      } else if (rand < 0.9) {
        status = 'leave';
        checkIn = '';
        checkOut = '';
        hoursWorked = 0;
      } else {
        status = 'absent';
        checkIn = '';
        checkOut = '';
        hoursWorked = 0;
      }
      
      attendance.push({
        id: generateId(),
        employeeId: emp.id,
        employeeName: emp.name,
        date: dateStr,
        checkIn: checkIn || undefined,
        checkOut: checkOut || undefined,
        status,
        hoursWorked,
        overtime: overtime > 0 ? overtime : undefined,
      });
    });
  }
  
  return attendance;
}

export default function AttendancePage() {
  const [employees] = useState<Employee[]>(() => {
    const existing = getEmployees();
    return existing.length > 0 ? existing.filter(e => e.status === 'active') : sampleStaff;
  });
  
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>(() => {
    const existing = getAttendance();
    if (existing.length === 0) {
      const sample = generateSampleAttendance();
      sample.forEach(a => saveAttendance(a));
      return sample;
    }
    return existing;
  });
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Attendance | null>(null);
  
  const [formData, setFormData] = useState({
    employeeId: '',
    checkIn: '09:00',
    checkOut: '18:00',
    status: 'present' as 'present' | 'absent' | 'half_day' | 'leave' | 'holiday',
    notes: '',
  });

  const todayAttendance = useMemo(() => {
    return attendanceRecords.filter(a => a.date === selectedDate);
  }, [attendanceRecords, selectedDate]);

  const filteredAttendance = useMemo(() => {
    return todayAttendance.filter(a => {
      const matchesSearch = a.employeeName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [todayAttendance, searchQuery, statusFilter]);

  const stats = useMemo(() => {
    const present = todayAttendance.filter(a => a.status === 'present').length;
    const absent = todayAttendance.filter(a => a.status === 'absent').length;
    const halfDay = todayAttendance.filter(a => a.status === 'half_day').length;
    const onLeave = todayAttendance.filter(a => a.status === 'leave').length;
    const totalHours = todayAttendance.reduce((sum, a) => sum + (a.hoursWorked || 0), 0);
    return { present, absent, halfDay, onLeave, totalHours };
  }, [todayAttendance]);

  const navigateDate = (direction: 'prev' | 'next') => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const handleOpenModal = (record?: Attendance) => {
    if (record) {
      setEditingRecord(record);
      setFormData({
        employeeId: record.employeeId,
        checkIn: record.checkIn || '09:00',
        checkOut: record.checkOut || '18:00',
        status: record.status,
        notes: record.notes || '',
      });
    } else {
      setEditingRecord(null);
      setFormData({
        employeeId: employees[0]?.id || '',
        checkIn: '09:00',
        checkOut: '18:00',
        status: 'present',
        notes: '',
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    const employee = employees.find(e => e.id === formData.employeeId);
    if (!employee) return;
    
    let hoursWorked = 0;
    if (formData.status === 'present' && formData.checkIn && formData.checkOut) {
      const [inH, inM] = formData.checkIn.split(':').map(Number);
      const [outH, outM] = formData.checkOut.split(':').map(Number);
      hoursWorked = (outH + outM/60) - (inH + inM/60);
    } else if (formData.status === 'half_day') {
      hoursWorked = 4;
    }
    
    const newRecord: Attendance = {
      id: editingRecord?.id || generateId(),
      employeeId: formData.employeeId,
      employeeName: employee.name,
      date: selectedDate,
      checkIn: formData.status === 'present' || formData.status === 'half_day' ? formData.checkIn : undefined,
      checkOut: formData.status === 'present' || formData.status === 'half_day' ? formData.checkOut : undefined,
      status: formData.status,
      hoursWorked,
      overtime: hoursWorked > 8 ? hoursWorked - 8 : undefined,
      notes: formData.notes || undefined,
    };
    
    saveAttendance(newRecord);
    setAttendanceRecords(getAttendance());
    setIsModalOpen(false);
    toast({
      title: editingRecord ? 'Attendance Updated' : 'Attendance Marked',
      description: `${employee.name}'s attendance has been ${editingRecord ? 'updated' : 'recorded'}.`,
    });
  };

  const quickMark = (employeeId: string, status: 'present' | 'absent') => {
    const employee = employees.find(e => e.id === employeeId);
    if (!employee) return;
    
    const existing = todayAttendance.find(a => a.employeeId === employeeId);
    
    const record: Attendance = {
      id: existing?.id || generateId(),
      employeeId,
      employeeName: employee.name,
      date: selectedDate,
      checkIn: status === 'present' ? '09:00' : undefined,
      checkOut: status === 'present' ? '18:00' : undefined,
      status,
      hoursWorked: status === 'present' ? 8 : 0,
    };
    
    saveAttendance(record);
    setAttendanceRecords(getAttendance());
    toast({
      title: 'Attendance Marked',
      description: `${employee.name} marked as ${status}.`,
    });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      present: 'bg-success/10 text-success',
      absent: 'bg-destructive/10 text-destructive',
      half_day: 'bg-warning/10 text-warning',
      leave: 'bg-info/10 text-info',
      holiday: 'bg-muted text-muted-foreground',
    };
    return styles[status] || 'bg-muted text-muted-foreground';
  };

  const formatTime = (time?: string) => {
    if (!time) return '-';
    return time;
  };

  const handleExport = () => {
    const exportData = filteredAttendance.map(a => ({
      date: selectedDate,
      employeeName: a.employeeName,
      checkIn: a.checkIn || '-',
      checkOut: a.checkOut || '-',
      hoursWorked: a.hoursWorked?.toFixed(1) || '0',
      status: a.status,
    }));
    exportToCSV(exportData, `attendance_${selectedDate}`, {
      date: 'Date',
      employeeName: 'Employee',
      checkIn: 'Check In',
      checkOut: 'Check Out',
      hoursWorked: 'Hours Worked',
      status: 'Status',
    });
    toast({ title: 'Export Complete', description: 'Attendance data exported successfully.' });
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
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              Attendance
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Track daily attendance records</p>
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
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-4 bg-card rounded-xl p-4 border border-border"
        >
          <Button variant="ghost" size="icon" onClick={() => navigateDate('prev')}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-auto"
            />
          </div>
          <Button variant="ghost" size="icon" onClick={() => navigateDate('next')}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-4"
        >
          <div className="bg-card rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border">
            <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1">
              <Users className="w-3 h-3" /> Total Staff
            </p>
            <p className="text-lg sm:text-2xl font-bold">{employees.length}</p>
          </div>
          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-success/20">
            <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1">
              <UserCheck className="w-3 h-3" /> Present
            </p>
            <p className="text-lg sm:text-2xl font-bold text-success">{stats.present}</p>
          </div>
          <div className="bg-gradient-to-br from-destructive/10 to-destructive/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-destructive/20">
            <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1">
              <UserX className="w-3 h-3" /> Absent
            </p>
            <p className="text-lg sm:text-2xl font-bold text-destructive">{stats.absent}</p>
          </div>
          <div className="bg-gradient-to-br from-warning/10 to-warning/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-warning/20">
            <p className="text-xs sm:text-sm text-muted-foreground">Half Day / Leave</p>
            <p className="text-lg sm:text-2xl font-bold text-warning">{stats.halfDay + stats.onLeave}</p>
          </div>
          <div className="bg-gradient-to-br from-info/10 to-info/5 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-info/20 col-span-2 lg:col-span-1">
            <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" /> Total Hours
            </p>
            <p className="text-lg sm:text-2xl font-bold text-info">{stats.totalHours.toFixed(1)}h</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-2 sm:gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search employees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="present">Present</SelectItem>
              <SelectItem value="absent">Absent</SelectItem>
              <SelectItem value="half_day">Half Day</SelectItem>
              <SelectItem value="leave">Leave</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card rounded-xl border border-border overflow-hidden"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead className="hidden sm:table-cell">Check In</TableHead>
                <TableHead className="hidden sm:table-cell">Check Out</TableHead>
                <TableHead className="hidden md:table-cell">Hours</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee) => {
                const record = filteredAttendance.find(a => a.employeeId === employee.id);
                const hasRecord = !!record;
                
                if (statusFilter !== 'All' && (!record || record.status !== statusFilter)) {
                  return null;
                }
                
                if (searchQuery && !employee.name.toLowerCase().includes(searchQuery.toLowerCase())) {
                  return null;
                }
                
                return (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-info flex items-center justify-center text-white font-bold text-sm">
                          {employee.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{employee.name}</p>
                          <p className="text-xs text-muted-foreground">{employee.department}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {formatTime(record?.checkIn)}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {formatTime(record?.checkOut)}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {record?.hoursWorked ? `${record.hoursWorked.toFixed(1)}h` : '-'}
                    </TableCell>
                    <TableCell>
                      {hasRecord ? (
                        <span className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium capitalize",
                          getStatusBadge(record.status)
                        )}>
                          {record.status.replace('_', ' ')}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not marked</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {!hasRecord && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-success hover:text-success hover:bg-success/10"
                              onClick={() => quickMark(employee.id, 'present')}
                              title="Mark Present"
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => quickMark(employee.id, 'absent')}
                              title="Mark Absent"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleOpenModal(record || {
                            id: '',
                            employeeId: employee.id,
                            employeeName: employee.name,
                            date: selectedDate,
                            status: 'present',
                          } as Attendance)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="w-[95vw] max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingRecord?.id ? 'Edit Attendance' : 'Mark Attendance'}
              </DialogTitle>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>Employee</Label>
                <Select
                  value={formData.employeeId}
                  onValueChange={(v) => setFormData({ ...formData, employeeId: v })}
                  disabled={!!editingRecord?.id}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map(emp => (
                      <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="half_day">Half Day</SelectItem>
                    <SelectItem value="leave">Leave</SelectItem>
                    <SelectItem value="holiday">Holiday</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {(formData.status === 'present' || formData.status === 'half_day') && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Check In</Label>
                    <Input
                      type="time"
                      value={formData.checkIn}
                      onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Check Out</Label>
                    <Input
                      type="time"
                      value={formData.checkOut}
                      onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                    />
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                <Label>Notes (Optional)</Label>
                <Input
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Add notes..."
                />
              </div>
            </div>
            
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
                Save Attendance
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
