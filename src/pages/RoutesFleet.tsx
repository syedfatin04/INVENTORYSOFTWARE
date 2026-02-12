import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Truck,
  MapPin,
  User,
  Calendar,
  Filter,
  Edit,
  Trash2,
  Navigation,
  Fuel,
  Clock,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Vehicle {
  id: string;
  plateNumber: string;
  type: string;
  driver: string;
  status: 'available' | 'on_route' | 'maintenance';
  fuelLevel: number;
  lastService: string;
}

interface Route {
  id: string;
  name: string;
  vehicleId: string;
  stops: string[];
  status: 'planned' | 'in_progress' | 'completed';
  date: string;
  estimatedTime: string;
}

const initialVehicles: Vehicle[] = [
  { id: '1', plateNumber: 'ABC-1234', type: 'Truck', driver: 'John Smith', status: 'available', fuelLevel: 85, lastService: '2026-01-01' },
  { id: '2', plateNumber: 'XYZ-5678', type: 'Van', driver: 'Jane Doe', status: 'on_route', fuelLevel: 45, lastService: '2025-12-15' },
  { id: '3', plateNumber: 'DEF-9012', type: 'Truck', driver: 'Bob Wilson', status: 'maintenance', fuelLevel: 20, lastService: '2025-11-20' },
];

const initialRoutes: Route[] = [
  { id: '1', name: 'Downtown Delivery', vehicleId: '2', stops: ['Warehouse', 'Customer A', 'Customer B', 'Customer C'], status: 'in_progress', date: '2026-01-15', estimatedTime: '4 hours' },
  { id: '2', name: 'Suburban Route', vehicleId: '1', stops: ['Warehouse', 'Store 1', 'Store 2'], status: 'planned', date: '2026-01-16', estimatedTime: '3 hours' },
];

export default function RoutesFleet() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [routes, setRoutes] = useState<Route[]>(initialRoutes);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('vehicles');
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const [vehicleForm, setVehicleForm] = useState({
    plateNumber: '',
    type: 'Truck',
    driver: '',
    status: 'available' as const,
    fuelLevel: 100,
  });

  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v =>
      v.plateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.driver.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [vehicles, searchQuery]);

  const filteredRoutes = useMemo(() => {
    return routes.filter(r =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [routes, searchQuery]);

  const handleSaveVehicle = () => {
    if (editingVehicle) {
      setVehicles(vehicles.map(v => v.id === editingVehicle.id ? { ...v, ...vehicleForm } : v));
      toast({ title: 'Vehicle Updated', description: 'Vehicle details have been updated.' });
    } else {
      const newVehicle: Vehicle = {
        id: Date.now().toString(),
        ...vehicleForm,
        lastService: new Date().toISOString().split('T')[0],
      };
      setVehicles([...vehicles, newVehicle]);
      toast({ title: 'Vehicle Added', description: 'New vehicle has been added to the fleet.' });
    }
    setIsVehicleModalOpen(false);
    setEditingVehicle(null);
    setVehicleForm({ plateNumber: '', type: 'Truck', driver: '', status: 'available', fuelLevel: 100 });
  };

  const handleDeleteVehicle = (id: string) => {
    setVehicles(vehicles.filter(v => v.id !== id));
    toast({ title: 'Vehicle Removed', description: 'Vehicle has been removed from the fleet.' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-success/10 text-success';
      case 'on_route': return 'bg-info/10 text-info';
      case 'maintenance': return 'bg-warning/10 text-warning';
      case 'in_progress': return 'bg-info/10 text-info';
      case 'planned': return 'bg-muted text-muted-foreground';
      case 'completed': return 'bg-success/10 text-success';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Truck className="w-5 h-5 text-info" />
              </div>
              Routes & Fleet
            </h1>
            <p className="text-muted-foreground mt-1">Manage vehicles, drivers, and delivery routes</p>
          </motion.div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            <TabsTrigger value="routes">Routes</TabsTrigger>
          </TabsList>

          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button onClick={() => activeTab === 'vehicles' ? setIsVehicleModalOpen(true) : setIsRouteModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add {activeTab === 'vehicles' ? 'Vehicle' : 'Route'}
            </Button>
          </div>

          <TabsContent value="vehicles" className="space-y-4 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {filteredVehicles.map((vehicle, index) => (
                  <motion.div
                    key={vehicle.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-card rounded-xl border border-border p-5 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-info/10 flex items-center justify-center">
                          <Truck className="w-6 h-6 text-info" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{vehicle.plateNumber}</p>
                          <p className="text-sm text-muted-foreground">{vehicle.type}</p>
                        </div>
                      </div>
                      <span className={cn('px-2 py-1 rounded-full text-xs font-medium capitalize', getStatusColor(vehicle.status))}>
                        {vehicle.status.replace('_', ' ')}
                      </span>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <User className="w-4 h-4" />
                        <span>{vehicle.driver}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Fuel className="w-4 h-4" />
                        <div className="flex-1">
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className={cn(
                                'h-full rounded-full',
                                vehicle.fuelLevel > 50 ? 'bg-success' : vehicle.fuelLevel > 20 ? 'bg-warning' : 'bg-destructive'
                              )}
                              style={{ width: `${vehicle.fuelLevel}%` }}
                            />
                          </div>
                        </div>
                        <span>{vehicle.fuelLevel}%</span>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          setEditingVehicle(vehicle);
                          setVehicleForm({
                            plateNumber: vehicle.plateNumber,
                            type: vehicle.type,
                            driver: vehicle.driver,
                            status: vehicle.status,
                            fuelLevel: vehicle.fuelLevel,
                          });
                          setIsVehicleModalOpen(true);
                        }}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteVehicle(vehicle.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="routes" className="space-y-4 mt-4">
            <AnimatePresence>
              {filteredRoutes.map((route, index) => (
                <motion.div
                  key={route.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-card rounded-xl border border-border p-5"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Navigation className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{route.name}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {route.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {route.estimatedTime}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className={cn('px-3 py-1 rounded-full text-xs font-medium capitalize', getStatusColor(route.status))}>
                      {route.status.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <div className="mt-4 flex items-center gap-2 flex-wrap">
                    {route.stops.map((stop, i) => (
                      <div key={i} className="flex items-center gap-1">
                        <span className="px-3 py-1 bg-muted rounded-full text-xs">
                          <MapPin className="w-3 h-3 inline mr-1" />
                          {stop}
                        </span>
                        {i < route.stops.length - 1 && <span className="text-muted-foreground">→</span>}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </TabsContent>
        </Tabs>

        <Dialog open={isVehicleModalOpen} onOpenChange={setIsVehicleModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Plate Number</Label>
                  <Input
                    value={vehicleForm.plateNumber}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, plateNumber: e.target.value })}
                    placeholder="ABC-1234"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Vehicle Type</Label>
                  <Select value={vehicleForm.type} onValueChange={(v) => setVehicleForm({ ...vehicleForm, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Truck">Truck</SelectItem>
                      <SelectItem value="Van">Van</SelectItem>
                      <SelectItem value="Car">Car</SelectItem>
                      <SelectItem value="Motorcycle">Motorcycle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Driver Name</Label>
                <Input
                  value={vehicleForm.driver}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, driver: e.target.value })}
                  placeholder="Driver name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={vehicleForm.status}
                    onValueChange={(v: 'available' | 'on_route' | 'maintenance') => setVehicleForm({ ...vehicleForm, status: v })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="on_route">On Route</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fuel Level (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={vehicleForm.fuelLevel}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, fuelLevel: Number(e.target.value) })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsVehicleModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveVehicle}>{editingVehicle ? 'Update' : 'Add'} Vehicle</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
