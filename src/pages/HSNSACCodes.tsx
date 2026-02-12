import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  FileCode,
  Percent,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  getHSNCodes,
  getSACCodes,
  saveHSNCode,
  saveSACCode,
  deleteHSNCode,
  deleteSACCode,
  generateId,
  HSNCode,
  SACCode,
} from '@/lib/localStorage';
import { toast } from '@/hooks/use-toast';

export default function HSNSACCodes() {
  const [hsnCodes, setHSNCodes] = useState<HSNCode[]>(getHSNCodes());
  const [sacCodes, setSACCodes] = useState<SACCode[]>(getSACCodes());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('hsn');
  const [isHSNModalOpen, setIsHSNModalOpen] = useState(false);
  const [isSACModalOpen, setIsSACModalOpen] = useState(false);
  const [editingHSN, setEditingHSN] = useState<HSNCode | null>(null);
  const [editingSAC, setEditingSAC] = useState<SACCode | null>(null);

  const [hsnForm, setHSNForm] = useState({
    code: '',
    description: '',
    gstRate: 18,
  });

  const [sacForm, setSACForm] = useState({
    code: '',
    description: '',
    gstRate: 18,
  });

  const filteredHSN = useMemo(() => {
    return hsnCodes.filter(h =>
      h.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [hsnCodes, searchQuery]);

  const filteredSAC = useMemo(() => {
    return sacCodes.filter(s =>
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [sacCodes, searchQuery]);

  const handleOpenHSNModal = (hsn?: HSNCode) => {
    if (hsn) {
      setEditingHSN(hsn);
      setHSNForm({
        code: hsn.code,
        description: hsn.description,
        gstRate: hsn.gstRate,
      });
    } else {
      setEditingHSN(null);
      setHSNForm({ code: '', description: '', gstRate: 18 });
    }
    setIsHSNModalOpen(true);
  };

  const handleOpenSACModal = (sac?: SACCode) => {
    if (sac) {
      setEditingSAC(sac);
      setSACForm({
        code: sac.code,
        description: sac.description,
        gstRate: sac.gstRate,
      });
    } else {
      setEditingSAC(null);
      setSACForm({ code: '', description: '', gstRate: 18 });
    }
    setIsSACModalOpen(true);
  };

  const handleSaveHSN = () => {
    const rate = hsnForm.gstRate;
    const newHSN: HSNCode = {
      id: editingHSN?.id || generateId(),
      code: hsnForm.code,
      description: hsnForm.description,
      gstRate: rate,
      cgst: rate / 2,
      sgst: rate / 2,
      igst: rate,
    };
    saveHSNCode(newHSN);
    setHSNCodes(getHSNCodes());
    setIsHSNModalOpen(false);
    toast({
      title: editingHSN ? 'HSN Code Updated' : 'HSN Code Added',
      description: `HSN ${hsnForm.code} has been ${editingHSN ? 'updated' : 'added'}.`,
    });
  };

  const handleSaveSAC = () => {
    const newSAC: SACCode = {
      id: editingSAC?.id || generateId(),
      code: sacForm.code,
      description: sacForm.description,
      gstRate: sacForm.gstRate,
    };
    saveSACCode(newSAC);
    setSACCodes(getSACCodes());
    setIsSACModalOpen(false);
    toast({
      title: editingSAC ? 'SAC Code Updated' : 'SAC Code Added',
      description: `SAC ${sacForm.code} has been ${editingSAC ? 'updated' : 'added'}.`,
    });
  };

  const handleDeleteHSN = (id: string) => {
    deleteHSNCode(id);
    setHSNCodes(getHSNCodes());
    toast({ title: 'HSN Code Deleted', description: 'The HSN code has been removed.' });
  };

  const handleDeleteSAC = (id: string) => {
    deleteSACCode(id);
    setSACCodes(getSACCodes());
    toast({ title: 'SAC Code Deleted', description: 'The SAC code has been removed.' });
  };

  return (
    <MainLayout>
      <div className="page-transition space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <FileCode className="w-5 h-5 text-primary" />
              </div>
              HSN / SAC Codes
            </h1>
            <p className="text-muted-foreground mt-1">Manage tax codes for products and services</p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total HSN Codes</p>
            <p className="text-2xl font-bold text-foreground">{hsnCodes.length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">Total SAC Codes</p>
            <p className="text-2xl font-bold text-foreground">{sacCodes.length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">GST Exempt Items</p>
            <p className="text-2xl font-bold text-success">{hsnCodes.filter(h => h.gstRate === 0).length}</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border">
            <p className="text-sm text-muted-foreground">18% GST Items</p>
            <p className="text-2xl font-bold text-info">{hsnCodes.filter(h => h.gstRate === 18).length}</p>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <TabsList>
              <TabsTrigger value="hsn">HSN Codes (Products)</TabsTrigger>
              <TabsTrigger value="sac">SAC Codes (Services)</TabsTrigger>
            </TabsList>

            <div className="flex gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search codes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button onClick={() => activeTab === 'hsn' ? handleOpenHSNModal() : handleOpenSACModal()}>
                <Plus className="w-4 h-4 mr-2" />
                Add {activeTab === 'hsn' ? 'HSN' : 'SAC'}
              </Button>
            </div>
          </div>

          <TabsContent value="hsn" className="mt-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">HSN Code</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Description</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">CGST %</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">SGST %</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">IGST %</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Total GST %</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <AnimatePresence>
                      {filteredHSN.map((hsn, index) => (
                        <motion.tr
                          key={hsn.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: index * 0.02 }}
                          className="hover:bg-muted/30"
                        >
                          <td className="p-4 font-mono font-medium">{hsn.code}</td>
                          <td className="p-4">{hsn.description}</td>
                          <td className="p-4 text-center">
                            <span className="px-2 py-1 rounded bg-info/10 text-info text-sm">{hsn.cgst}%</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className="px-2 py-1 rounded bg-info/10 text-info text-sm">{hsn.sgst}%</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className="px-2 py-1 rounded bg-warning/10 text-warning text-sm">{hsn.igst}%</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className="px-2 py-1 rounded bg-primary/10 text-primary text-sm font-bold">{hsn.gstRate}%</span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-1">
                              <Button variant="ghost" size="icon" onClick={() => handleOpenHSNModal(hsn)} className="h-8 w-8">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteHSN(hsn.id)} className="h-8 w-8 text-destructive">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
              {filteredHSN.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">No HSN codes found.</div>
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="sac" className="mt-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-xl border border-border overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">SAC Code</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Description</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">GST Rate</th>
                      <th className="text-center p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <AnimatePresence>
                      {filteredSAC.map((sac, index) => (
                        <motion.tr
                          key={sac.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: index * 0.02 }}
                          className="hover:bg-muted/30"
                        >
                          <td className="p-4 font-mono font-medium">{sac.code}</td>
                          <td className="p-4">{sac.description}</td>
                          <td className="p-4 text-center">
                            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-bold">
                              {sac.gstRate}%
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-1">
                              <Button variant="ghost" size="icon" onClick={() => handleOpenSACModal(sac)} className="h-8 w-8">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteSAC(sac.id)} className="h-8 w-8 text-destructive">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
              {filteredSAC.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">No SAC codes found.</div>
              )}
            </motion.div>
          </TabsContent>
        </Tabs>

        <Dialog open={isHSNModalOpen} onOpenChange={setIsHSNModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingHSN ? 'Edit HSN Code' : 'Add HSN Code'}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>HSN Code</Label>
                <Input
                  value={hsnForm.code}
                  onChange={(e) => setHSNForm({ ...hsnForm, code: e.target.value })}
                  placeholder="e.g., 0401"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={hsnForm.description}
                  onChange={(e) => setHSNForm({ ...hsnForm, description: e.target.value })}
                  placeholder="e.g., Milk and cream"
                />
              </div>
              <div className="space-y-2">
                <Label>GST Rate (%)</Label>
                <Input
                  type="number"
                  value={hsnForm.gstRate}
                  onChange={(e) => setHSNForm({ ...hsnForm, gstRate: Number(e.target.value) })}
                  placeholder="18"
                />
                <p className="text-xs text-muted-foreground">
                  CGST: {hsnForm.gstRate / 2}% | SGST: {hsnForm.gstRate / 2}% | IGST: {hsnForm.gstRate}%
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsHSNModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveHSN}>{editingHSN ? 'Update' : 'Add'} HSN Code</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isSACModalOpen} onOpenChange={setIsSACModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingSAC ? 'Edit SAC Code' : 'Add SAC Code'}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label>SAC Code</Label>
                <Input
                  value={sacForm.code}
                  onChange={(e) => setSACForm({ ...sacForm, code: e.target.value })}
                  placeholder="e.g., 9961"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={sacForm.description}
                  onChange={(e) => setSACForm({ ...sacForm, description: e.target.value })}
                  placeholder="e.g., Transport services"
                />
              </div>
              <div className="space-y-2">
                <Label>GST Rate (%)</Label>
                <Input
                  type="number"
                  value={sacForm.gstRate}
                  onChange={(e) => setSACForm({ ...sacForm, gstRate: Number(e.target.value) })}
                  placeholder="18"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsSACModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveSAC}>{editingSAC ? 'Update' : 'Add'} SAC Code</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
