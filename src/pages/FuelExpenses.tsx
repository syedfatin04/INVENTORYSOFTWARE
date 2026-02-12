import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Fuel, Truck, Calendar, Filter } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { getFuelExpenses, saveFuelExpense, getVehicles, saveVehicle, generateId, formatCurrency, formatDate, initializeSampleData, FuelExpense, Vehicle } from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function FuelExpenses() {
  const [expenses, setExpenses] = useState<FuelExpense[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('expenses');
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({ vehicleId: '', fuelType: 'diesel' as FuelExpense['fuelType'], quantity: 0, rate: 0, odometer: 0, station: '', receiptNumber: '' });
  const [vehicleForm, setVehicleForm] = useState({ number: '', type: 'truck' as Vehicle['type'], capacity: 0, capacityUnit: 'kg', isRefrigerated: false });

  useEffect(() => { initializeSampleData(); loadData(); }, []);
  const loadData = () => { setExpenses(getFuelExpenses()); setVehicles(getVehicles()); };

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => e.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [expenses, searchQuery]);

  const stats = useMemo(() => ({
    totalExpense: expenses.reduce((sum, e) => sum + e.amount, 0),
    totalLiters: expenses.reduce((sum, e) => sum + e.quantity, 0),
    avgRate: expenses.length > 0 ? expenses.reduce((sum, e) => sum + e.rate, 0) / expenses.length : 0,
    thisMonth: expenses.filter(e => new Date(e.date).getMonth() === new Date().getMonth()).reduce((sum, e) => sum + e.amount, 0),
  }), [expenses]);

  const handleSaveExpense = () => {
    if (!expenseForm.vehicleId || expenseForm.quantity <= 0 || expenseForm.rate <= 0) {
      toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }
    const vehicle = vehicles.find(v => v.id === expenseForm.vehicleId);
    const expense: FuelExpense = {
      id: generateId(),
      vehicleId: expenseForm.vehicleId,
      vehicleNumber: vehicle?.number || '',
      date: new Date().toISOString(),
      fuelType: expenseForm.fuelType,
      quantity: expenseForm.quantity,
      rate: expenseForm.rate,
      amount: expenseForm.quantity * expenseForm.rate,
      odometer: expenseForm.odometer,
      station: expenseForm.station,
      receiptNumber: expenseForm.receiptNumber,
    };
    saveFuelExpense(expense);
    loadData();
    setIsExpenseModalOpen(false);
    setExpenseForm({ vehicleId: '', fuelType: 'diesel', quantity: 0, rate: 0, odometer: 0, station: '', receiptNumber: '' });
    toast({ title: 'Fuel Expense Recorded', description: `${formatCurrency(expense.amount)} recorded for ${vehicle?.number}` });
  };

  const handleSaveVehicle = () => {
    if (!vehicleForm.number) {
      toast({ title: 'Error', description: 'Please enter vehicle number.', variant: 'destructive' });
      return;
    }
    const vehicle: Vehicle = {
      id: generateId(),
      number: vehicleForm.number,
      type: vehicleForm.type,
      capacity: vehicleForm.capacity,
      capacityUnit: vehicleForm.capacityUnit,
      isRefrigerated: vehicleForm.isRefrigerated,
      status: 'available',
    };
    saveVehicle(vehicle);
    loadData();
    setIsVehicleModalOpen(false);
    setVehicleForm({ number: '', type: 'truck', capacity: 0, capacityUnit: 'kg', isRefrigerated: false });
    toast({ title: 'Vehicle Added', description: `${vehicle.number} has been added.` });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Fuel className="w-5 h-5 text-warning" />
              </div>
              Fuel & Fleet
            </h1>
            <p className="text-muted-foreground mt-1">Track fuel expenses and manage vehicles</p>
          </motion.div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsVehicleModalOpen(true)}><Truck className="w-4 h-4 mr-2" />Add Vehicle</Button>
            <Button onClick={() => setIsExpenseModalOpen(true)}><Plus className="w-4 h-4 mr-2" />Add Fuel Expense</Button>
          </div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
            <p className="text-sm text-muted-foreground">Total Fuel Cost</p>
            <p className="text-2xl font-bold text-warning">{formatCurrency(stats.totalExpense)}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total Liters</p>
            <p className="text-2xl font-bold text-foreground">{stats.totalLiters.toFixed(1)} L</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Avg Rate/Liter</p>
            <p className="text-2xl font-bold text-info">{formatCurrency(stats.avgRate)}</p>
          </div>
          <div className="bg-primary/10 rounded-xl p-4 border border-primary/20">
            <p className="text-sm text-muted-foreground">This Month</p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(stats.thisMonth)}</p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="expenses">Fuel Expenses</TabsTrigger>
            <TabsTrigger value="vehicles">Vehicles ({vehicles.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="expenses" className="mt-4">
            <div className="relative w-full sm:w-64 mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search by vehicle..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Vehicle</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Fuel Type</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Quantity</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Rate</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Amount</th>
                      <th className="text-right p-4 font-medium text-muted-foreground">Odometer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <AnimatePresence>
                      {filteredExpenses.map((expense, index) => (
                        <motion.tr key={expense.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }} className="hover:bg-muted/30">
                          <td className="p-4 text-muted-foreground">{formatDate(expense.date)}</td>
                          <td className="p-4 font-medium">{expense.vehicleNumber}</td>
                          <td className="p-4"><span className="px-2 py-1 rounded-full text-xs capitalize bg-warning/10 text-warning">{expense.fuelType}</span></td>
                          <td className="p-4 text-right">{expense.quantity} L</td>
                          <td className="p-4 text-right">{formatCurrency(expense.rate)}</td>
                          <td className="p-4 text-right font-bold text-warning">{formatCurrency(expense.amount)}</td>
                          <td className="p-4 text-right text-muted-foreground">{expense.odometer ? `${expense.odometer} km` : '-'}</td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
              {filteredExpenses.length === 0 && <div className="p-8 text-center text-muted-foreground">No fuel expenses found.</div>}
            </motion.div>
          </TabsContent>

          <TabsContent value="vehicles" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vehicles.map((vehicle, index) => {
                const vehicleExpenses = expenses.filter(e => e.vehicleId === vehicle.id);
                const totalFuel = vehicleExpenses.reduce((sum, e) => sum + e.amount, 0);
                return (
                  <motion.div key={vehicle.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="bg-card rounded-xl border border-border p-5">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", vehicle.isRefrigerated ? "bg-info/10" : "bg-warning/10")}>
                        <Truck className={cn("w-6 h-6", vehicle.isRefrigerated ? "text-info" : "text-warning")} />
                      </div>
                      <div>
                        <h3 className="font-semibold">{vehicle.number}</h3>
                        <p className="text-sm text-muted-foreground capitalize">{vehicle.type} {vehicle.isRefrigerated && '(Refrigerated)'}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-muted/30 rounded-lg p-2">
                        <p className="text-muted-foreground text-xs">Capacity</p>
                        <p className="font-medium">{vehicle.capacity} {vehicle.capacityUnit}</p>
                      </div>
                      <div className="bg-muted/30 rounded-lg p-2">
                        <p className="text-muted-foreground text-xs">Total Fuel Cost</p>
                        <p className="font-medium text-warning">{formatCurrency(totalFuel)}</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium capitalize", vehicle.status === 'available' ? "bg-success/10 text-success" : vehicle.status === 'in_use' ? "bg-info/10 text-info" : "bg-warning/10 text-warning")}>{vehicle.status.replace('_', ' ')}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
            {vehicles.length === 0 && <div className="text-center py-8 text-muted-foreground">No vehicles added yet.</div>}
          </TabsContent>
        </Tabs>

        <Dialog open={isExpenseModalOpen} onOpenChange={setIsExpenseModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Fuel Expense</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Vehicle</Label>
                  <Select value={expenseForm.vehicleId} onValueChange={(v) => setExpenseForm({ ...expenseForm, vehicleId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                    <SelectContent>
                      {vehicles.map(v => <SelectItem key={v.id} value={v.id}>{v.number}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fuel Type</Label>
                  <Select value={expenseForm.fuelType} onValueChange={(v: FuelExpense['fuelType']) => setExpenseForm({ ...expenseForm, fuelType: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="petrol">Petrol</SelectItem>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="cng">CNG</SelectItem>
                      <SelectItem value="electric">Electric</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Quantity (Liters)</Label><Input type="number" value={expenseForm.quantity} onChange={(e) => setExpenseForm({ ...expenseForm, quantity: Number(e.target.value) })} /></div>
                <div className="space-y-2"><Label>Rate per Liter</Label><Input type="number" value={expenseForm.rate} onChange={(e) => setExpenseForm({ ...expenseForm, rate: Number(e.target.value) })} /></div>
              </div>
              <div className="p-3 bg-muted/30 rounded-lg">
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-xl font-bold text-warning">{formatCurrency(expenseForm.quantity * expenseForm.rate)}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Odometer (km)</Label><Input type="number" value={expenseForm.odometer} onChange={(e) => setExpenseForm({ ...expenseForm, odometer: Number(e.target.value) })} /></div>
                <div className="space-y-2"><Label>Receipt #</Label><Input value={expenseForm.receiptNumber} onChange={(e) => setExpenseForm({ ...expenseForm, receiptNumber: e.target.value })} /></div>
              </div>
              <div className="space-y-2"><Label>Station</Label><Input value={expenseForm.station} onChange={(e) => setExpenseForm({ ...expenseForm, station: e.target.value })} placeholder="Fuel station name" /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsExpenseModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveExpense}>Record Expense</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isVehicleModalOpen} onOpenChange={setIsVehicleModalOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Vehicle</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2"><Label>Vehicle Number</Label><Input value={vehicleForm.number} onChange={(e) => setVehicleForm({ ...vehicleForm, number: e.target.value })} placeholder="e.g., ABC-1234" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={vehicleForm.type} onValueChange={(v: Vehicle['type']) => setVehicleForm({ ...vehicleForm, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="truck">Truck</SelectItem>
                      <SelectItem value="van">Van</SelectItem>
                      <SelectItem value="car">Car</SelectItem>
                      <SelectItem value="bike">Bike</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Capacity</Label><Input type="number" value={vehicleForm.capacity} onChange={(e) => setVehicleForm({ ...vehicleForm, capacity: Number(e.target.value) })} /></div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={vehicleForm.isRefrigerated} onChange={(e) => setVehicleForm({ ...vehicleForm, isRefrigerated: e.target.checked })} className="rounded" />
                <Label>Refrigerated Vehicle (Cold Chain)</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsVehicleModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveVehicle}>Add Vehicle</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
