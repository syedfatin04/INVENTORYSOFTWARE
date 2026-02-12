import { motion } from 'framer-motion';
import { AlertTriangle, Package } from 'lucide-react';
import { getInventory } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

export function LowStockAlert() {
  const inventory = getInventory();
  const lowStockItems = inventory.filter(item => item.quantity <= item.minStock);

  if (lowStockItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mb-3">
          <Package className="w-6 h-6 text-success" />
        </div>
        <p className="text-sm text-muted-foreground">All stock levels are healthy</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {lowStockItems.slice(0, 5).map((item, index) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
          className="flex items-center gap-4 p-4 bg-warning/5 border border-warning/20 rounded-xl"
        >
          <div className="w-10 h-10 rounded-full bg-warning/20 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-warning" />
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{item.name}</p>
            <p className="text-sm text-muted-foreground">
              {item.quantity} {item.unit} remaining
            </p>
          </div>
          
          <div className={cn(
            "text-xs font-medium px-2 py-1 rounded-full",
            item.quantity === 0 
              ? "bg-destructive/10 text-destructive" 
              : "bg-warning/10 text-warning"
          )}>
            {item.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
