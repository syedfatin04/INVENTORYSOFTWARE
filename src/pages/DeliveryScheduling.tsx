import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Truck, Calendar, MapPin, CheckCircle, Clock, X, Camera } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getDeliverySchedules, saveDeliverySchedule, getSalesOrders, getVehicles, getEmployees, getDeliveryPerformance, generateId, formatDate, initializeSampleData, DeliverySchedule } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function DeliveryScheduling() {
  const [schedules, setSchedules] = useState<DeliverySchedule[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPODModalOpen, setIsPODModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<DeliverySchedule | null>(null);
  const [form, setForm] = useState({ salesOrderId: '', scheduledDate: '', scheduledTime: '', driverName: '', vehicleId: '' });
  const [podForm, setPodForm] = useState({ notes: '', signature: '' });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => setSchedules(getDeliverySchedules());
  const orders = useMemo(() => getSalesOrders().filter(o => o.status === 'packed' || o.status === 'confirmed'), []);
  const vehicles = useMemo(() => getVehicles(), []);
  const employees = useMemo(() => getEmployees().filter(e => e.department === 'Delivery' || e.designation.toLowerCase().includes('driver')), []);

  const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const endDate = new Date().toISOString();
  const performance = useMemo(() => getDeliveryPerformance(startDate, endDate), []);

  const filteredSchedules = useMemo(() => {
    return schedules.filter(s => statusFilter === 'all' || s.status === statusFilter).filter(s => s.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) || s.customerName.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [schedules, searchQuery, statusFilter]);

  const handleSave = () => {
    if (!form.salesOrderId || !form.scheduledDate) {
      toast({ title: 'Error', description: 'Please fill required fields.', variant: 'destructive' });
      return;
    }
    const order = orders.find(o => o.id === form.salesOrderId);
    const schedule: DeliverySchedule = {
      id: generateId(),
      scheduleNumber: `DS-${String(schedules.length + 1).padStart(4, '0')}`,
      salesOrderId: form.salesOrderId,
      orderNumber: order?.orderNumber || '',
      customerId: order?.customerId || '',
      customerName: order?.customer || '',
      scheduledDate: form.scheduledDate,
      scheduledTime: form.scheduledTime,
      deliveryAddress: '',
      driverName: form.driverName,
      vehicleId: form.vehicleId,
      status: 'scheduled',
    };
    saveDeliverySchedule(schedule);
    loadData();
    setIsModalOpen(false);
    setForm({ salesOrderId: '', scheduledDate: '', scheduledTime: '', driverName: '', vehicleId: '' });
    toast({ title: 'Delivery Scheduled', description: `${schedule.scheduleNumber} created.` });
  };

  const handleStatusChange = (id: string, status: DeliverySchedule['status']) => {
    const schedule = schedules.find(s => s.id === id);
    if (!schedule) return;
    saveDeliverySchedule({ ...schedule, status, deliveredAt: status === 'delivered' ? new Date().toISOString() : undefined });
    loadData();
    toast({ title: 'Status Updated' });
  };

  const handleOpenPOD = (schedule: DeliverySchedule) => {
    setSelectedSchedule(schedule);
    setPodForm({ notes: schedule.podNotes || '', signature: schedule.podSignature || '' });
    setIsPODModalOpen(true);
  };

  const handleSavePOD = () => {
    if (!selectedSchedule) return;
    saveDeliverySchedule({ ...selectedSchedule, podNotes: podForm.notes, podSignature: podForm.signature, status: 'delivered', deliveredAt: new Date().toISOString() });
    loadData();
    setIsPODModalOpen(false);
    toast({ title: 'POD Recorded', description: 'Proof of delivery saved successfully.' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-info/10 text-info';
      case 'in_transit': return 'bg-warning/10 text-warning';
      case 'delivered': return 'bg-success/10 text-success';
      case 'failed': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Truck className="w-5 h-5 text-primary" />
              </div>
              Delivery Scheduling
            </h1>
            <p className="text-muted-foreground mt-1">Schedule deliveries and record proof of delivery</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Schedule Delivery</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Deliveries</p>
            <p className="text-2xl font-bold text-foreground">{performance.total}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Delivered</p>
            <p className="text-2xl font-bold text-success">{performance.delivered}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">On Time</p>
            <p className="text-2xl font-bold text-info">{performance.onTime}</p>
          </div>
          <div className="bg-destructive/10 rounded-xl p-4 border border-destructive/20">
            <p className="text-sm text-muted-foreground">Failed</p>
            <p className="text-2xl font-bold text-destructive">{performance.failed}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">Success Rate</p>
            <p className="text-2xl font-bold text-primary">{performance.successRate.toFixed(1)}%</p>
          </div>
        </motion.div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="in_transit">In Transit</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <AnimatePresence>
            {filteredSchedules.map((schedule, index) => (
              <motion.div key={schedule.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }} className="bg-card rounded-xl border border-border p-5">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Truck className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{schedule.scheduleNumber}</p>
                        <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium capitalize", getStatusColor(schedule.status))}>{schedule.status.replace('_', ' ')}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{schedule.orderNumber} - {schedule.customerName}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(schedule.scheduledDate)}</span>
                        {schedule.scheduledTime && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{schedule.scheduledTime}</span>}
                        {schedule.driverName && <span>Driver: {schedule.driverName}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {schedule.status === 'scheduled' && <Button variant="outline" size="sm" onClick={() => handleStatusChange(schedule.id, 'in_transit')}>Start Delivery</Button>}
                    {schedule.status === 'in_transit' && (
                      <>
                        <Button variant="outline" size="sm" onClick={() => handleOpenPOD(schedule)}><Camera className="w-4 h-4 mr-1" />Record POD</Button>
                        <Button variant="outline" size="sm" onClick={() => handleStatusChange(schedule.id, 'failed')} className="text-destructive"><X className="w-4 h-4 mr-1" />Failed</Button>
                      </>
                    )}
                    {schedule.status === 'delivered' && schedule.podNotes && (
                      <span className="text-xs text-success flex items-center gap-1"><CheckCircle className="w-3 h-3" />POD Recorded</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {filteredSchedules.length === 0 && <div className="text-center py-8 text-muted-foreground">No deliveries found.</div>}
        </motion.div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Schedule Delivery</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Sales Order</Label>
                <Select value={form.salesOrderId} onValueChange={(v) => setForm({ ...form, salesOrderId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select order" /></SelectTrigger>
                  <SelectContent>
                    {orders.map(o => <SelectItem key={o.id} value={o.id}>{o.orderNumber} - {o.customer}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Scheduled Date</Label><Input type="date" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} /></div>
                <div className="space-y-2"><Label>Time</Label><Input type="time" value={form.scheduledTime} onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Driver Name</Label><Input value={form.driverName} onChange={(e) => setForm({ ...form, driverName: e.target.value })} /></div>
              <div className="space-y-2">
                <Label>Vehicle</Label>
                <Select value={form.vehicleId} onValueChange={(v) => setForm({ ...form, vehicleId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                  <SelectContent>
                    {vehicles.map(v => <SelectItem key={v.id} value={v.id}>{v.number} - {v.type}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>Schedule Delivery</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isPODModalOpen} onOpenChange={setIsPODModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Proof of Delivery - {selectedSchedule?.scheduleNumber}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2"><Label>Delivery Notes</Label><Textarea value={podForm.notes} onChange={(e) => setPodForm({ ...podForm, notes: e.target.value })} placeholder="Enter delivery notes, condition of goods, etc." /></div>
              <div className="space-y-2"><Label>Signature</Label><Input value={podForm.signature} onChange={(e) => setPodForm({ ...podForm, signature: e.target.value })} placeholder="Receiver's name" /></div>
              <div className="p-4 border-2 border-dashed rounded-lg text-center text-muted-foreground">
                <Camera className="w-8 h-8 mx-auto mb-2" />
                <p className="text-sm">Photo upload feature available in production</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsPODModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSavePOD} className="bg-success hover:bg-success/90"><CheckCircle className="w-4 h-4 mr-2" />Confirm Delivery</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
