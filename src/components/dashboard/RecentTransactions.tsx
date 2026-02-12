import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { getTransactions, formatCurrency, formatDate } from '@/lib/localStorage';
import { cn } from '@/lib/utils';

export function RecentTransactions() {
  const transactions = getTransactions()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-3">
      {transactions.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">No transactions yet</p>
      ) : (
        transactions.map((transaction, index) => (
          <motion.div
            key={transaction.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="flex items-center gap-4 p-4 bg-secondary/30 rounded-xl hover:bg-secondary/50 transition-colors"
          >
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center",
              transaction.type === 'income' 
                ? "bg-success/20" 
                : "bg-destructive/20"
            )}>
              {transaction.type === 'income' ? (
                <ArrowUpRight className="w-5 h-5 text-success" />
              ) : (
                <ArrowDownRight className="w-5 h-5 text-destructive" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">
                {transaction.description}
              </p>
              <p className="text-sm text-muted-foreground">
                {transaction.category} • {formatDate(transaction.date)}
              </p>
            </div>
            
            <p className={cn(
              "font-semibold tabular-nums",
              transaction.type === 'income' ? "text-success" : "text-destructive"
            )}>
              {transaction.type === 'income' ? '+' : '-'}
              {formatCurrency(transaction.amount)}
            </p>
          </motion.div>
        ))
      )}
    </div>
  );
}
