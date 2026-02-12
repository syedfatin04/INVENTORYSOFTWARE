export interface Permission {
  path: string;
  roles: ('admin' | 'manager' | 'accountant' | 'staff')[];
}

export const PAGE_PERMISSIONS: Permission[] = [
  // Admin only pages
  { path: '/settings', roles: ['admin'] },
  { path: '/roles', roles: ['admin'] },
  { path: '/financial-periods', roles: ['admin'] },
  { path: '/multi-company', roles: ['admin'] },
  
  // Admin + Manager pages
  { path: '/hrm', roles: ['admin', 'manager'] },
  { path: '/staff', roles: ['admin', 'manager'] },
  { path: '/attendance', roles: ['admin', 'manager'] },
  { path: '/routes', roles: ['admin', 'manager'] },
  { path: '/warehouses', roles: ['admin', 'manager'] },
  { path: '/damaged-expired', roles: ['admin', 'manager'] },
  
  // Admin + Manager + Accountant pages
  { path: '/', roles: ['admin', 'manager', 'accountant'] },
  { path: '/invoices', roles: ['admin', 'manager', 'accountant'] },
  { path: '/quotations', roles: ['admin', 'manager', 'accountant'] },
  { path: '/income', roles: ['admin', 'manager', 'accountant'] },
  { path: '/expenses', roles: ['admin', 'manager', 'accountant'] },
  { path: '/petty-cash', roles: ['admin', 'manager', 'accountant'] },
  { path: '/pnl', roles: ['admin', 'manager', 'accountant'] },
  { path: '/reports', roles: ['admin', 'manager', 'accountant'] },
  { path: '/sales-orders', roles: ['admin', 'manager', 'accountant'] },
  { path: '/purchase-orders', roles: ['admin', 'manager', 'accountant'] },
  { path: '/purchase-invoices', roles: ['admin', 'manager', 'accountant'] },
  { path: '/purchase-returns', roles: ['admin', 'manager', 'accountant'] },
  { path: '/suppliers', roles: ['admin', 'manager', 'accountant'] },
  { path: '/grn', roles: ['admin', 'manager', 'accountant'] },
  { path: '/ledger', roles: ['admin', 'manager', 'accountant'] },
  { path: '/bank-cash', roles: ['admin', 'manager', 'accountant'] },
  { path: '/tax-reports', roles: ['admin', 'manager', 'accountant'] },
  { path: '/payments', roles: ['admin', 'manager', 'accountant'] },
  { path: '/payment-reminders', roles: ['admin', 'manager', 'accountant'] },
  { path: '/overdue-alerts', roles: ['admin', 'manager', 'accountant'] },
  { path: '/party-outstanding', roles: ['admin', 'manager', 'accountant'] },
  { path: '/expense-reports', roles: ['admin', 'manager', 'accountant'] },
  { path: '/invoice-profit', roles: ['admin', 'manager', 'accountant'] },
  { path: '/party-rates', roles: ['admin', 'manager', 'accountant'] },
  { path: '/payment-terms', roles: ['admin', 'manager', 'accountant'] },
  { path: '/communications', roles: ['admin', 'manager', 'accountant'] },
  { path: '/import-purchases', roles: ['admin', 'manager', 'accountant'] },
  { path: '/dispatch-tracking', roles: ['admin', 'manager', 'accountant'] },
  { path: '/backorders', roles: ['admin', 'manager', 'accountant'] },
  
  // All roles can access
  { path: '/inventory', roles: ['admin', 'manager', 'accountant', 'staff'] },
  { path: '/customers', roles: ['admin', 'manager', 'accountant', 'staff'] },
  { path: '/hsn-sac', roles: ['admin', 'manager', 'accountant', 'staff'] },
];

export function hasPermission(userRole: string, path: string): boolean {
  const permission = PAGE_PERMISSIONS.find(p => p.path === path);
  if (!permission) return false;
  return permission.roles.includes(userRole as any);
}

export function getAccessiblePages(userRole: string) {
  return PAGE_PERMISSIONS.filter(p => p.roles.includes(userRole as any));
}
