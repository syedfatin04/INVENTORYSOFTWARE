import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Sparkles } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'info' | 'danger';
  delay?: number;
}

const variantStyles = {
  default: 'bg-card hover:shadow-blue-500/10',
  success: 'bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border-emerald-500/20 hover:shadow-emerald-500/20',
  warning: 'bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent border-amber-500/20 hover:shadow-amber-500/20',
  info: 'bg-gradient-to-br from-blue-500/10 via-cyan-500/5 to-transparent border-blue-500/20 hover:shadow-blue-500/20',
  danger: 'bg-gradient-to-br from-red-500/10 via-rose-500/5 to-transparent border-red-500/20 hover:shadow-red-500/20',
};

const iconStyles = {
  default: 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-blue-600',
  success: 'bg-gradient-to-br from-emerald-500/30 to-teal-500/20 text-emerald-600',
  warning: 'bg-gradient-to-br from-amber-500/30 to-orange-500/20 text-amber-600',
  info: 'bg-gradient-to-br from-blue-500/30 to-cyan-500/20 text-blue-600',
  danger: 'bg-gradient-to-br from-red-500/30 to-rose-500/20 text-red-600',
};

const glowColors = {
  default: 'rgba(59, 130, 246, 0.3)',
  success: 'rgba(16, 185, 129, 0.3)',
  warning: 'rgba(245, 158, 11, 0.3)',
  info: 'rgba(6, 182, 212, 0.3)',
  danger: 'rgba(239, 68, 68, 0.3)',
};

export function StatCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  variant = 'default',
  delay = 0,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, type: "spring", stiffness: 100 }}
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        boxShadow: `0 25px 50px -12px ${glowColors[variant]}`,
        transition: { duration: 0.3 } 
      }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "stat-card border rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-6 relative overflow-hidden group cursor-pointer",
        variantStyles[variant]
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:scale-150" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-2 sm:mb-4">
          <motion.div 
            className={cn(
              "w-10 h-10 sm:w-11 sm:h-11 lg:w-14 lg:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300",
              iconStyles[variant]
            )}
            whileHover={{ rotate: 10, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            {icon}
          </motion.div>
          
          {change !== undefined && (
            <motion.div 
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + 0.2 }}
              className={cn(
                "flex items-center gap-0.5 sm:gap-1 text-xs sm:text-sm font-semibold px-2 sm:px-3 py-1 sm:py-1.5 rounded-full shadow-sm",
                change >= 0 
                  ? "bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-600 border border-emerald-500/20" 
                  : "bg-gradient-to-r from-red-500/20 to-rose-500/10 text-red-600 border border-red-500/20"
              )}
            >
              <motion.div
                animate={{ y: change >= 0 ? [0, -2, 0] : [0, 2, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                {change >= 0 ? (
                  <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                ) : (
                  <TrendingDown className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                )}
              </motion.div>
              <span>{Math.abs(change)}%</span>
            </motion.div>
          )}
        </div>
        
        <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-1 sm:mb-2 flex items-center gap-1.5">
          {title}
          <Sparkles className="w-3 h-3 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </h3>
        
        <motion.p 
          className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold text-foreground truncate bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.1 }}
        >
          {value}
        </motion.p>
        
        {changeLabel && (
          <motion.p 
            className="text-[10px] sm:text-xs text-muted-foreground mt-2 sm:mt-3 flex items-center gap-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.3 }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 animate-pulse" />
            {changeLabel}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
