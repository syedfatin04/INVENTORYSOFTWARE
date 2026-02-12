import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, MessageSquare, Mail, Phone, Calendar, User, Building2, Filter, Eye, Send } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getCustomers, getSuppliers, generateId, formatDate, initializeSampleData, Customer, Supplier } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Communication {
  id: string;
  partyId: string;
  partyName: string;
  partyType: 'customer' | 'supplier';
  type: 'email' | 'phone' | 'meeting' | 'note' | 'sms';
  subject: string;
  content: string;
  date: string;
  createdBy: string;
  followUpDate?: string;
  status: 'completed' | 'pending' | 'scheduled';
  attachments?: string[];
}

const STORAGE_KEY = 'erp_communications';

function getCommunications(): Communication[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveCommunication(comm: Communication): void {
  const comms = getCommunications();
  const idx = comms.findIndex(c => c.id === comm.id);
  if (idx >= 0) comms[idx] = comm;
  else comms.push(comm);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(comms));
}

export default function CommunicationHistory() {
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedComm, setSelectedComm] = useState<Communication | null>(null);
  const [form, setForm] = useState({
    partyId: '',
    partyType: 'customer' as 'customer' | 'supplier',
    type: 'email' as Communication['type'],
    subject: '',
    content: '',
    followUpDate: '',
    status: 'completed' as Communication['status'],
  });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => {
    setCommunications(getCommunications());
    setCustomers(getCustomers());
    setSuppliers(getSuppliers());
  };

  const parties = useMemo(() => {
    if (form.partyType === 'customer') return customers;
    return suppliers;
  }, [form.partyType, customers, suppliers]);

  const filteredCommunications = useMemo(() => {
    return communications
      .filter(c => activeTab === 'all' || c.partyType === activeTab)
      .filter(c => typeFilter === 'all' || c.type === typeFilter)
      .filter(c => c.partyName.toLowerCase().includes(searchQuery.toLowerCase()) || c.subject.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [communications, activeTab, typeFilter, searchQuery]);

  const stats = useMemo(() => ({
    total: communications.length,
    emails: communications.filter(c => c.type === 'email').length,
    calls: communications.filter(c => c.type === 'phone').length,
    meetings: communications.filter(c => c.type === 'meeting').length,
    pending: communications.filter(c => c.status === 'pending' || c.status === 'scheduled').length,
    thisWeek: communications.filter(c => {
      const date = new Date(c.date);
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return date >= weekAgo;
    }).length,
  }), [communications]);

  const handleSave = () => {
    const party = parties.find(p => p.id === form.partyId);
    if (!party || !form.subject) {
      toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }

    const comm: Communication = {
      id: generateId(),
      partyId: form.partyId,
      partyName: party.name,
      partyType: form.partyType,
      type: form.type,
      subject: form.subject,
      content: form.content,
      date: new Date().toISOString(),
      createdBy: 'Admin',
      followUpDate: form.followUpDate || undefined,
      status: form.status,
    };

    saveCommunication(comm);
    loadData();
    setIsModalOpen(false);
    setForm({ partyId: '', partyType: 'customer', type: 'email', subject: '', content: '', followUpDate: '', status: 'completed' });
    toast({ title: 'Communication Logged', description: `${form.type} record added for ${party.name}.` });
  };

  const handleView = (comm: Communication) => {
    setSelectedComm(comm);
    setIsViewModalOpen(true);
  };

  const handleMarkComplete = (id: string) => {
    const comm = communications.find(c => c.id === id);
    if (!comm) return;
    saveCommunication({ ...comm, status: 'completed' });
    loadData();
    toast({ title: 'Marked Complete' });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'phone': return <Phone className="w-4 h-4" />;
      case 'meeting': return <Calendar className="w-4 h-4" />;
      case 'sms': return <MessageSquare className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'email': return 'bg-info/10 text-info';
      case 'phone': return 'bg-success/10 text-success';
      case 'meeting': return 'bg-purple-500/10 text-purple-500';
      case 'sms': return 'bg-warning/10 text-warning';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-success';
      case 'pending': return 'bg-warning/10 text-warning';
      case 'scheduled': return 'bg-info/10 text-info';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-purple-500" />
              </div>
              Communication History
            </h1>
            <p className="text-muted-foreground mt-1">Track all communications with customers and suppliers</p>
          </motion.div>
          <Button onClick={() => setIsModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Log Communication</Button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Records</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="bg-info/10 rounded-xl p-4 border border-info/20">
            <p className="text-sm text-muted-foreground">Emails</p>
            <p className="text-2xl font-bold text-info">{stats.emails}</p>
          </div>
          <div className="bg-success/10 rounded-xl p-4 border border-success/20">
            <p className="text-sm text-muted-foreground">Phone Calls</p>
            <p className="text-2xl font-bold text-success">{stats.calls}</p>
          </div>
          <div className="bg-purple-500/10 rounded-xl p-4 border border-purple-500/20">
            <p className="text-sm text-muted-foreground">Meetings</p>
            <p className="text-2xl font-bold text-purple-500">{stats.meetings}</p>
          </div>
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-warning">{stats.pending}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">This Week</p>
            <p className="text-2xl font-bold text-primary">{stats.thisWeek}</p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="customer">Customers</TabsTrigger>
              <TabsTrigger value="supplier">Suppliers</TabsTrigger>
            </TabsList>
            <div className="flex gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-32"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="meeting">Meeting</SelectItem>
                  <SelectItem value="sms">SMS</SelectItem>
                  <SelectItem value="note">Note</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <TabsContent value={activeTab} className="mt-4">
            <div className="space-y-4">
              <AnimatePresence>
                {filteredCommunications.map((comm, idx) => (
                  <motion.div key={comm.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.02 }} className="bg-card rounded-xl border border-border p-5">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
                      <div className="flex items-start gap-4">
                        <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", getTypeColor(comm.type))}>
                          {getTypeIcon(comm.type)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold">{comm.subject}</p>
                            <span className={cn("px-2 py-0.5 rounded-full text-xs capitalize", getTypeColor(comm.type))}>{comm.type}</span>
                            <span className={cn("px-2 py-0.5 rounded-full text-xs capitalize", getStatusColor(comm.status))}>{comm.status}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            {comm.partyType === 'customer' ? <User className="w-3 h-3 text-muted-foreground" /> : <Building2 className="w-3 h-3 text-muted-foreground" />}
                            <span className="text-sm text-muted-foreground">{comm.partyName}</span>
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(comm.date)}</span>
                            <span>by {comm.createdBy}</span>
                            {comm.followUpDate && (
                              <span className="text-warning">Follow-up: {formatDate(comm.followUpDate)}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleView(comm)}><Eye className="w-4 h-4 mr-1" />View</Button>
                        {comm.status !== 'completed' && (
                          <Button size="sm" onClick={() => handleMarkComplete(comm.id)}>Complete</Button>
                        )}
                      </div>
                    </div>
                    {comm.content && (
                      <p className="mt-3 text-sm text-muted-foreground line-clamp-2 pl-16">{comm.content}</p>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              {filteredCommunications.length === 0 && <div className="text-center py-8 text-muted-foreground">No communication records found.</div>}
            </div>
          </TabsContent>
        </Tabs>

        {/* Log Communication Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader><DialogTitle>Log Communication</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Party Type</Label>
                  <Select value={form.partyType} onValueChange={(v: 'customer' | 'supplier') => setForm({ ...form, partyType: v, partyId: '' })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="supplier">Supplier</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{form.partyType === 'customer' ? 'Customer' : 'Supplier'}</Label>
                  <Select value={form.partyId} onValueChange={(v) => setForm({ ...form, partyId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                    <SelectContent>
                      {parties.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Communication Type</Label>
                  <Select value={form.type} onValueChange={(v: Communication['type']) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="phone">Phone Call</SelectItem>
                      <SelectItem value="meeting">Meeting</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="note">Note</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v: Communication['status']) => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Brief description..." />
              </div>
              <div className="space-y-2">
                <Label>Details</Label>
                <Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Communication details..." rows={4} />
              </div>
              <div className="space-y-2">
                <Label>Follow-up Date (Optional)</Label>
                <Input type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}><Send className="w-4 h-4 mr-2" />Log Communication</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Modal */}
        <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader><DialogTitle>Communication Details</DialogTitle></DialogHeader>
            {selectedComm && (
              <div className="space-y-4 py-4">
                <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
                  <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", getTypeColor(selectedComm.type))}>
                    {getTypeIcon(selectedComm.type)}
                  </div>
                  <div>
                    <p className="font-semibold">{selectedComm.subject}</p>
                    <p className="text-sm text-muted-foreground">{selectedComm.partyName} ({selectedComm.partyType})</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-sm text-muted-foreground">Type</p><p className="font-medium capitalize">{selectedComm.type}</p></div>
                  <div><p className="text-sm text-muted-foreground">Status</p><span className={cn("px-2 py-1 rounded-full text-xs capitalize", getStatusColor(selectedComm.status))}>{selectedComm.status}</span></div>
                  <div><p className="text-sm text-muted-foreground">Date</p><p className="font-medium">{formatDate(selectedComm.date)}</p></div>
                  <div><p className="text-sm text-muted-foreground">Logged By</p><p className="font-medium">{selectedComm.createdBy}</p></div>
                </div>
                {selectedComm.followUpDate && (
                  <div className="p-3 bg-warning/10 rounded-lg">
                    <p className="text-sm text-warning font-medium">Follow-up: {formatDate(selectedComm.followUpDate)}</p>
                  </div>
                )}
                {selectedComm.content && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Details</p>
                    <p className="text-sm whitespace-pre-wrap p-3 bg-muted/30 rounded-lg">{selectedComm.content}</p>
                  </div>
                )}
              </div>
            )}
            <DialogFooter><Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Close</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
