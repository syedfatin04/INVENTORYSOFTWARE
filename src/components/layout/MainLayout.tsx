import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AppSidebar } from './AppSidebar';
import { Bell, Search, User, LogOut, Shield, Briefcase, Calculator, UserCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MainLayoutProps {
  children: ReactNode;
}

const roleIcons = {
  admin: Shield,
  manager: Briefcase,
  accountant: Calculator,
  staff: UserCircle,
};

const roleColors = {
  admin: 'from-red-500 to-orange-500',
  manager: 'from-blue-500 to-cyan-500',
  accountant: 'from-green-500 to-emerald-500',
  staff: 'from-purple-500 to-pink-500',
};

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

export function MainLayout({ children }: MainLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const Icon = user ? roleIcons[user.role] : User;
  const colorClass = user ? roleColors[user.role] : 'from-primary to-info';

  return (
    <div className="flex min-h-screen w-full bg-background relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-500/5 via-cyan-500/5 to-transparent rounded-full blur-3xl animate-blob" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-emerald-500/5 via-teal-500/5 to-transparent rounded-full blur-3xl animate-blob" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-violet-500/3 via-purple-500/3 to-pink-500/3 rounded-full blur-3xl animate-blob" style={{ animationDelay: '4s' }} />
      </div>
      
      <AppSidebar />
      
      <div className="flex-1 flex flex-col min-h-screen w-full relative z-10">
        <motion.header 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="sticky top-0 z-30 h-14 sm:h-16 bg-card/70 backdrop-blur-2xl border-b border-border/50 flex items-center justify-between px-3 sm:px-4 lg:px-8 shadow-sm"
        >
          <div className="flex items-center gap-2 sm:gap-4 flex-1 ml-12 lg:ml-0">
            <motion.div 
              className="relative hidden sm:block max-w-md flex-1"
              whileFocus={{ scale: 1.02 }}
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search anything..."
                className="pl-10 bg-secondary/30 border-transparent focus:border-blue-500/30 focus:bg-secondary/50 focus:shadow-lg focus:shadow-blue-500/10 transition-all duration-300 rounded-xl"
              />
            </motion.div>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button variant="ghost" size="icon" className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-xl hover:bg-blue-500/10 transition-colors">
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                <motion.span 
                  className="absolute top-1 right-1 w-2.5 h-2.5 bg-gradient-to-r from-red-500 to-rose-500 rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                type="button"
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-2 h-9 px-3 rounded-xl hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-600 transition-all duration-300"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden lg:inline">Logout</span>
              </Button>
            </motion.div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 sm:h-10 sm:w-10 p-0">
                    <motion.div 
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center shadow-lg`}
                      whileHover={{ rotate: 5 }}
                    >
                      <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white" />
                    </motion.div>
                  </Button>
                </motion.div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl border-border/50 shadow-xl">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="font-semibold flex items-center gap-1.5">
                      {user?.name || 'User'}
                      <Sparkles className="w-3 h-3 text-amber-500" />
                    </span>
                    <span className="text-xs text-muted-foreground">{user?.email}</span>
                    <span className="text-xs text-muted-foreground capitalize mt-1 flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${colorClass}`} />
                      {user?.role} • {user?.department}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/settings')} className="rounded-lg cursor-pointer">
                  <User className="w-4 h-4 mr-2" />
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive rounded-lg cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </motion.header>

        <main className="flex-1 p-3 sm:p-4 lg:p-6 xl:p-8 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
