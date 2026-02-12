import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FilePlus,
  Package,
  Receipt,
  UserPlus,
  TrendingUp,
  Truck,
  CreditCard,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuickAction {
  title: string;
  icon: React.ElementType;
  href: string;
  gradient: string;
  shadowColor: string;
}

const quickActions: QuickAction[] = [
  { title: 'New Invoice', icon: FilePlus, href: '/invoices', gradient: 'from-blue-500 to-cyan-500', shadowColor: 'hover:shadow-blue-500/30' },
  { title: 'Add Stock', icon: Package, href: '/inventory', gradient: 'from-emerald-500 to-teal-500', shadowColor: 'hover:shadow-emerald-500/30' },
  { title: 'Record Income', icon: TrendingUp, href: '/income', gradient: 'from-green-500 to-emerald-500', shadowColor: 'hover:shadow-green-500/30' },
  { title: 'Record Expense', icon: CreditCard, href: '/expenses', gradient: 'from-red-500 to-rose-500', shadowColor: 'hover:shadow-red-500/30' },
  { title: 'New Customer', icon: UserPlus, href: '/customers', gradient: 'from-violet-500 to-purple-500', shadowColor: 'hover:shadow-violet-500/30' },
  { title: 'Create Order', icon: Receipt, href: '/sales-orders', gradient: 'from-amber-500 to-orange-500', shadowColor: 'hover:shadow-amber-500/30' },
  { title: 'Schedule Delivery', icon: Truck, href: '/routes', gradient: 'from-cyan-500 to-blue-500', shadowColor: 'hover:shadow-cyan-500/30' },
  { title: 'View Reports', icon: FileText, href: '/pnl', gradient: 'from-indigo-500 to-blue-500', shadowColor: 'hover:shadow-indigo-500/30' },
];

export function QuickActions() {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
      {quickActions.map((action, index) => (
        <motion.button
          key={action.title}
          initial={{ opacity: 0, y: 20, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ 
            duration: 0.4, 
            delay: index * 0.05,
            type: "spring",
            stiffness: 150
          }}
          whileHover={{ 
            scale: 1.1, 
            y: -5,
            transition: { duration: 0.2 }
          }}
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate(action.href)}
          className={cn(
            "group flex flex-col items-center gap-1.5 sm:gap-2 p-2.5 sm:p-3 lg:p-4 rounded-xl sm:rounded-2xl transition-all duration-300 bg-card border border-border/50 hover:border-transparent relative overflow-hidden",
            action.shadowColor
          )}
        >
          <div className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-300",
            action.gradient
          )} />
          
          <motion.div 
            className={cn(
              "relative z-10 w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center bg-gradient-to-br shadow-lg",
              action.gradient
            )}
            whileHover={{ rotate: 10 }}
          >
            <action.icon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
          </motion.div>
          
          <span className="relative z-10 text-[10px] sm:text-xs font-medium text-foreground text-center leading-tight group-hover:text-foreground transition-colors">
            {action.title}
          </span>
          
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-gradient-to-r from-transparent via-current to-transparent group-hover:w-full transition-all duration-300 opacity-50" 
            style={{ background: `linear-gradient(to right, transparent, currentColor, transparent)` }}
          />
        </motion.button>
      ))}
    </div>
  );
}
