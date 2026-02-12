import { useState, useEffect, useCallback, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import {
  LayoutDashboard,
  FileText,
  Package,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Users,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Warehouse,
  Building2,
  CreditCard,
  Menu,
  X,
  UserCheck,
  Calendar,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface NavItem {
  title: string;
  href?: string;
  icon: React.ElementType;
  children?: { title: string; href: string }[];
}

const navItems: NavItem[] = [
  { title: 'Dashboard', href: '/', icon: LayoutDashboard },
  { title: 'Invoicing', href: '/invoices', icon: FileText },
  {
    title: 'Inventory',
    icon: Package,
    children: [
      { title: 'Stock Management', href: '/inventory' },
      { title: 'Warehouses', href: '/warehouses' },
    ],
  },
  { title: 'Quotations', href: '/quotations', icon: FileText },
  { title: 'Income', href: '/income', icon: TrendingUp },
  { title: 'Expenses', href: '/expenses', icon: TrendingDown },
  { title: 'Petty Cash', href: '/petty-cash', icon: CreditCard },
  { title: 'P&L Report', href: '/pnl', icon: BarChart3 },
  { title: 'Reports', href: '/reports', icon: BarChart3 },
  { title: 'Sales Orders', href: '/sales-orders', icon: Receipt },
 
  {
    title: 'Purchase',
    icon: Warehouse,
    children: [
      { title: 'Purchase Orders', href: '/purchase-orders' },
      { title: 'Purchase Invoices', href: '/purchase-invoices' },
      { title: 'Purchase Returns', href: '/purchase-returns' },
      { title: 'Suppliers', href: '/suppliers' },
    ],
  },
  { title: 'Customers', href: '/customers', icon: Users },
  {
    title: 'Staff',
    icon: UserCheck,
    children: [
      { title: 'Staff Management', href: '/staff' },
    ],
  },
];

  export function AppSidebar() {
    const { user } = useAuth();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [expandedItems, setExpandedItems] = useState<string[]>(() => {
      const saved = localStorage.getItem('sidebar_expanded_items');
      return saved ? JSON.parse(saved) : [];
    });
    const location = useLocation();

    // Filter navigation items based on user permissions
    const filteredNavItems = useMemo(() => {
      if (!user) return navItems;
      
      return navItems.filter(item => {
        if (item.href) {
          return hasPermission(user.role, item.href);
        }
        if (item.children) {
          return item.children.some(child => hasPermission(user.role, child.href));
        }
        return false;
      }).map(item => {
        if (item.children) {
          return {
            ...item,
            children: item.children.filter(child => hasPermission(user.role, child.href))
          };
        }
        return item;
      });
    }, [user]);

    // Persist expanded items with debouncing
    useEffect(() => {
      const timeoutId = setTimeout(() => {
        localStorage.setItem('sidebar_expanded_items', JSON.stringify(expandedItems));
      }, 300); // Increased debounce time
      return () => clearTimeout(timeoutId);
    }, [expandedItems]);

    // Remove automatic expansion - let users control it manually
    // useEffect(() => {
    //   const currentPath = location.pathname;
    //   const activeParent = navItems.find(item => 
    //     item.children?.some(child => child.href === currentPath)
    //   );

    //   if (activeParent && !expandedItems.includes(activeParent.title)) {
    //     setExpandedItems(prev => [...prev, activeParent.title]);
    //   }
    // }, [location.pathname]);

    const toggleExpanded = useCallback((title: string) => {
      setExpandedItems(prev =>
        prev.includes(title)
          ? prev.filter(t => t !== title)
          : [...prev, title]
      );
    }, []);

  const isActive = useCallback((href?: string) => href && location.pathname === href, [location.pathname]);
  const isChildActive = useCallback((children?: { href: string }[]) =>
    children?.some(child => location.pathname === child.href), [location.pathname]
  );

  // Prevent any form submission from sidebar interactions
  const handleSidebarClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const SidebarContent = () => (
    <div className="flex flex-col h-full relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-600/5 via-transparent to-cyan-600/5 pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-cyan-500/10 to-transparent rounded-full blur-2xl pointer-events-none" />
      
      <div className={cn(
        "flex items-center gap-3 px-4 py-6 border-b border-sidebar-border/50 relative z-10",
        collapsed && "justify-center px-2"
      )}>
        <motion.div 
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 flex items-center justify-center shadow-lg shadow-blue-500/30"
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
          animate={{ 
            boxShadow: ['0 10px 15px -3px rgba(59, 130, 246, 0.3)', '0 10px 25px -3px rgba(6, 182, 212, 0.4)', '0 10px 15px -3px rgba(59, 130, 246, 0.3)']
          }}
          transition={{ 
            boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut" }
          }}
        >
          <Building2 className="w-6 h-6 text-white" />
        </motion.div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="overflow-hidden"
            >
              <h1 className="text-lg font-bold text-sidebar-foreground whitespace-nowrap bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
                SAQR
              </h1>
              <p className="text-xs text-sidebar-foreground/60 whitespace-nowrap">
                Business Management
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2 scrollbar-hide relative z-10">
        <ul className="space-y-1">
          {filteredNavItems.map((item, index) => (
            <motion.li 
              key={item.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              {item.children ? (
                <div>
                  <motion.button
                    onClick={() => toggleExpanded(item.title)}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sidebar-foreground/80 hover:bg-gradient-to-r hover:from-sidebar-accent hover:to-sidebar-accent/50 hover:text-sidebar-foreground transition-all duration-300 group",
                      isChildActive(item.children) && "bg-gradient-to-r from-sidebar-accent to-sidebar-accent/50 text-sidebar-foreground",
                      collapsed && "justify-center"
                    )}
                  >
                    <motion.div
                      whileHover={{ rotate: 10, scale: 1.1 }}
                      className={cn(
                        "p-1.5 rounded-lg transition-all duration-300",
                        isChildActive(item.children) 
                          ? "bg-gradient-to-br from-blue-500/20 to-cyan-500/20" 
                          : "group-hover:bg-gradient-to-br group-hover:from-blue-500/10 group-hover:to-cyan-500/10"
                      )}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                    </motion.div>
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left text-sm font-medium">
                          {item.title}
                        </span>
                        <motion.div
                          animate={{ rotate: expandedItems.includes(item.title) ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </motion.div>
                      </>
                    )}
                  </motion.button>
                  <AnimatePresence>
                    {!collapsed && expandedItems.includes(item.title) && (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden ml-4 mt-1 space-y-1 border-l-2 border-gradient-to-b from-blue-500/30 via-cyan-500/30 to-teal-500/30 pl-3"
                        style={{ borderImage: 'linear-gradient(to bottom, rgba(59,130,246,0.3), rgba(6,182,212,0.3), rgba(20,184,166,0.3)) 1' }}
                      >
                        {item.children.map((child, childIndex) => (
                          <motion.li 
                            key={child.href}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: childIndex * 0.05 }}
                          >
                            <NavLink
                              to={child.href}
                              onClick={(e) => {
                                // Only close mobile menu if it's open
                                if (mobileOpen) {
                                  setMobileOpen(false);
                                }
                              }}
                              className={({ isActive }) =>
                                cn(
                                  "block px-3 py-2 rounded-lg text-sm transition-all duration-300 relative overflow-hidden group",
                                  isActive
                                    ? "bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 text-white font-medium shadow-lg shadow-blue-500/25"
                                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground hover:pl-4"
                                )
                              }
                            >
                              {child.title}
                            </NavLink>
                          </motion.li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <NavLink
                  to={item.href!}
                  onClick={(e) => {
                    // Only close mobile menu if it's open
                    if (mobileOpen) {
                      setMobileOpen(false);
                    }
                  }}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group relative overflow-hidden",
                      isActive
                        ? "bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 text-white font-medium shadow-lg shadow-blue-500/30"
                        : "text-sidebar-foreground/80 hover:bg-gradient-to-r hover:from-sidebar-accent hover:to-sidebar-accent/50 hover:text-sidebar-foreground",
                      collapsed && "justify-center"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 opacity-0"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0, 0.3, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      )}
                      <motion.div
                        whileHover={{ rotate: 10, scale: 1.1 }}
                        className={cn(
                          "p-1.5 rounded-lg transition-all duration-300 relative z-10",
                          isActive 
                            ? "bg-white/20" 
                            : "group-hover:bg-gradient-to-br group-hover:from-blue-500/10 group-hover:to-cyan-500/10"
                        )}
                      >
                        <item.icon className="w-5 h-5 flex-shrink-0" />
                      </motion.div>
                      {!collapsed && (
                        <span className="text-sm font-medium relative z-10">{item.title}</span>
                      )}
                    </>
                  )}
                </NavLink>
              )}
            </motion.li>
          ))}
        </ul>
      </nav>

      <div className="hidden lg:block p-4 border-t border-sidebar-border/50 relative z-10">
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className="w-full text-sidebar-foreground/80 hover:bg-gradient-to-r hover:from-sidebar-accent hover:to-sidebar-accent/50 hover:text-sidebar-foreground rounded-xl transition-all duration-300"
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <>
                <ChevronLeft className="w-5 h-5 mr-2" />
                Collapse
              </>
            )}
          </Button>
        </motion.div>
      </div>
    </div>
  );

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-card shadow-lg"
      >
        <Menu className="w-5 h-5" />
      </Button>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="lg:hidden fixed left-0 top-0 bottom-0 w-72 bg-sidebar z-50 shadow-2xl"
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-sidebar-foreground"
            >
              <X className="w-5 h-5" />
            </Button>
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 80 : 280 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="hidden lg:block fixed left-0 top-0 bottom-0 bg-sidebar z-40 shadow-xl"
      >
        <SidebarContent />
      </motion.aside>

      <motion.div
        initial={false}
        animate={{ width: collapsed ? 80 : 280 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="hidden lg:block flex-shrink-0"
      />
    </>
  );
}
