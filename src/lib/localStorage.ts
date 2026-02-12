// Local Storage Utility Functions for ERP System

export interface Invoice {
  id: string;
  number: string;
  type: 'sales' | 'proforma' | 'credit_note' | 'debit_note' | 'purchase' | 'purchase_return';
  customer: string;
  customerId?: string;
  supplierId?: string;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  discountType: 'percentage' | 'fixed';
  taxDetails: TaxBreakdown;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'partial';
  paidAmount?: number;
  notes?: string;
  terms?: string;
  currency: string;
  exchangeRate: number;
  templateId?: string;
  linkedInvoiceId?: string;
  isImport?: boolean;
  importDetails?: ImportDetails;
}

export interface ImportDetails {
  billOfEntry?: string;
  portOfEntry?: string;
  customsDuty?: number;
  shippingCharges?: number;
  insuranceCharges?: number;
}

export interface InvoiceItem {
  id: string;
  productId?: string;
  name: string;
  description?: string;
  hsnCode?: string;
  sacCode?: string;
  quantity: number;
  unit: string;
  price: number;
  discount: number;
  discountType: 'percentage' | 'fixed';
  taxType: 'gst' | 'vat' | 'none';
  taxRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  vat: number;
  total: number;
  barcode?: string;
  batchNumber?: string;
  lotNumber?: string;
  expiryDate?: string;
  warehouseId?: string;
}

export interface TaxBreakdown {
  cgst: number;
  sgst: number;
  igst: number;
  vat: number;
  total: number;
}

export interface InventoryItem {
  id: string;
  sku: string;
  barcode?: string;
  qrCode?: string;
  name: string;
  description?: string;
  category: string;
  quantity: number;
  minStock: number;
  maxStock?: number;
  price: number;
  cost: number;
  unit: string;
  hsnCode?: string;
  sacCode?: string;
  taxType: 'gst' | 'vat' | 'none';
  taxRate: number;
  expiryDate?: string;
  batchNumber?: string;
  lotNumber?: string;
  warehouseId: string;
  location: string;
  lastUpdated: string;
  status: 'active' | 'damaged' | 'expired' | 'quarantine';
  batches?: InventoryBatch[];
}

export interface InventoryBatch {
  id: string;
  batchNumber: string;
  lotNumber?: string;
  quantity: number;
  manufacturingDate?: string;
  expiryDate?: string;
  costPrice: number;
  warehouseId: string;
  receivedDate: string;
  status: 'active' | 'damaged' | 'expired' | 'quarantine';
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone?: string;
  email?: string;
  manager?: string;
  isDefault: boolean;
  isActive: boolean;
}

export interface StockTransfer {
  id: string;
  transferNumber: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  date: string;
  items: StockTransferItem[];
  status: 'pending' | 'in_transit' | 'completed' | 'cancelled';
  notes?: string;
  createdBy?: string;
}

export interface StockTransferItem {
  productId: string;
  productName: string;
  batchNumber?: string;
  quantity: number;
  unit: string;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'petty_cash';
  category: string;
  amount: number;
  date: string;
  description: string;
  paymentMethod: string;
  reference?: string;
  status: 'completed' | 'pending' | 'cancelled';
  accountId?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  gstin?: string;
  vatNumber?: string;
  type: 'retail' | 'wholesale';
  creditLimit: number;
  outstanding: number;
  createdAt: string;
  pricingTier?: string;
  customPrices?: CustomerPrice[];
  paymentTermsId?: string;
  communicationHistory?: CommunicationLog[];
}

export interface CustomerPrice {
  productId: string;
  price: number;
}

export interface CommunicationLog {
  id: string;
  date: string;
  type: 'email' | 'phone' | 'meeting' | 'note';
  subject: string;
  content: string;
  createdBy?: string;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  state?: string;
  country?: string;
  gstin?: string;
  vatNumber?: string;
  outstanding: number;
  advanceBalance: number;
  createdAt: string;
  paymentTermsId?: string;
  productPrices?: SupplierProductPrice[];
  communicationHistory?: CommunicationLog[];
}

export interface SupplierProductPrice {
  productId: string;
  price: number;
  minQuantity?: number;
  lastUpdated: string;
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  customer: string;
  customerId: string;
  date: string;
  deliveryDate: string;
  items: SalesOrderItem[];
  total: number;
  status: 'draft' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'partial';
  packingStatus: 'not_started' | 'in_progress' | 'completed';
  dispatchDetails?: DispatchDetails;
  profit?: number;
  isBackorder?: boolean;
  parentOrderId?: string;
}

export interface SalesOrderItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  fulfilledQuantity: number;
  price: number;
  cost: number;
  total: number;
  batchNumber?: string;
  warehouseId?: string;
}

export interface DispatchDetails {
  dispatchDate?: string;
  vehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  trackingNumber?: string;
  courierName?: string;
  estimatedDelivery?: string;
  actualDelivery?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface DeliveryChallan {
  id: string;
  challanNumber: string;
  salesOrderId?: string;
  customer: string;
  date: string;
  deliveryAddress: string;
  items: { name: string; quantity: number; unit: string }[];
  vehicleNumber?: string;
  driverName?: string;
  status: 'pending' | 'dispatched' | 'delivered';
}

export interface BankAccount {
  id: string;
  name: string;
  type: 'bank' | 'cash' | 'wallet';
  accountNumber?: string;
  balance: number;
  currency: string;
}

export interface HSNCode {
  id: string;
  code: string;
  description: string;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
}

export interface SACCode {
  id: string;
  code: string;
  description: string;
  gstRate: number;
}

export interface InvoiceTemplate {
  id: string;
  name: string;
  isDefault: boolean;
  logo?: string;
  primaryColor: string;
  secondaryColor: string;
  showLogo: boolean;
  showWatermark: boolean;
  headerText?: string;
  footerText?: string;
  termsAndConditions?: string;
  bankDetails?: string;
}

export interface CompanySettings {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  gstin?: string;
  vatNumber?: string;
  logo?: string;
  website?: string;
  bankName?: string;
  bankAccount?: string;
  bankIfsc?: string;
  upiId?: string;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  exchangeRate: number;
}

export interface PaymentTerm {
  id: string;
  name: string;
  days: number;
  discountPercent?: number;
  discountDays?: number;
  description?: string;
  isDefault?: boolean;
}

export interface Payment {
  id: string;
  type: 'receipt' | 'payment';
  partyType: 'customer' | 'supplier';
  partyId: string;
  partyName: string;
  date: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  invoiceId?: string;
  invoiceNumber?: string;
  isAdvance: boolean;
  notes?: string;
  status: 'completed' | 'pending' | 'cancelled';
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplierName: string;
  date: string;
  expectedDate: string;
  items: PurchaseOrderItem[];
  total: number;
  status: 'draft' | 'sent' | 'confirmed' | 'partial' | 'received' | 'cancelled';
  isImport: boolean;
  importDetails?: ImportDetails;
}

export interface PurchaseOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  receivedQuantity: number;
  price: number;
  total: number;
}

export interface JournalEntry {
  id: string;
  entryNumber: string;
  date: string;
  description: string;
  reference?: string;
  entries: JournalLine[];
  status: 'draft' | 'posted' | 'reversed';
  createdBy?: string;
  postedDate?: string;
  reversedEntryId?: string;
}

export interface JournalLine {
  id: string;
  accountCode: string;
  accountName: string;
  description?: string;
  debit: number;
  credit: number;
}

export interface ChartOfAccount {
  id: string;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  subType?: string;
  parentId?: string;
  balance: number;
  isActive: boolean;
}

export interface BankReconciliation {
  id: string;
  accountId: string;
  accountName: string;
  statementDate: string;
  statementBalance: number;
  bookBalance: number;
  reconciledBalance: number;
  status: 'draft' | 'in_progress' | 'completed';
  items: ReconciliationItem[];
  adjustments: ReconciliationAdjustment[];
  createdDate: string;
  completedDate?: string;
}

export interface ReconciliationItem {
  id: string;
  transactionId: string;
  date: string;
  description: string;
  amount: number;
  type: 'debit' | 'credit';
  isReconciled: boolean;
  statementRef?: string;
}

export interface ReconciliationAdjustment {
  id: string;
  type: 'bank_charge' | 'interest' | 'error' | 'other';
  description: string;
  amount: number;
  isDebit: boolean;
}

export interface FinancialPeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'open' | 'closed' | 'locked';
  closedDate?: string;
  closedBy?: string;
  yearEnd: boolean;
}

export interface Refund {
  id: string;
  refundNumber: string;
  type: 'customer' | 'supplier';
  partyId: string;
  partyName: string;
  originalInvoiceId?: string;
  originalInvoiceNumber?: string;
  date: string;
  amount: number;
  reason: string;
  status: 'pending' | 'approved' | 'processed' | 'rejected';
  paymentMethod?: string;
  reference?: string;
  approvedBy?: string;
  processedDate?: string;
  notes?: string;
}

export interface Company {
  id: string;
  name: string;
  code: string;
  address: string;
  email: string;
  phone: string;
  gstin?: string;
  vatNumber?: string;
  currency: string;
  fiscalYearStart: string;
  isActive: boolean;
  isDefault: boolean;
}

export interface CashBookEntry {
  id: string;
  date: string;
  voucherNumber: string;
  type: 'receipt' | 'payment';
  partyName?: string;
  description: string;
  amount: number;
  balance: number;
  reference?: string;
  accountId: string;
}

export interface BankBookEntry {
  id: string;
  date: string;
  voucherNumber: string;
  type: 'deposit' | 'withdrawal' | 'transfer' | 'charge' | 'interest';
  partyName?: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  reference?: string;
  accountId: string;
  chequeNumber?: string;
  clearanceDate?: string;
  isCleared: boolean;
}

export interface StockMovement {
  id: string;
  type: 'in' | 'out' | 'adjustment' | 'transfer' | 'damage' | 'expiry';
  productId: string;
  productName: string;
  quantity: number;
  batchNumber?: string;
  warehouseId: string;
  date: string;
  reference?: string;
  reason?: string;
  sourceDocument?: string;
  createdBy?: string;
}

export interface DeliverySchedule {
  id: string;
  scheduleNumber: string;
  salesOrderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  scheduledDate: string;
  scheduledTime?: string;
  deliveryAddress: string;
  vehicleId?: string;
  driverId?: string;
  driverName?: string;
  status: 'scheduled' | 'in_transit' | 'delivered' | 'failed' | 'rescheduled';
  podSignature?: string;
  podPhoto?: string;
  podNotes?: string;
  deliveredAt?: string;
  temperatureLog?: TemperatureReading[];
}

export interface TemperatureReading {
  timestamp: string;
  temperature: number;
  location?: string;
}

export interface Vehicle {
  id: string;
  number: string;
  type: 'truck' | 'van' | 'bike' | 'car';
  capacity: number;
  capacityUnit: string;
  isRefrigerated: boolean;
  status: 'available' | 'in_use' | 'maintenance';
  assignedDriverId?: string;
}

export interface FuelExpense {
  id: string;
  vehicleId: string;
  vehicleNumber: string;
  date: string;
  fuelType: 'petrol' | 'diesel' | 'cng' | 'electric';
  quantity: number;
  rate: number;
  amount: number;
  odometer: number;
  station?: string;
  receiptNumber?: string;
  driverId?: string;
}

export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  joiningDate: string;
  salary: number;
  salaryType: 'monthly' | 'hourly' | 'daily';
  bankAccount?: string;
  bankName?: string;
  ifscCode?: string;
  status: 'active' | 'inactive' | 'terminated';
  roleId?: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'half_day' | 'leave' | 'holiday';
  hoursWorked?: number;
  overtime?: number;
  notes?: string;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  isNightShift: boolean;
  isActive: boolean;
}

export interface Leave {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'casual' | 'sick' | 'annual' | 'unpaid' | 'maternity' | 'paternity';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedDate?: string;
}

export interface Payroll {
  id: string;
  employeeId: string;
  employeeName: string;
  month: string;
  year: number;
  basicSalary: number;
  overtime: number;
  overtimeAmount: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  status: 'draft' | 'processed' | 'paid';
  paidDate?: string;
  paymentMethod?: string;
}

export interface ExpenseClaim {
  id: string;
  claimNumber: string;
  employeeId: string;
  employeeName: string;
  date: string;
  category: string;
  amount: number;
  description: string;
  receiptUrl?: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  approvedBy?: string;
  approvedDate?: string;
  paidDate?: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  isActive: boolean;
}

export interface PaymentReminder {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  dueDate: string;
  amount: number;
  reminderDate: string;
  sentDate?: string;
  status: 'pending' | 'sent' | 'acknowledged';
  reminderType: 'email' | 'sms' | 'both';
  notes?: string;
}

// Storage Keys
const STORAGE_KEYS = {
  INVOICES: 'erp_invoices',
  INVENTORY: 'erp_inventory',
  TRANSACTIONS: 'erp_transactions',
  CUSTOMERS: 'erp_customers',
  SUPPLIERS: 'erp_suppliers',
  SETTINGS: 'erp_settings',
  SALES_ORDERS: 'erp_sales_orders',
  DELIVERY_CHALLANS: 'erp_delivery_challans',
  BANK_ACCOUNTS: 'erp_bank_accounts',
  HSN_CODES: 'erp_hsn_codes',
  SAC_CODES: 'erp_sac_codes',
  INVOICE_TEMPLATES: 'erp_invoice_templates',
  COMPANY_SETTINGS: 'erp_company_settings',
  CURRENCIES: 'erp_currencies',
  WAREHOUSES: 'erp_warehouses',
  STOCK_TRANSFERS: 'erp_stock_transfers',
  PAYMENT_TERMS: 'erp_payment_terms',
  PAYMENTS: 'erp_payments',
  PURCHASE_ORDERS: 'erp_purchase_orders',
  JOURNAL_ENTRIES: 'erp_journal_entries',
  CHART_OF_ACCOUNTS: 'erp_chart_of_accounts',
  BANK_RECONCILIATIONS: 'erp_bank_reconciliations',
  FINANCIAL_PERIODS: 'erp_financial_periods',
  REFUNDS: 'erp_refunds',
  COMPANIES: 'erp_companies',
  CASH_BOOK: 'erp_cash_book',
  BANK_BOOK: 'erp_bank_book',
  STOCK_MOVEMENTS: 'erp_stock_movements',
  DELIVERY_SCHEDULES: 'erp_delivery_schedules',
  VEHICLES: 'erp_vehicles',
  FUEL_EXPENSES: 'erp_fuel_expenses',
  EMPLOYEES: 'erp_employees',
  ATTENDANCE: 'erp_attendance',
  SHIFTS: 'erp_shifts',
  LEAVES: 'erp_leaves',
  PAYROLL: 'erp_payroll',
  EXPENSE_CLAIMS: 'erp_expense_claims',
  ROLES: 'erp_roles',
  PAYMENT_REMINDERS: 'erp_payment_reminders',
};

// Generic storage functions
function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

// Invoice functions
export function getInvoices(): Invoice[] {
  return getFromStorage<Invoice[]>(STORAGE_KEYS.INVOICES, []);
}

export function saveInvoice(invoice: Invoice): void {
  const invoices = getInvoices();
  const index = invoices.findIndex(i => i.id === invoice.id);
  if (index >= 0) {
    invoices[index] = invoice;
  } else {
    invoices.push(invoice);
  }
  saveToStorage(STORAGE_KEYS.INVOICES, invoices);
}

export function deleteInvoice(id: string): void {
  const invoices = getInvoices().filter(i => i.id !== id);
  saveToStorage(STORAGE_KEYS.INVOICES, invoices);
}

// Inventory functions
export function getInventory(): InventoryItem[] {
  return getFromStorage<InventoryItem[]>(STORAGE_KEYS.INVENTORY, []);
}

export function saveInventoryItem(item: InventoryItem): void {
  const inventory = getInventory();
  const index = inventory.findIndex(i => i.id === item.id);
  if (index >= 0) {
    inventory[index] = item;
  } else {
    inventory.push(item);
  }
  saveToStorage(STORAGE_KEYS.INVENTORY, inventory);
}

export function deleteInventoryItem(id: string): void {
  const inventory = getInventory().filter(i => i.id !== id);
  saveToStorage(STORAGE_KEYS.INVENTORY, inventory);
}

export function getInventoryByBarcode(barcode: string): InventoryItem | undefined {
  return getInventory().find(i => i.barcode === barcode);
}

export function getInventoryByWarehouse(warehouseId: string): InventoryItem[] {
  return getInventory().filter(i => i.warehouseId === warehouseId);
}

export function updateInventoryQuantity(productId: string, quantity: number, warehouseId?: string): void {
  const inventory = getInventory();
  const index = inventory.findIndex(i => i.id === productId && (!warehouseId || i.warehouseId === warehouseId));
  if (index >= 0) {
    inventory[index].quantity += quantity;
    inventory[index].lastUpdated = new Date().toISOString();
    saveToStorage(STORAGE_KEYS.INVENTORY, inventory);
  }
}

// FIFO/FEFO functions
export function getStockFIFO(productId: string, warehouseId?: string): InventoryBatch[] {
  const item = getInventory().find(i => i.id === productId && (!warehouseId || i.warehouseId === warehouseId));
  if (!item?.batches) return [];
  return [...item.batches].sort((a, b) => new Date(a.receivedDate).getTime() - new Date(b.receivedDate).getTime());
}

export function getStockFEFO(productId: string, warehouseId?: string): InventoryBatch[] {
  const item = getInventory().find(i => i.id === productId && (!warehouseId || i.warehouseId === warehouseId));
  if (!item?.batches) return [];
  return [...item.batches]
    .filter(b => b.expiryDate)
    .sort((a, b) => new Date(a.expiryDate!).getTime() - new Date(b.expiryDate!).getTime());
}

// Warehouse functions
export function getWarehouses(): Warehouse[] {
  return getFromStorage<Warehouse[]>(STORAGE_KEYS.WAREHOUSES, []);
}

export function saveWarehouse(warehouse: Warehouse): void {
  const warehouses = getWarehouses();
  const index = warehouses.findIndex(w => w.id === warehouse.id);
  if (index >= 0) {
    warehouses[index] = warehouse;
  } else {
    warehouses.push(warehouse);
  }
  saveToStorage(STORAGE_KEYS.WAREHOUSES, warehouses);
}

export function deleteWarehouse(id: string): void {
  const warehouses = getWarehouses().filter(w => w.id !== id);
  saveToStorage(STORAGE_KEYS.WAREHOUSES, warehouses);
}

// Stock Transfer functions
export function getStockTransfers(): StockTransfer[] {
  return getFromStorage<StockTransfer[]>(STORAGE_KEYS.STOCK_TRANSFERS, []);
}

export function saveStockTransfer(transfer: StockTransfer): void {
  const transfers = getStockTransfers();
  const index = transfers.findIndex(t => t.id === transfer.id);
  if (index >= 0) {
    transfers[index] = transfer;
  } else {
    transfers.push(transfer);
  }
  saveToStorage(STORAGE_KEYS.STOCK_TRANSFERS, transfers);
}

export function processStockTransfer(transferId: string): void {
  const transfers = getStockTransfers();
  const transfer = transfers.find(t => t.id === transferId);
  if (!transfer || transfer.status === 'completed') return;

  const inventory = getInventory();
  transfer.items.forEach(item => {
    const fromIdx = inventory.findIndex(i => i.id === item.productId && i.warehouseId === transfer.fromWarehouseId);
    const toIdx = inventory.findIndex(i => i.id === item.productId && i.warehouseId === transfer.toWarehouseId);
    
    if (fromIdx >= 0) {
      inventory[fromIdx].quantity -= item.quantity;
    }
    if (toIdx >= 0) {
      inventory[toIdx].quantity += item.quantity;
    }
  });
  
  transfer.status = 'completed';
  saveToStorage(STORAGE_KEYS.STOCK_TRANSFERS, transfers);
  saveToStorage(STORAGE_KEYS.INVENTORY, inventory);
}

// Transaction functions
export function getTransactions(): Transaction[] {
  return getFromStorage<Transaction[]>(STORAGE_KEYS.TRANSACTIONS, []);
}

export function saveTransaction(transaction: Transaction): void {
  const transactions = getTransactions();
  const index = transactions.findIndex(t => t.id === transaction.id);
  if (index >= 0) {
    transactions[index] = transaction;
  } else {
    transactions.push(transaction);
  }
  saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
}

export function deleteTransaction(id: string): void {
  const transactions = getTransactions().filter(t => t.id !== id);
  saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
}

// Customer functions
export function getCustomers(): Customer[] {
  return getFromStorage<Customer[]>(STORAGE_KEYS.CUSTOMERS, []);
}

export function saveCustomer(customer: Customer): void {
  const customers = getCustomers();
  const index = customers.findIndex(c => c.id === customer.id);
  if (index >= 0) {
    customers[index] = customer;
  } else {
    customers.push(customer);
  }
  saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
}

export function deleteCustomer(id: string): void {
  const customers = getCustomers().filter(c => c.id !== id);
  saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
}

export function getCustomerPrice(customerId: string, productId: string): number | undefined {
  const customer = getCustomers().find(c => c.id === customerId);
  if (customer?.customPrices) {
    const customPrice = customer.customPrices.find(p => p.productId === productId);
    return customPrice?.price;
  }
  return undefined;
}

export function addCommunicationLog(customerId: string, log: CommunicationLog): void {
  const customers = getCustomers();
  const index = customers.findIndex(c => c.id === customerId);
  if (index >= 0) {
    if (!customers[index].communicationHistory) {
      customers[index].communicationHistory = [];
    }
    customers[index].communicationHistory!.push(log);
    saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
  }
}

export function getCustomerPurchaseTrends(customerId: string) {
  const invoices = getInvoices().filter(i => i.customerId === customerId && i.type === 'sales');
  const orders = getSalesOrders().filter(o => o.customerId === customerId);
  
  const monthlyData: { [key: string]: number } = {};
  invoices.forEach(inv => {
    const month = inv.date.substring(0, 7);
    monthlyData[month] = (monthlyData[month] || 0) + inv.total;
  });
  
  const productFrequency: { [key: string]: number } = {};
  orders.forEach(order => {
    order.items.forEach(item => {
      productFrequency[item.name] = (productFrequency[item.name] || 0) + item.quantity;
    });
  });
  
  return {
    totalPurchases: invoices.reduce((sum, i) => sum + i.total, 0),
    orderCount: orders.length,
    averageOrderValue: orders.length > 0 ? orders.reduce((sum, o) => sum + o.total, 0) / orders.length : 0,
    monthlyTrend: Object.entries(monthlyData).map(([month, amount]) => ({ month, amount })),
    topProducts: Object.entries(productFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, quantity]) => ({ name, quantity })),
  };
}

// Supplier functions
export function getSuppliers(): Supplier[] {
  return getFromStorage<Supplier[]>(STORAGE_KEYS.SUPPLIERS, []);
}

export function saveSupplier(supplier: Supplier): void {
  const suppliers = getSuppliers();
  const index = suppliers.findIndex(s => s.id === supplier.id);
  if (index >= 0) {
    suppliers[index] = supplier;
  } else {
    suppliers.push(supplier);
  }
  saveToStorage(STORAGE_KEYS.SUPPLIERS, suppliers);
}

export function deleteSupplier(id: string): void {
  const suppliers = getSuppliers().filter(s => s.id !== id);
  saveToStorage(STORAGE_KEYS.SUPPLIERS, suppliers);
}

export function getSupplierProductPrice(supplierId: string, productId: string): number | undefined {
  const supplier = getSuppliers().find(s => s.id === supplierId);
  if (supplier?.productPrices) {
    const price = supplier.productPrices.find(p => p.productId === productId);
    return price?.price;
  }
  return undefined;
}

export function updateSupplierOutstanding(supplierId: string, amount: number): void {
  const suppliers = getSuppliers();
  const index = suppliers.findIndex(s => s.id === supplierId);
  if (index >= 0) {
    suppliers[index].outstanding += amount;
    saveToStorage(STORAGE_KEYS.SUPPLIERS, suppliers);
  }
}

export function updateSupplierAdvance(supplierId: string, amount: number): void {
  const suppliers = getSuppliers();
  const index = suppliers.findIndex(s => s.id === supplierId);
  if (index >= 0) {
    suppliers[index].advanceBalance = (suppliers[index].advanceBalance || 0) + amount;
    saveToStorage(STORAGE_KEYS.SUPPLIERS, suppliers);
  }
}

// Sales Order functions
export function getSalesOrders(): SalesOrder[] {
  return getFromStorage<SalesOrder[]>(STORAGE_KEYS.SALES_ORDERS, []);
}

export function saveSalesOrder(order: SalesOrder): void {
  const orders = getSalesOrders();
  const index = orders.findIndex(o => o.id === order.id);
  if (index >= 0) {
    orders[index] = order;
  } else {
    orders.push(order);
  }
  saveToStorage(STORAGE_KEYS.SALES_ORDERS, orders);
}

export function deleteSalesOrder(id: string): void {
  const orders = getSalesOrders().filter(o => o.id !== id);
  saveToStorage(STORAGE_KEYS.SALES_ORDERS, orders);
}

export function createBackorder(orderId: string): SalesOrder | null {
  const orders = getSalesOrders();
  const order = orders.find(o => o.id === orderId);
  if (!order) return null;

  const unfulfilledItems = order.items.filter(item => item.fulfilledQuantity < item.quantity);
  if (unfulfilledItems.length === 0) return null;

  const backorder: SalesOrder = {
    ...order,
    id: generateId(),
    orderNumber: `BO-${order.orderNumber}`,
    items: unfulfilledItems.map(item => ({
      ...item,
      id: generateId(),
      quantity: item.quantity - item.fulfilledQuantity,
      fulfilledQuantity: 0,
      total: (item.quantity - item.fulfilledQuantity) * item.price,
    })),
    total: unfulfilledItems.reduce((sum, item) => sum + (item.quantity - item.fulfilledQuantity) * item.price, 0),
    status: 'confirmed',
    packingStatus: 'not_started',
    isBackorder: true,
    parentOrderId: order.id,
  };

  saveSalesOrder(backorder);
  return backorder;
}

export function calculateOrderProfit(orderId: string): number {
  const order = getSalesOrders().find(o => o.id === orderId);
  if (!order) return 0;
  
  const revenue = order.items.reduce((sum, item) => sum + item.fulfilledQuantity * item.price, 0);
  const cost = order.items.reduce((sum, item) => sum + item.fulfilledQuantity * item.cost, 0);
  return revenue - cost;
}

// Purchase Order functions
export function getPurchaseOrders(): PurchaseOrder[] {
  return getFromStorage<PurchaseOrder[]>(STORAGE_KEYS.PURCHASE_ORDERS, []);
}

export function savePurchaseOrder(order: PurchaseOrder): void {
  const orders = getPurchaseOrders();
  const index = orders.findIndex(o => o.id === order.id);
  if (index >= 0) {
    orders[index] = order;
  } else {
    orders.push(order);
  }
  saveToStorage(STORAGE_KEYS.PURCHASE_ORDERS, orders);
}

export function deletePurchaseOrder(id: string): void {
  const orders = getPurchaseOrders().filter(o => o.id !== id);
  saveToStorage(STORAGE_KEYS.PURCHASE_ORDERS, orders);
}

// Delivery Challan functions
export function getDeliveryChallans(): DeliveryChallan[] {
  return getFromStorage<DeliveryChallan[]>(STORAGE_KEYS.DELIVERY_CHALLANS, []);
}

export function saveDeliveryChallan(challan: DeliveryChallan): void {
  const challans = getDeliveryChallans();
  const index = challans.findIndex(c => c.id === challan.id);
  if (index >= 0) {
    challans[index] = challan;
  } else {
    challans.push(challan);
  }
  saveToStorage(STORAGE_KEYS.DELIVERY_CHALLANS, challans);
}

// Bank Account functions
export function getBankAccounts(): BankAccount[] {
  return getFromStorage<BankAccount[]>(STORAGE_KEYS.BANK_ACCOUNTS, []);
}

export function saveBankAccount(account: BankAccount): void {
  const accounts = getBankAccounts();
  const index = accounts.findIndex(a => a.id === account.id);
  if (index >= 0) {
    accounts[index] = account;
  } else {
    accounts.push(account);
  }
  saveToStorage(STORAGE_KEYS.BANK_ACCOUNTS, accounts);
}

// Payment Term functions
export function getPaymentTerms(): PaymentTerm[] {
  return getFromStorage<PaymentTerm[]>(STORAGE_KEYS.PAYMENT_TERMS, []);
}

export function savePaymentTerm(term: PaymentTerm): void {
  const terms = getPaymentTerms();
  const index = terms.findIndex(t => t.id === term.id);
  if (index >= 0) {
    terms[index] = term;
  } else {
    terms.push(term);
  }
  saveToStorage(STORAGE_KEYS.PAYMENT_TERMS, terms);
}

export function deletePaymentTerm(id: string): void {
  const terms = getPaymentTerms().filter(t => t.id !== id);
  saveToStorage(STORAGE_KEYS.PAYMENT_TERMS, terms);
}

// Payment/Receipt functions
export function getPayments(): Payment[] {
  return getFromStorage<Payment[]>(STORAGE_KEYS.PAYMENTS, []);
}

export function savePayment(payment: Payment): void {
  const payments = getPayments();
  const index = payments.findIndex(p => p.id === payment.id);
  if (index >= 0) {
    payments[index] = payment;
  } else {
    payments.push(payment);
  }
  saveToStorage(STORAGE_KEYS.PAYMENTS, payments);
  
  if (payment.status === 'completed') {
    if (payment.partyType === 'customer') {
      const customers = getCustomers();
      const idx = customers.findIndex(c => c.id === payment.partyId);
      if (idx >= 0) {
        customers[idx].outstanding -= payment.amount;
        saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
      }
    } else {
      const suppliers = getSuppliers();
      const idx = suppliers.findIndex(s => s.id === payment.partyId);
      if (idx >= 0) {
        if (payment.isAdvance) {
          suppliers[idx].advanceBalance = (suppliers[idx].advanceBalance || 0) + payment.amount;
        } else {
          suppliers[idx].outstanding -= payment.amount;
        }
        saveToStorage(STORAGE_KEYS.SUPPLIERS, suppliers);
      }
    }
  }
}

export function deletePayment(id: string): void {
  const payments = getPayments().filter(p => p.id !== id);
  saveToStorage(STORAGE_KEYS.PAYMENTS, payments);
}

export function getPaymentsByInvoice(invoiceId: string): Payment[] {
  return getPayments().filter(p => p.invoiceId === invoiceId);
}

export function getInvoicePaidAmount(invoiceId: string): number {
  return getPaymentsByInvoice(invoiceId)
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);
}

// HSN Code functions
export function getHSNCodes(): HSNCode[] {
  return getFromStorage<HSNCode[]>(STORAGE_KEYS.HSN_CODES, []);
}

export function saveHSNCode(code: HSNCode): void {
  const codes = getHSNCodes();
  const index = codes.findIndex(c => c.id === code.id);
  if (index >= 0) {
    codes[index] = code;
  } else {
    codes.push(code);
  }
  saveToStorage(STORAGE_KEYS.HSN_CODES, codes);
}

export function deleteHSNCode(id: string): void {
  const codes = getHSNCodes().filter(c => c.id !== id);
  saveToStorage(STORAGE_KEYS.HSN_CODES, codes);
}

// SAC Code functions
export function getSACCodes(): SACCode[] {
  return getFromStorage<SACCode[]>(STORAGE_KEYS.SAC_CODES, []);
}

export function saveSACCode(code: SACCode): void {
  const codes = getSACCodes();
  const index = codes.findIndex(c => c.id === code.id);
  if (index >= 0) {
    codes[index] = code;
  } else {
    codes.push(code);
  }
  saveToStorage(STORAGE_KEYS.SAC_CODES, codes);
}

export function deleteSACCode(id: string): void {
  const codes = getSACCodes().filter(c => c.id !== id);
  saveToStorage(STORAGE_KEYS.SAC_CODES, codes);
}

// Invoice Template functions
export function getInvoiceTemplates(): InvoiceTemplate[] {
  return getFromStorage<InvoiceTemplate[]>(STORAGE_KEYS.INVOICE_TEMPLATES, []);
}

export function saveInvoiceTemplate(template: InvoiceTemplate): void {
  const templates = getInvoiceTemplates();
  const index = templates.findIndex(t => t.id === template.id);
  if (index >= 0) {
    templates[index] = template;
  } else {
    templates.push(template);
  }
  saveToStorage(STORAGE_KEYS.INVOICE_TEMPLATES, templates);
}

export function getDefaultTemplate(): InvoiceTemplate | undefined {
  return getInvoiceTemplates().find(t => t.isDefault);
}

// Company Settings functions
export function getCompanySettings(): CompanySettings {
  return getFromStorage<CompanySettings>(STORAGE_KEYS.COMPANY_SETTINGS, {
    name: 'My Company',
    email: 'info@mycompany.com',
    phone: '+1 234 567 8900',
    address: '123 Business Street',
    city: 'City',
    state: 'State',
    country: 'Country',
    postalCode: '12345',
  });
}

export function saveCompanySettings(settings: CompanySettings): void {
  saveToStorage(STORAGE_KEYS.COMPANY_SETTINGS, settings);
}

// Currency functions
export function getCurrencies(): Currency[] {
  return getFromStorage<Currency[]>(STORAGE_KEYS.CURRENCIES, [
    { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', exchangeRate: 1 },
    { code: 'USD', name: 'US Dollar', symbol: '$', exchangeRate: 0.27 },
    { code: 'EUR', name: 'Euro', symbol: '€', exchangeRate: 0.25 },
    { code: 'GBP', name: 'British Pound', symbol: '£', exchangeRate: 0.21 },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹', exchangeRate: 22.64 },
  ]);
}

export function saveCurrency(currency: Currency): void {
  const currencies = getCurrencies();
  const index = currencies.findIndex(c => c.code === currency.code);
  if (index >= 0) {
    currencies[index] = currency;
  } else {
    currencies.push(currency);
  }
  saveToStorage(STORAGE_KEYS.CURRENCIES, currencies);
}

// Journal Entry functions
export function getJournalEntries(): JournalEntry[] {
  return getFromStorage<JournalEntry[]>(STORAGE_KEYS.JOURNAL_ENTRIES, []);
}

export function saveJournalEntry(entry: JournalEntry): void {
  const entries = getJournalEntries();
  const index = entries.findIndex(e => e.id === entry.id);
  if (index >= 0) {
    entries[index] = entry;
  } else {
    entries.push(entry);
  }
  saveToStorage(STORAGE_KEYS.JOURNAL_ENTRIES, entries);
}

export function deleteJournalEntry(id: string): void {
  const entries = getJournalEntries().filter(e => e.id !== id);
  saveToStorage(STORAGE_KEYS.JOURNAL_ENTRIES, entries);
}

export function generateJournalNumber(): string {
  const entries = getJournalEntries();
  return `JV-${String(entries.length + 1).padStart(4, '0')}`;
}

// Chart of Accounts functions
export function getChartOfAccounts(): ChartOfAccount[] {
  return getFromStorage<ChartOfAccount[]>(STORAGE_KEYS.CHART_OF_ACCOUNTS, getDefaultChartOfAccounts());
}

export function saveChartOfAccount(account: ChartOfAccount): void {
  const accounts = getChartOfAccounts();
  const index = accounts.findIndex(a => a.id === account.id);
  if (index >= 0) {
    accounts[index] = account;
  } else {
    accounts.push(account);
  }
  saveToStorage(STORAGE_KEYS.CHART_OF_ACCOUNTS, accounts);
}

export function getDefaultChartOfAccounts(): ChartOfAccount[] {
  return [
    { id: '1000', code: '1000', name: 'Cash', type: 'asset', subType: 'current', balance: 0, isActive: true },
    { id: '1010', code: '1010', name: 'Petty Cash', type: 'asset', subType: 'current', balance: 0, isActive: true },
    { id: '1100', code: '1100', name: 'Bank Account', type: 'asset', subType: 'current', balance: 0, isActive: true },
    { id: '1200', code: '1200', name: 'Accounts Receivable', type: 'asset', subType: 'current', balance: 0, isActive: true },
    { id: '1300', code: '1300', name: 'Inventory', type: 'asset', subType: 'current', balance: 0, isActive: true },
    { id: '1400', code: '1400', name: 'Prepaid Expenses', type: 'asset', subType: 'current', balance: 0, isActive: true },
    { id: '1500', code: '1500', name: 'Fixed Assets', type: 'asset', subType: 'fixed', balance: 0, isActive: true },
    { id: '1510', code: '1510', name: 'Accumulated Depreciation', type: 'asset', subType: 'fixed', balance: 0, isActive: true },
    { id: '2000', code: '2000', name: 'Accounts Payable', type: 'liability', subType: 'current', balance: 0, isActive: true },
    { id: '2100', code: '2100', name: 'Accrued Expenses', type: 'liability', subType: 'current', balance: 0, isActive: true },
    { id: '2200', code: '2200', name: 'Short-term Loans', type: 'liability', subType: 'current', balance: 0, isActive: true },
    { id: '2300', code: '2300', name: 'Tax Payable', type: 'liability', subType: 'current', balance: 0, isActive: true },
    { id: '2500', code: '2500', name: 'Long-term Loans', type: 'liability', subType: 'long-term', balance: 0, isActive: true },
    { id: '3000', code: '3000', name: 'Owner\'s Capital', type: 'equity', balance: 0, isActive: true },
    { id: '3100', code: '3100', name: 'Retained Earnings', type: 'equity', balance: 0, isActive: true },
    { id: '3200', code: '3200', name: 'Drawings', type: 'equity', balance: 0, isActive: true },
    { id: '4000', code: '4000', name: 'Sales Revenue', type: 'revenue', balance: 0, isActive: true },
    { id: '4100', code: '4100', name: 'Service Revenue', type: 'revenue', balance: 0, isActive: true },
    { id: '4200', code: '4200', name: 'Interest Income', type: 'revenue', balance: 0, isActive: true },
    { id: '4300', code: '4300', name: 'Other Income', type: 'revenue', balance: 0, isActive: true },
    { id: '5000', code: '5000', name: 'Cost of Goods Sold', type: 'expense', balance: 0, isActive: true },
    { id: '5100', code: '5100', name: 'Purchase Expenses', type: 'expense', balance: 0, isActive: true },
    { id: '6000', code: '6000', name: 'Salaries & Wages', type: 'expense', balance: 0, isActive: true },
    { id: '6100', code: '6100', name: 'Rent Expense', type: 'expense', balance: 0, isActive: true },
    { id: '6200', code: '6200', name: 'Utilities', type: 'expense', balance: 0, isActive: true },
    { id: '6300', code: '6300', name: 'Office Supplies', type: 'expense', balance: 0, isActive: true },
    { id: '6400', code: '6400', name: 'Depreciation Expense', type: 'expense', balance: 0, isActive: true },
    { id: '6500', code: '6500', name: 'Insurance Expense', type: 'expense', balance: 0, isActive: true },
    { id: '6600', code: '6600', name: 'Bank Charges', type: 'expense', balance: 0, isActive: true },
    { id: '6700', code: '6700', name: 'Marketing & Advertising', type: 'expense', balance: 0, isActive: true },
  ];
}

// Bank Reconciliation functions
export function getBankReconciliations(): BankReconciliation[] {
  return getFromStorage<BankReconciliation[]>(STORAGE_KEYS.BANK_RECONCILIATIONS, []);
}

export function saveBankReconciliation(recon: BankReconciliation): void {
  const recons = getBankReconciliations();
  const index = recons.findIndex(r => r.id === recon.id);
  if (index >= 0) {
    recons[index] = recon;
  } else {
    recons.push(recon);
  }
  saveToStorage(STORAGE_KEYS.BANK_RECONCILIATIONS, recons);
}

// Financial Period functions
export function getFinancialPeriods(): FinancialPeriod[] {
  return getFromStorage<FinancialPeriod[]>(STORAGE_KEYS.FINANCIAL_PERIODS, []);
}

export function saveFinancialPeriod(period: FinancialPeriod): void {
  const periods = getFinancialPeriods();
  const index = periods.findIndex(p => p.id === period.id);
  if (index >= 0) {
    periods[index] = period;
  } else {
    periods.push(period);
  }
  saveToStorage(STORAGE_KEYS.FINANCIAL_PERIODS, periods);
}

export function getCurrentFinancialPeriod(): FinancialPeriod | undefined {
  return getFinancialPeriods().find(p => p.status === 'open');
}

export function closePeriod(periodId: string): void {
  const periods = getFinancialPeriods();
  const index = periods.findIndex(p => p.id === periodId);
  if (index >= 0) {
    periods[index].status = 'closed';
    periods[index].closedDate = new Date().toISOString();
    saveToStorage(STORAGE_KEYS.FINANCIAL_PERIODS, periods);
  }
}

// Refund functions
export function getRefunds(): Refund[] {
  return getFromStorage<Refund[]>(STORAGE_KEYS.REFUNDS, []);
}

export function saveRefund(refund: Refund): void {
  const refunds = getRefunds();
  const index = refunds.findIndex(r => r.id === refund.id);
  if (index >= 0) {
    refunds[index] = refund;
  } else {
    refunds.push(refund);
  }
  saveToStorage(STORAGE_KEYS.REFUNDS, refunds);
}

export function generateRefundNumber(): string {
  const refunds = getRefunds();
  return `REF-${String(refunds.length + 1).padStart(4, '0')}`;
}

export function processRefund(refundId: string): void {
  const refunds = getRefunds();
  const refund = refunds.find(r => r.id === refundId);
  if (!refund || refund.status !== 'approved') return;

  refund.status = 'processed';
  refund.processedDate = new Date().toISOString();
  
  if (refund.type === 'customer') {
    const customers = getCustomers();
    const idx = customers.findIndex(c => c.id === refund.partyId);
    if (idx >= 0) {
      customers[idx].outstanding -= refund.amount;
      saveToStorage(STORAGE_KEYS.CUSTOMERS, customers);
    }
  } else {
    const suppliers = getSuppliers();
    const idx = suppliers.findIndex(s => s.id === refund.partyId);
    if (idx >= 0) {
      suppliers[idx].outstanding += refund.amount;
      saveToStorage(STORAGE_KEYS.SUPPLIERS, suppliers);
    }
  }
  
  saveToStorage(STORAGE_KEYS.REFUNDS, refunds);
}

// Company functions (multi-company)
export function getCompanies(): Company[] {
  return getFromStorage<Company[]>(STORAGE_KEYS.COMPANIES, []);
}

export function saveCompany(company: Company): void {
  const companies = getCompanies();
  const index = companies.findIndex(c => c.id === company.id);
  if (index >= 0) {
    companies[index] = company;
  } else {
    companies.push(company);
  }
  saveToStorage(STORAGE_KEYS.COMPANIES, companies);
}

export function getCurrentCompany(): Company | undefined {
  return getCompanies().find(c => c.isDefault);
}

// Cash Book functions
export function getCashBookEntries(): CashBookEntry[] {
  return getFromStorage<CashBookEntry[]>(STORAGE_KEYS.CASH_BOOK, []);
}

export function saveCashBookEntry(entry: CashBookEntry): void {
  const entries = getCashBookEntries();
  const index = entries.findIndex(e => e.id === entry.id);
  if (index >= 0) {
    entries[index] = entry;
  } else {
    entries.push(entry);
  }
  saveToStorage(STORAGE_KEYS.CASH_BOOK, entries);
}

export function generateCashVoucherNumber(): string {
  const entries = getCashBookEntries();
  return `CV-${String(entries.length + 1).padStart(4, '0')}`;
}

// Bank Book functions
export function getBankBookEntries(): BankBookEntry[] {
  return getFromStorage<BankBookEntry[]>(STORAGE_KEYS.BANK_BOOK, []);
}

export function saveBankBookEntry(entry: BankBookEntry): void {
  const entries = getBankBookEntries();
  const index = entries.findIndex(e => e.id === entry.id);
  if (index >= 0) {
    entries[index] = entry;
  } else {
    entries.push(entry);
  }
  saveToStorage(STORAGE_KEYS.BANK_BOOK, entries);
}

export function generateBankVoucherNumber(): string {
  const entries = getBankBookEntries();
  return `BV-${String(entries.length + 1).padStart(4, '0')}`;
}

// Financial Report Functions
export function getBalanceSheetData() {
  const accounts = getChartOfAccounts();
  const customers = getCustomers();
  const suppliers = getSuppliers();
  const bankAccounts = getBankAccounts();
  const inventory = getInventory();

  const assets = {
    current: {
      cash: bankAccounts.filter(a => a.type === 'cash').reduce((sum, a) => sum + a.balance, 0),
      bank: bankAccounts.filter(a => a.type === 'bank').reduce((sum, a) => sum + a.balance, 0),
      accountsReceivable: customers.reduce((sum, c) => sum + c.outstanding, 0),
      inventory: inventory.reduce((sum, i) => sum + (i.quantity * i.cost), 0),
      prepaidExpenses: 0,
    },
    fixed: {
      propertyPlantEquipment: 0,
      accumulatedDepreciation: 0,
    },
  };

  const liabilities = {
    current: {
      accountsPayable: suppliers.reduce((sum, s) => sum + s.outstanding, 0),
      accruedExpenses: 0,
      shortTermLoans: 0,
      taxPayable: 0,
    },
    longTerm: {
      longTermLoans: 0,
    },
  };

  const totalAssets = Object.values(assets.current).reduce((a, b) => a + b, 0) + 
    assets.fixed.propertyPlantEquipment - assets.fixed.accumulatedDepreciation;
  
  const totalLiabilities = Object.values(liabilities.current).reduce((a, b) => a + b, 0) + 
    liabilities.longTerm.longTermLoans;

  const equity = totalAssets - totalLiabilities;

  return { assets, liabilities, equity, totalAssets, totalLiabilities };
}

export function getCashFlowData(startDate: string, endDate: string) {
  const transactions = getTransactions().filter(t => {
    const tDate = new Date(t.date);
    return tDate >= new Date(startDate) && tDate <= new Date(endDate) && t.status === 'completed';
  });
  const payments = getPayments().filter(p => {
    const pDate = new Date(p.date);
    return pDate >= new Date(startDate) && pDate <= new Date(endDate) && p.status === 'completed';
  });

  const operating = {
    receiptsFromCustomers: payments.filter(p => p.type === 'receipt' && p.partyType === 'customer').reduce((sum, p) => sum + p.amount, 0),
    paymentsToSuppliers: payments.filter(p => p.type === 'payment' && p.partyType === 'supplier').reduce((sum, p) => sum + p.amount, 0),
    otherIncome: transactions.filter(t => t.type === 'income' && t.category !== 'Sales').reduce((sum, t) => sum + t.amount, 0),
    operatingExpenses: transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
  };

  const investing = {
    purchaseOfAssets: 0,
    saleOfAssets: 0,
  };

  const financing = {
    loanProceeds: 0,
    loanRepayments: 0,
    ownerWithdrawals: 0,
    capitalContributions: 0,
  };

  const netOperating = operating.receiptsFromCustomers + operating.otherIncome - 
    operating.paymentsToSuppliers - operating.operatingExpenses;
  const netInvesting = investing.saleOfAssets - investing.purchaseOfAssets;
  const netFinancing = financing.loanProceeds + financing.capitalContributions - 
    financing.loanRepayments - financing.ownerWithdrawals;

  return {
    operating,
    investing,
    financing,
    netOperating,
    netInvesting,
    netFinancing,
    netChange: netOperating + netInvesting + netFinancing,
  };
}

// Accounts Receivable/Payable aging
export function getReceivablesAging() {
  const customers = getCustomers();
  const invoices = getInvoices().filter(i => i.type === 'sales' && i.status !== 'paid' && i.status !== 'cancelled');
  const today = new Date();

  const aging = {
    current: 0,
    days1to30: 0,
    days31to60: 0,
    days61to90: 0,
    over90: 0,
  };

  invoices.forEach(inv => {
    const dueDate = new Date(inv.dueDate);
    const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
    const outstanding = inv.total - (inv.paidAmount || 0);

    if (daysOverdue <= 0) aging.current += outstanding;
    else if (daysOverdue <= 30) aging.days1to30 += outstanding;
    else if (daysOverdue <= 60) aging.days31to60 += outstanding;
    else if (daysOverdue <= 90) aging.days61to90 += outstanding;
    else aging.over90 += outstanding;
  });

  return { aging, total: Object.values(aging).reduce((a, b) => a + b, 0), invoices };
}

export function getPayablesAging() {
  const suppliers = getSuppliers();
  const invoices = getInvoices().filter(i => i.type === 'purchase' && i.status !== 'paid' && i.status !== 'cancelled');
  const today = new Date();

  const aging = {
    current: 0,
    days1to30: 0,
    days31to60: 0,
    days61to90: 0,
    over90: 0,
  };

  invoices.forEach(inv => {
    const dueDate = new Date(inv.dueDate);
    const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
    const outstanding = inv.total - (inv.paidAmount || 0);

    if (daysOverdue <= 0) aging.current += outstanding;
    else if (daysOverdue <= 30) aging.days1to30 += outstanding;
    else if (daysOverdue <= 60) aging.days31to60 += outstanding;
    else if (daysOverdue <= 90) aging.days61to90 += outstanding;
    else aging.over90 += outstanding;
  });

  return { aging, total: Object.values(aging).reduce((a, b) => a + b, 0), invoices };
}

// Stock Movement functions
export function getStockMovements(): StockMovement[] {
  return getFromStorage<StockMovement[]>(STORAGE_KEYS.STOCK_MOVEMENTS, []);
}

export function saveStockMovement(movement: StockMovement): void {
  const movements = getStockMovements();
  movements.push(movement);
  saveToStorage(STORAGE_KEYS.STOCK_MOVEMENTS, movements);
  updateInventoryQuantity(movement.productId, movement.type === 'in' ? movement.quantity : -movement.quantity, movement.warehouseId);
}

// Delivery Schedule functions
export function getDeliverySchedules(): DeliverySchedule[] {
  return getFromStorage<DeliverySchedule[]>(STORAGE_KEYS.DELIVERY_SCHEDULES, []);
}

export function saveDeliverySchedule(schedule: DeliverySchedule): void {
  const schedules = getDeliverySchedules();
  const index = schedules.findIndex(s => s.id === schedule.id);
  if (index >= 0) {
    schedules[index] = schedule;
  } else {
    schedules.push(schedule);
  }
  saveToStorage(STORAGE_KEYS.DELIVERY_SCHEDULES, schedules);
}

// Vehicle functions
export function getVehicles(): Vehicle[] {
  return getFromStorage<Vehicle[]>(STORAGE_KEYS.VEHICLES, []);
}

export function saveVehicle(vehicle: Vehicle): void {
  const vehicles = getVehicles();
  const index = vehicles.findIndex(v => v.id === vehicle.id);
  if (index >= 0) {
    vehicles[index] = vehicle;
  } else {
    vehicles.push(vehicle);
  }
  saveToStorage(STORAGE_KEYS.VEHICLES, vehicles);
}

// Fuel Expense functions
export function getFuelExpenses(): FuelExpense[] {
  return getFromStorage<FuelExpense[]>(STORAGE_KEYS.FUEL_EXPENSES, []);
}

export function saveFuelExpense(expense: FuelExpense): void {
  const expenses = getFuelExpenses();
  const index = expenses.findIndex(e => e.id === expense.id);
  if (index >= 0) {
    expenses[index] = expense;
  } else {
    expenses.push(expense);
  }
  saveToStorage(STORAGE_KEYS.FUEL_EXPENSES, expenses);
}

// Employee functions
export function getEmployees(): Employee[] {
  return getFromStorage<Employee[]>(STORAGE_KEYS.EMPLOYEES, []);
}

export function saveEmployee(employee: Employee): void {
  const employees = getEmployees();
  const index = employees.findIndex(e => e.id === employee.id);
  if (index >= 0) {
    employees[index] = employee;
  } else {
    employees.push(employee);
  }
  saveToStorage(STORAGE_KEYS.EMPLOYEES, employees);
}

// Attendance functions
export function getAttendance(): Attendance[] {
  return getFromStorage<Attendance[]>(STORAGE_KEYS.ATTENDANCE, []);
}

export function saveAttendance(attendance: Attendance): void {
  const records = getAttendance();
  const index = records.findIndex(a => a.id === attendance.id);
  if (index >= 0) {
    records[index] = attendance;
  } else {
    records.push(attendance);
  }
  saveToStorage(STORAGE_KEYS.ATTENDANCE, records);
}

// Shift functions
export function getShifts(): Shift[] {
  return getFromStorage<Shift[]>(STORAGE_KEYS.SHIFTS, []);
}

export function saveShift(shift: Shift): void {
  const shifts = getShifts();
  const index = shifts.findIndex(s => s.id === shift.id);
  if (index >= 0) {
    shifts[index] = shift;
  } else {
    shifts.push(shift);
  }
  saveToStorage(STORAGE_KEYS.SHIFTS, shifts);
}

// Leave functions
export function getLeaves(): Leave[] {
  return getFromStorage<Leave[]>(STORAGE_KEYS.LEAVES, []);
}

export function saveLeave(leave: Leave): void {
  const leaves = getLeaves();
  const index = leaves.findIndex(l => l.id === leave.id);
  if (index >= 0) {
    leaves[index] = leave;
  } else {
    leaves.push(leave);
  }
  saveToStorage(STORAGE_KEYS.LEAVES, leaves);
}

// Payroll functions
export function getPayrolls(): Payroll[] {
  return getFromStorage<Payroll[]>(STORAGE_KEYS.PAYROLL, []);
}

export function savePayroll(payroll: Payroll): void {
  const payrolls = getPayrolls();
  const index = payrolls.findIndex(p => p.id === payroll.id);
  if (index >= 0) {
    payrolls[index] = payroll;
  } else {
    payrolls.push(payroll);
  }
  saveToStorage(STORAGE_KEYS.PAYROLL, payrolls);
}

// Expense Claim functions
export function getExpenseClaims(): ExpenseClaim[] {
  return getFromStorage<ExpenseClaim[]>(STORAGE_KEYS.EXPENSE_CLAIMS, []);
}

export function saveExpenseClaim(claim: ExpenseClaim): void {
  const claims = getExpenseClaims();
  const index = claims.findIndex(c => c.id === claim.id);
  if (index >= 0) {
    claims[index] = claim;
  } else {
    claims.push(claim);
  }
  saveToStorage(STORAGE_KEYS.EXPENSE_CLAIMS, claims);
}

// Role functions
export function getRoles(): Role[] {
  return getFromStorage<Role[]>(STORAGE_KEYS.ROLES, getDefaultRoles());
}

export function saveRole(role: Role): void {
  const roles = getRoles();
  const index = roles.findIndex(r => r.id === role.id);
  if (index >= 0) {
    roles[index] = role;
  } else {
    roles.push(role);
  }
  saveToStorage(STORAGE_KEYS.ROLES, roles);
}

export function getDefaultRoles(): Role[] {
  return [
    { id: 'admin', name: 'Administrator', description: 'Full access to all features', permissions: ['all'], isActive: true },
    { id: 'manager', name: 'Manager', description: 'Access to most features except settings', permissions: ['sales', 'purchase', 'inventory', 'reports', 'customers', 'suppliers'], isActive: true },
    { id: 'sales', name: 'Sales Executive', description: 'Sales and customer management', permissions: ['sales', 'customers', 'quotations'], isActive: true },
    { id: 'accountant', name: 'Accountant', description: 'Financial operations', permissions: ['accounting', 'reports', 'payments'], isActive: true },
    { id: 'warehouse', name: 'Warehouse Staff', description: 'Inventory management', permissions: ['inventory', 'grn', 'delivery'], isActive: true },
  ];
}

// Payment Reminder functions
export function getPaymentReminders(): PaymentReminder[] {
  return getFromStorage<PaymentReminder[]>(STORAGE_KEYS.PAYMENT_REMINDERS, []);
}

export function savePaymentReminder(reminder: PaymentReminder): void {
  const reminders = getPaymentReminders();
  const index = reminders.findIndex(r => r.id === reminder.id);
  if (index >= 0) {
    reminders[index] = reminder;
  } else {
    reminders.push(reminder);
  }
  saveToStorage(STORAGE_KEYS.PAYMENT_REMINDERS, reminders);
}

export function getOverdueInvoices() {
  const invoices = getInvoices().filter(i => i.type === 'sales' && i.status !== 'paid' && i.status !== 'cancelled');
  const today = new Date();
  return invoices.filter(inv => new Date(inv.dueDate) < today).map(inv => ({
    ...inv,
    daysOverdue: Math.floor((today.getTime() - new Date(inv.dueDate).getTime()) / (1000 * 60 * 60 * 24)),
    outstanding: inv.total - (inv.paidAmount || 0),
  }));
}

export function getPartyWiseOutstanding() {
  const customers = getCustomers();
  const suppliers = getSuppliers();
  const invoices = getInvoices();
  
  const customerOutstanding = customers.map(c => {
    const custInvoices = invoices.filter(i => i.customerId === c.id && i.type === 'sales' && i.status !== 'paid');
    return {
      partyType: 'customer' as const,
      partyId: c.id,
      partyName: c.name,
      outstanding: c.outstanding,
      invoiceCount: custInvoices.length,
      oldestDue: custInvoices.length > 0 ? custInvoices.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0].dueDate : null,
    };
  }).filter(c => c.outstanding > 0);
  
  const supplierOutstanding = suppliers.map(s => ({
    partyType: 'supplier' as const,
    partyId: s.id,
    partyName: s.name,
    outstanding: s.outstanding,
    advanceBalance: s.advanceBalance,
    invoiceCount: 0,
    oldestDue: null,
  })).filter(s => s.outstanding > 0 || s.advanceBalance > 0);
  
  return { customerOutstanding, supplierOutstanding };
}

export function getExpenseReport(startDate: string, endDate: string) {
  const transactions = getTransactions().filter(t => {
    const tDate = new Date(t.date);
    return t.type === 'expense' && tDate >= new Date(startDate) && tDate <= new Date(endDate);
  });
  
  const byCategory: { [key: string]: number } = {};
  transactions.forEach(t => {
    byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  });
  
  return {
    total: transactions.reduce((sum, t) => sum + t.amount, 0),
    byCategory: Object.entries(byCategory).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount),
    transactions,
  };
}

export function getInvoiceProfitReport() {
  const invoices = getInvoices().filter(i => i.type === 'sales' && i.status === 'paid');
  return invoices.map(inv => {
    const cost = inv.items.reduce((sum, item) => {
      const product = getInventory().find(p => p.id === item.productId);
      return sum + (product?.cost || 0) * item.quantity;
    }, 0);
    const profit = inv.subtotal - cost;
    const margin = inv.subtotal > 0 ? (profit / inv.subtotal) * 100 : 0;
    return { invoice: inv, cost, profit, margin };
  });
}

export function getDeliveryPerformance(startDate: string, endDate: string) {
  const schedules = getDeliverySchedules().filter(s => {
    const sDate = new Date(s.scheduledDate);
    return sDate >= new Date(startDate) && sDate <= new Date(endDate);
  });
  
  const total = schedules.length;
  const delivered = schedules.filter(s => s.status === 'delivered').length;
  const onTime = schedules.filter(s => s.status === 'delivered' && s.deliveredAt && new Date(s.deliveredAt) <= new Date(s.scheduledDate)).length;
  const failed = schedules.filter(s => s.status === 'failed').length;
  
  return {
    total,
    delivered,
    onTime,
    failed,
    successRate: total > 0 ? (delivered / total) * 100 : 0,
    onTimeRate: delivered > 0 ? (onTime / delivered) * 100 : 0,
  };
}

// Helper functions
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatCurrency(amount: number, currencyCode: string = 'AED'): string {
  return new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: currencyCode,
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function calculateGST(amount: number, rate: number, isInterState: boolean): TaxBreakdown {
  const totalTax = (amount * rate) / 100;
  if (isInterState) {
    return { cgst: 0, sgst: 0, igst: totalTax, vat: 0, total: totalTax };
  }
  return { cgst: totalTax / 2, sgst: totalTax / 2, igst: 0, vat: 0, total: totalTax };
}

export function calculateVAT(amount: number, rate: number): TaxBreakdown {
  const vat = (amount * rate) / 100;
  return { cgst: 0, sgst: 0, igst: 0, vat, total: vat };
}

export function generateBarcode(): string {
  return 'BC' + Date.now().toString().slice(-10) + Math.random().toString(36).substr(2, 4).toUpperCase();
}

export function generateQRCode(): string {
  return 'QR' + Date.now().toString().slice(-10) + Math.random().toString(36).substr(2, 6).toUpperCase();
}

export function generateInvoiceNumber(type: string): string {
  const invoices = getInvoices();
  const prefix = type === 'sales' ? 'INV' : type === 'proforma' ? 'PRO' : type === 'credit_note' ? 'CN' : type === 'debit_note' ? 'DN' : type === 'purchase' ? 'PI' : 'PR';
  const count = invoices.filter(i => i.type === type).length + 1;
  return `${prefix}-${String(count).padStart(4, '0')}`;
}

export function generateOrderNumber(prefix: string): string {
  const orders = prefix === 'SO' ? getSalesOrders() : getPurchaseOrders();
  const count = orders.length + 1;
  return `${prefix}-${String(count).padStart(4, '0')}`;
}

export function generateTransferNumber(): string {
  const transfers = getStockTransfers();
  return `ST-${String(transfers.length + 1).padStart(4, '0')}`;
}

// Get Today's Stats
export function getTodayStats() {
  const today = new Date().toISOString().split('T')[0];
  const invoices = getInvoices();
  const orders = getSalesOrders();
  const challans = getDeliveryChallans();
  const transactions = getTransactions();
  
  const todayInvoices = invoices.filter(i => i.date.startsWith(today));
  const todayOrders = orders.filter(o => o.date.startsWith(today));
  const todayDeliveries = challans.filter(c => c.date.startsWith(today));
  
  const todayIncome = transactions
    .filter(t => t.date.startsWith(today) && t.type === 'income' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const todayExpense = transactions
    .filter(t => t.date.startsWith(today) && t.type === 'expense' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
  
  return {
    todayInvoices: todayInvoices.length,
    todayOrders: todayOrders.length,
    todayDeliveries: todayDeliveries.length,
    todayRevenue: todayIncome,
    todayProfit: todayIncome - todayExpense,
  };
}

// Get Expiring Items
export function getExpiringItems(daysAhead: number = 7): InventoryItem[] {
  const inventory = getInventory();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + daysAhead);
  
  return inventory.filter(item => {
    if (!item.expiryDate) return false;
    const expiry = new Date(item.expiryDate);
    return expiry <= futureDate && expiry >= new Date();
  });
}

// Get Damaged/Expired Stock
export function getDamagedStock(): InventoryItem[] {
  return getInventory().filter(i => i.status === 'damaged');
}

export function getExpiredStock(): InventoryItem[] {
  return getInventory().filter(i => i.status === 'expired' || (i.expiryDate && new Date(i.expiryDate) < new Date()));
}

// Get Account Balances
export function getAccountBalances() {
  const accounts = getBankAccounts();
  
  const bankBalance = accounts
    .filter(a => a.type === 'bank')
    .reduce((sum, a) => sum + a.balance, 0);
  
  const cashBalance = accounts
    .filter(a => a.type === 'cash')
    .reduce((sum, a) => sum + a.balance, 0);
  
  const walletBalance = accounts
    .filter(a => a.type === 'wallet')
    .reduce((sum, a) => sum + a.balance, 0);
  
  return { bankBalance, cashBalance, walletBalance, totalBalance: bankBalance + cashBalance + walletBalance };
}

// Get Outstanding
export function getOutstanding() {
  const customers = getCustomers();
  const suppliers = getSuppliers();
  
  const receivables = customers.reduce((sum, c) => sum + c.outstanding, 0);
  const payables = suppliers.reduce((sum, s) => sum + s.outstanding, 0);
  
  return { receivables, payables };
}

// Initialize with sample data if empty
export function initializeSampleData(): void {
  // Force re-initialize if data is stale or missing key data
  const invoices = getInvoices();
  const salesInvoices = invoices.filter(i => i.type === 'sales');
  const purchaseInvoices = invoices.filter(i => i.type === 'purchase');
  const purchaseReturns = invoices.filter(i => i.type === 'purchase_return');
  
  if (salesInvoices.length === 0 || purchaseInvoices.length === 0 || purchaseReturns.length === 0) {
    // Clear invoices to force re-initialize
    localStorage.removeItem(STORAGE_KEYS.INVOICES);
  }
  
  // Check and refresh purchase returns storage
  const purchaseReturnsKey = 'erp_purchase_returns';
  const existingPurchaseReturns = localStorage.getItem(purchaseReturnsKey);
  if (!existingPurchaseReturns || JSON.parse(existingPurchaseReturns).length === 0) {
    localStorage.removeItem(purchaseReturnsKey);
  }

  // Sample Warehouses
  if (getWarehouses().length === 0) {
    const sampleWarehouses: Warehouse[] = [
      { id: generateId(), name: 'Main Warehouse', code: 'WH-001', address: '123 Industrial Area', city: 'New York', state: 'NY', country: 'USA', postalCode: '10001', phone: '+1 234 567 8900', isDefault: true, isActive: true },
      { id: generateId(), name: 'Cold Storage', code: 'WH-002', address: '456 Cold Storage Rd', city: 'New York', state: 'NY', country: 'USA', postalCode: '10002', isDefault: false, isActive: true },
      { id: generateId(), name: 'Regional Warehouse', code: 'WH-003', address: '789 Regional Blvd', city: 'Chicago', state: 'IL', country: 'USA', postalCode: '60601', isDefault: false, isActive: true },
    ];
    saveToStorage(STORAGE_KEYS.WAREHOUSES, sampleWarehouses);
  }

  // Sample Payment Terms
  if (getPaymentTerms().length === 0) {
    const sampleTerms: PaymentTerm[] = [
      { id: generateId(), name: 'Net 30', days: 30, description: 'Payment due in 30 days', isDefault: true },
      { id: generateId(), name: 'Net 15', days: 15, description: 'Payment due in 15 days' },
      { id: generateId(), name: 'Net 60', days: 60, description: 'Payment due in 60 days' },
      { id: generateId(), name: '2/10 Net 30', days: 30, discountPercent: 2, discountDays: 10, description: '2% discount if paid in 10 days, net 30' },
      { id: generateId(), name: 'COD', days: 0, description: 'Cash on Delivery' },
      { id: generateId(), name: 'Advance', days: -1, description: 'Payment in advance' },
    ];
    saveToStorage(STORAGE_KEYS.PAYMENT_TERMS, sampleTerms);
  }

  // Sample Bank Accounts
  if (getBankAccounts().length === 0) {
    const sampleAccounts: BankAccount[] = [
      { id: generateId(), name: 'Main Business Account', type: 'bank', accountNumber: '****1234', balance: 125000, currency: 'AED' },
      { id: generateId(), name: 'Payroll Account', type: 'bank', accountNumber: '****5678', balance: 45000, currency: 'AED' },
      { id: generateId(), name: 'Petty Cash', type: 'cash', balance: 2500, currency: 'AED' },
      { id: generateId(), name: 'Digital Wallet', type: 'wallet', balance: 8500, currency: 'AED' },
    ];
    saveToStorage(STORAGE_KEYS.BANK_ACCOUNTS, sampleAccounts);
  }

  // Sample HSN Codes
  if (getHSNCodes().length === 0) {
    const sampleHSN: HSNCode[] = [
      { id: generateId(), code: '0401', description: 'Milk and cream', gstRate: 5, cgst: 2.5, sgst: 2.5, igst: 5 },
      { id: generateId(), code: '1905', description: 'Bread, pastry, cakes', gstRate: 5, cgst: 2.5, sgst: 2.5, igst: 5 },
      { id: generateId(), code: '0406', description: 'Cheese', gstRate: 12, cgst: 6, sgst: 6, igst: 12 },
      { id: generateId(), code: '1509', description: 'Olive oil', gstRate: 5, cgst: 2.5, sgst: 2.5, igst: 5 },
      { id: generateId(), code: '1006', description: 'Rice', gstRate: 5, cgst: 2.5, sgst: 2.5, igst: 5 },
      { id: generateId(), code: '0808', description: 'Apples, pears', gstRate: 0, cgst: 0, sgst: 0, igst: 0 },
      { id: generateId(), code: '8471', description: 'Computers and laptops', gstRate: 18, cgst: 9, sgst: 9, igst: 18 },
      { id: generateId(), code: '9403', description: 'Furniture', gstRate: 18, cgst: 9, sgst: 9, igst: 18 },
    ];
    saveToStorage(STORAGE_KEYS.HSN_CODES, sampleHSN);
  }

  // Sample SAC Codes
  if (getSACCodes().length === 0) {
    const sampleSAC: SACCode[] = [
      { id: generateId(), code: '9961', description: 'Transport services', gstRate: 5 },
      { id: generateId(), code: '9971', description: 'Financial services', gstRate: 18 },
      { id: generateId(), code: '9983', description: 'Professional services', gstRate: 18 },
      { id: generateId(), code: '9985', description: 'Support services', gstRate: 18 },
      { id: generateId(), code: '9987', description: 'Maintenance services', gstRate: 18 },
    ];
    saveToStorage(STORAGE_KEYS.SAC_CODES, sampleSAC);
  }

  // Sample Invoice Templates
  if (getInvoiceTemplates().length === 0) {
    const sampleTemplates: InvoiceTemplate[] = [
      { id: generateId(), name: 'Modern Blue', isDefault: true, primaryColor: '#3b82f6', secondaryColor: '#1e40af', showLogo: true, showWatermark: false, footerText: 'Thank you for your business!', termsAndConditions: 'Payment due within 30 days.' },
      { id: generateId(), name: 'Classic Green', isDefault: false, primaryColor: '#22c55e', secondaryColor: '#166534', showLogo: true, showWatermark: true, footerText: 'We appreciate your business!', termsAndConditions: 'All sales are final.' },
      { id: generateId(), name: 'Professional Gray', isDefault: false, primaryColor: '#6b7280', secondaryColor: '#374151', showLogo: true, showWatermark: false, footerText: 'For queries, contact us.', termsAndConditions: 'Subject to terms and conditions.' },
    ];
    saveToStorage(STORAGE_KEYS.INVOICE_TEMPLATES, sampleTemplates);
  }

  const warehouses = getWarehouses();
  const defaultWarehouse = warehouses.find(w => w.isDefault) || warehouses[0];

  // Sample Inventory with batch tracking
  if (getInventory().length === 0 && defaultWarehouse) {
    const sampleInventory: InventoryItem[] = [
      { id: generateId(), sku: 'PRD001', barcode: 'BC0001234567', qrCode: 'QR0001234567', name: 'Organic Milk 1L', description: 'Fresh organic milk', category: 'Dairy', quantity: 150, minStock: 50, price: 4.99, cost: 3.50, unit: 'piece', hsnCode: '0401', taxType: 'gst', taxRate: 5, warehouseId: defaultWarehouse.id, location: 'Aisle A-1', lastUpdated: new Date().toISOString(), status: 'active', batches: [{ id: generateId(), batchNumber: 'BATCH-001', quantity: 100, costPrice: 3.50, warehouseId: defaultWarehouse.id, receivedDate: new Date().toISOString(), status: 'active', expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() }, { id: generateId(), batchNumber: 'BATCH-002', quantity: 50, costPrice: 3.45, warehouseId: defaultWarehouse.id, receivedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), status: 'active', expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString() }] },
      { id: generateId(), sku: 'PRD002', barcode: 'BC0001234568', name: 'Fresh Bread Loaf', description: 'Daily fresh bread', category: 'Bakery', quantity: 80, minStock: 30, price: 3.49, cost: 2.00, unit: 'piece', hsnCode: '1905', taxType: 'gst', taxRate: 5, expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), warehouseId: defaultWarehouse.id, location: 'Aisle B-1', lastUpdated: new Date().toISOString(), status: 'active' },
      { id: generateId(), sku: 'PRD003', barcode: 'BC0001234569', name: 'Premium Cheese 500g', description: 'Aged cheddar cheese', category: 'Dairy', quantity: 45, minStock: 20, price: 12.99, cost: 8.50, unit: 'piece', hsnCode: '0406', taxType: 'gst', taxRate: 12, expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), warehouseId: warehouses[1]?.id || defaultWarehouse.id, location: 'Cold-1', lastUpdated: new Date().toISOString(), status: 'active' },
      { id: generateId(), sku: 'PRD004', barcode: 'BC0001234570', name: 'Olive Oil 1L', description: 'Extra virgin olive oil', category: 'Oils', quantity: 200, minStock: 40, price: 15.99, cost: 10.00, unit: 'bottle', hsnCode: '1509', taxType: 'gst', taxRate: 5, warehouseId: defaultWarehouse.id, location: 'Aisle C-2', lastUpdated: new Date().toISOString(), status: 'active' },
      { id: generateId(), sku: 'PRD005', barcode: 'BC0001234571', name: 'Rice 5kg', description: 'Premium basmati rice', category: 'Grains', quantity: 120, minStock: 30, price: 18.99, cost: 12.00, unit: 'bag', hsnCode: '1006', taxType: 'gst', taxRate: 5, warehouseId: defaultWarehouse.id, location: 'Aisle D-1', lastUpdated: new Date().toISOString(), status: 'active', lotNumber: 'LOT-2024-001' },
      { id: generateId(), sku: 'PRD006', barcode: 'BC0001234572', name: 'Fresh Apples 1kg', description: 'Red delicious apples', category: 'Fruits', quantity: 15, minStock: 25, price: 5.99, cost: 3.50, unit: 'kg', hsnCode: '0808', taxType: 'gst', taxRate: 0, expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), warehouseId: warehouses[1]?.id || defaultWarehouse.id, location: 'Cold-2', lastUpdated: new Date().toISOString(), status: 'active' },
      { id: generateId(), sku: 'PRD007', barcode: 'BC0001234573', name: 'Damaged Goods Sample', description: 'Sample damaged item', category: 'Other', quantity: 5, minStock: 0, price: 10.00, cost: 8.00, unit: 'piece', taxType: 'none', taxRate: 0, warehouseId: defaultWarehouse.id, location: 'Quarantine', lastUpdated: new Date().toISOString(), status: 'damaged' },
    ];
    saveToStorage(STORAGE_KEYS.INVENTORY, sampleInventory);
  }

// Sample Transactions (Income, Expense, Petty Cash)
    if (getTransactions().length === 0) {
      const today = new Date();
      const sampleTransactions: Transaction[] = [
        // Income transactions
        { id: generateId(), type: 'income', category: 'Sales', amount: 15420.50, date: today.toISOString(), description: 'Retail Sales - Store A', paymentMethod: 'Card', status: 'completed' },
        { id: generateId(), type: 'income', category: 'Sales', amount: 8750.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1).toISOString(), description: 'Wholesale Order - Client B', paymentMethod: 'Bank Transfer', status: 'completed' },
        { id: generateId(), type: 'income', category: 'Sales', amount: 12300.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7).toISOString(), description: 'Retail Sales - Store B', paymentMethod: 'Cash', status: 'completed' },
        { id: generateId(), type: 'income', category: 'Services', amount: 2500.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3).toISOString(), description: 'Delivery charges collected', paymentMethod: 'Cash', status: 'completed' },
        { id: generateId(), type: 'income', category: 'Other', amount: 500.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10).toISOString(), description: 'Scrap material sale', paymentMethod: 'Cash', status: 'completed' },
        
        // Expense transactions
        { id: generateId(), type: 'expense', category: 'Inventory', amount: 5200.00, date: today.toISOString(), description: 'Stock Purchase - Supplier A', paymentMethod: 'Bank Transfer', status: 'completed' },
        { id: generateId(), type: 'expense', category: 'Utilities', amount: 850.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5).toISOString(), description: 'Electricity Bill', paymentMethod: 'Bank Transfer', status: 'completed' },
        { id: generateId(), type: 'expense', category: 'Rent', amount: 3500.00, date: new Date(today.getFullYear(), today.getMonth(), 1).toISOString(), description: 'Monthly warehouse rent', paymentMethod: 'Bank Transfer', status: 'completed' },
        { id: generateId(), type: 'expense', category: 'Salaries', amount: 15000.00, date: new Date(today.getFullYear(), today.getMonth(), 1).toISOString(), description: 'Staff salaries for the month', paymentMethod: 'Bank Transfer', status: 'completed' },
        { id: generateId(), type: 'expense', category: 'Marketing', amount: 1200.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 12).toISOString(), description: 'Social media advertising', paymentMethod: 'Card', status: 'completed' },
        
          // Petty Cash transactions - comprehensive data
          { id: generateId(), type: 'petty_cash', category: 'Office Supplies', amount: 45.50, date: today.toISOString(), description: 'Printer paper and ink cartridges', paymentMethod: 'Cash', reference: 'PC-001', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Local Travel', amount: 25.00, date: today.toISOString(), description: 'Taxi fare for urgent delivery', paymentMethod: 'Cash', reference: 'PC-002', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Staff Refreshments', amount: 32.75, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1).toISOString(), description: 'Tea and snacks for client meeting', paymentMethod: 'Cash', reference: 'PC-003', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Miscellaneous', amount: 18.50, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1).toISOString(), description: 'Courier charges for documents', paymentMethod: 'Cash', reference: 'PC-004', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Maintenance', amount: 75.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2).toISOString(), description: 'Emergency AC repair', paymentMethod: 'Cash', reference: 'PC-005', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Stationery', amount: 28.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2).toISOString(), description: 'Pens, markers, sticky notes', paymentMethod: 'Cash', reference: 'PC-006', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Maintenance', amount: 50.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3).toISOString(), description: 'Cleaning supplies for warehouse', paymentMethod: 'Cash', reference: 'PC-007', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Local Travel', amount: 35.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3).toISOString(), description: 'Fuel for delivery bike', paymentMethod: 'Cash', reference: 'PC-008', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Staff Refreshments', amount: 22.50, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 4).toISOString(), description: 'Coffee and water bottles for staff', paymentMethod: 'Cash', reference: 'PC-009', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Miscellaneous', amount: 15.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 4).toISOString(), description: 'Parking fees for client visit', paymentMethod: 'Cash', reference: 'PC-010', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Office Supplies', amount: 62.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5).toISOString(), description: 'File folders and document organizers', paymentMethod: 'Cash', reference: 'PC-011', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Local Travel', amount: 40.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5).toISOString(), description: 'Metro card recharge for staff', paymentMethod: 'Cash', reference: 'PC-012', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Staff Refreshments', amount: 85.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6).toISOString(), description: 'Team lunch expenses', paymentMethod: 'Cash', reference: 'PC-013', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Stationery', amount: 120.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7).toISOString(), description: 'Notebooks and printing paper bulk', paymentMethod: 'Cash', reference: 'PC-014', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Maintenance', amount: 95.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 8).toISOString(), description: 'Plumbing repair in office', paymentMethod: 'Cash', reference: 'PC-015', status: 'completed' },
          { id: generateId(), type: 'petty_cash', category: 'Miscellaneous', amount: 55.00, date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10).toISOString(), description: 'Gift wrap and packaging supplies', paymentMethod: 'Digital Wallet', reference: 'PC-016', status: 'completed' },
        ];
        saveToStorage(STORAGE_KEYS.TRANSACTIONS, sampleTransactions);
      }

  // Sample Customers with communication history
  if (getCustomers().length === 0) {
    const sampleCustomers: Customer[] = [
      { id: generateId(), name: 'Acme Corporation', email: 'acme@corp.com', phone: '+1 234 567 8901', address: '123 Main St', city: 'New York', state: 'NY', country: 'USA', postalCode: '10001', gstin: '22AAAAA0000A1Z5', type: 'wholesale', creditLimit: 50000, outstanding: 15000, createdAt: new Date().toISOString(), pricingTier: 'wholesale', communicationHistory: [{ id: generateId(), date: new Date().toISOString(), type: 'email', subject: 'Welcome', content: 'Welcome to our platform!' }] },
      { id: generateId(), name: 'TechStart Inc', email: 'info@techstart.com', phone: '+1 234 567 8902', address: '456 Tech Ave', city: 'San Francisco', state: 'CA', country: 'USA', postalCode: '94105', type: 'wholesale', creditLimit: 30000, outstanding: 8500, createdAt: new Date().toISOString(), pricingTier: 'wholesale' },
      { id: generateId(), name: 'Global Retail', email: 'contact@globalretail.com', phone: '+1 234 567 8903', address: '789 Market Rd', city: 'Chicago', state: 'IL', country: 'USA', postalCode: '60601', type: 'retail', creditLimit: 15000, outstanding: 2500, createdAt: new Date().toISOString(), pricingTier: 'retail' },
      { id: generateId(), name: 'Local Shop', email: 'shop@local.com', phone: '+1 234 567 8904', address: '321 Local St', city: 'Austin', state: 'TX', country: 'USA', postalCode: '78701', type: 'retail', creditLimit: 5000, outstanding: 0, createdAt: new Date().toISOString(), pricingTier: 'retail' },
    ];
    saveToStorage(STORAGE_KEYS.CUSTOMERS, sampleCustomers);
  }

  // Sample Suppliers with product pricing
  if (getSuppliers().length === 0) {
    const inventory = getInventory();
    const sampleSuppliers: Supplier[] = [
      { id: generateId(), name: 'ABC Supplies Ltd', email: 'sales@abcsupplies.com', phone: '+1 345 678 9012', address: '100 Supplier Ave', city: 'City', state: 'State', country: 'USA', gstin: '27BBBBB0000B2Z6', outstanding: 12500, advanceBalance: 0, createdAt: new Date().toISOString(), productPrices: inventory.slice(0, 3).map(p => ({ productId: p.id, price: p.cost * 0.95, lastUpdated: new Date().toISOString() })) },
      { id: generateId(), name: 'XYZ Materials', email: 'info@xyzmaterials.com', phone: '+1 345 678 9013', address: '200 Material Rd', city: 'Town', state: 'State', country: 'USA', gstin: '29CCCCC0000C3Z7', outstanding: 8000, advanceBalance: 2000, createdAt: new Date().toISOString(), productPrices: inventory.slice(2, 5).map(p => ({ productId: p.id, price: p.cost * 0.92, lastUpdated: new Date().toISOString() })) },
      { id: generateId(), name: 'Tech Solutions', email: 'contact@techsolutions.com', phone: '+1 345 678 9014', address: '300 Tech Park', city: 'Metro', state: 'State', country: 'USA', outstanding: 0, advanceBalance: 5000, createdAt: new Date().toISOString() },
    ];
    saveToStorage(STORAGE_KEYS.SUPPLIERS, sampleSuppliers);
  }

  // Sample Sales Orders with fulfillment tracking
  if (getSalesOrders().length === 0) {
    const customers = getCustomers();
    const inventory = getInventory();
    const sampleOrders: SalesOrder[] = [
      { id: generateId(), orderNumber: 'SO-0001', customer: customers[0]?.name || 'Acme Corporation', customerId: customers[0]?.id || '', date: new Date().toISOString(), deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), items: [{ id: generateId(), productId: inventory[0]?.id || '', name: inventory[0]?.name || 'Product A', quantity: 50, fulfilledQuantity: 50, price: 4.99, cost: 3.50, total: 249.50, warehouseId: inventory[0]?.warehouseId }], total: 249.50, status: 'delivered', packingStatus: 'completed', profit: 74.50, dispatchDetails: { dispatchDate: new Date().toISOString(), vehicleNumber: 'ABC-1234', driverName: 'John', trackingNumber: 'TRK001' } },
      { id: generateId(), orderNumber: 'SO-0002', customer: customers[1]?.name || 'TechStart Inc', customerId: customers[1]?.id || '', date: new Date().toISOString(), deliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), items: [{ id: generateId(), productId: inventory[1]?.id || '', name: inventory[1]?.name || 'Product B', quantity: 30, fulfilledQuantity: 20, price: 3.49, cost: 2.00, total: 104.70, warehouseId: inventory[1]?.warehouseId }], total: 104.70, status: 'partial', packingStatus: 'in_progress' },
      { id: generateId(), orderNumber: 'SO-0003', customer: customers[2]?.name || 'Global Retail', customerId: customers[2]?.id || '', date: new Date().toISOString(), deliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), items: [{ id: generateId(), productId: inventory[2]?.id || '', name: inventory[2]?.name || 'Product C', quantity: 100, fulfilledQuantity: 0, price: 12.99, cost: 8.50, total: 1299.00, warehouseId: inventory[2]?.warehouseId }], total: 1299.00, status: 'confirmed', packingStatus: 'not_started' },
    ];
    saveToStorage(STORAGE_KEYS.SALES_ORDERS, sampleOrders);
  }

  // Sample Purchase Orders
  if (getPurchaseOrders().length === 0) {
    const suppliers = getSuppliers();
    const inventory = getInventory();
    const samplePOs: PurchaseOrder[] = [
      { id: generateId(), orderNumber: 'PO-0001', supplierId: suppliers[0]?.id || '', supplierName: suppliers[0]?.name || 'ABC Supplies', date: new Date().toISOString(), expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), items: [{ productId: inventory[0]?.id || '', productName: inventory[0]?.name || 'Product', quantity: 100, receivedQuantity: 100, price: 3.50, total: 350 }], total: 350, status: 'received', isImport: false },
      { id: generateId(), orderNumber: 'PO-0002', supplierId: suppliers[1]?.id || '', supplierName: suppliers[1]?.name || 'XYZ Materials', date: new Date().toISOString(), expectedDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), items: [{ productId: inventory[1]?.id || '', productName: inventory[1]?.name || 'Product', quantity: 200, receivedQuantity: 0, price: 2.00, total: 400 }], total: 400, status: 'sent', isImport: false },
    ];
    saveToStorage(STORAGE_KEYS.PURCHASE_ORDERS, samplePOs);
  }

// Sample Invoices (Sales, Purchase, Purchase Returns)
      if (getInvoices().length === 0) {
        const suppliers = getSuppliers();
        const inventory = getInventory();
        const customers = getCustomers();
        const today = new Date();
        
        const sampleInvoices: Invoice[] = [
          // Sales Invoices
          {
            id: generateId(),
            number: 'INV-001',
            type: 'sales',
            customer: 'ABC Retail Store',
            customerId: customers[0]?.id || '',
            date: new Date().toISOString(),
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            items: [
              { id: generateId(), name: 'Organic Milk 1L', quantity: 50, unit: 'piece', price: 4.99, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 6.24, sgst: 6.24, igst: 0, vat: 0, total: 261.97, hsnCode: '0401' },
              { id: generateId(), name: 'Premium Cheese 500g', quantity: 10, unit: 'piece', price: 12.99, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 12, cgst: 7.79, sgst: 7.79, igst: 0, vat: 0, total: 145.49, hsnCode: '0406' },
            ],
            subtotal: 379.40,
            discount: 0,
            discountType: 'percentage',
            taxDetails: { cgst: 14.03, sgst: 14.03, igst: 0, vat: 0, total: 28.06 },
            total: 372.04,
            status: 'sent',
            paidAmount: 0,
            currency: 'AED',
            exchangeRate: 1,
          },
          {
            id: generateId(),
            number: 'INV-002',
            type: 'sales',
            customer: 'XYZ Wholesale',
            customerId: customers[1]?.id || '',
            date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5).toISOString(),
            dueDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString(),
            items: [
              { id: generateId(), name: 'Olive Oil 1L', quantity: 50, unit: 'bottle', price: 15.99, discount: 5, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 19.00, sgst: 19.00, igst: 0, vat: 0, total: 797.51, hsnCode: '1509' },
              { id: generateId(), name: 'Rice 5kg', quantity: 30, unit: 'bag', price: 18.99, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 14.24, sgst: 14.24, igst: 0, vat: 0, total: 598.19, hsnCode: '1006' },
            ],
            subtotal: 1329.20,
            discount: 39.95,
            discountType: 'fixed',
            taxDetails: { cgst: 33.24, sgst: 33.24, igst: 0, vat: 0, total: 66.48 },
            total: 1363.95,
            status: 'paid',
            paidAmount: 1363.95,
            currency: 'AED',
            exchangeRate: 1,
          },
          {
            id: generateId(),
            number: 'INV-003',
            type: 'sales',
            customer: 'Global Retail',
            customerId: customers[2]?.id || '',
            date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10).toISOString(),
            dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3).toISOString(),
            items: [
              { id: generateId(), name: 'Fresh Bread Loaf', quantity: 100, unit: 'piece', price: 3.49, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 8.73, sgst: 8.73, igst: 0, vat: 0, total: 366.45, hsnCode: '1905' },
              { id: generateId(), name: 'Fresh Apples 1kg', quantity: 50, unit: 'kg', price: 5.99, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 0, cgst: 0, sgst: 0, igst: 0, vat: 0, total: 299.50, hsnCode: '0808' },
            ],
            subtotal: 648.50,
            discount: 0,
            discountType: 'percentage',
            taxDetails: { cgst: 8.73, sgst: 8.73, igst: 0, vat: 0, total: 17.46 },
            total: 665.96,
            status: 'overdue',
            paidAmount: 0,
            currency: 'AED',
            exchangeRate: 1,
          },
          {
            id: generateId(),
            number: 'INV-004',
            type: 'sales',
            customer: 'Local Shop',
            customerId: customers[3]?.id || '',
            date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2).toISOString(),
            dueDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
            items: [
              { id: generateId(), name: 'Organic Milk 1L', quantity: 30, unit: 'piece', price: 4.99, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 3.74, sgst: 3.74, igst: 0, vat: 0, total: 157.18, hsnCode: '0401' },
            ],
            subtotal: 149.70,
            discount: 0,
            discountType: 'percentage',
            taxDetails: { cgst: 3.74, sgst: 3.74, igst: 0, vat: 0, total: 7.48 },
            total: 157.18,
            status: 'draft',
            paidAmount: 0,
            currency: 'AED',
            exchangeRate: 1,
          },
          {
            id: generateId(),
            number: 'INV-005',
            type: 'sales',
            customer: 'Acme Corporation',
            customerId: customers[0]?.id || '',
            date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 15).toISOString(),
            dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 15).toISOString(),
            items: [
              { id: generateId(), name: 'Premium Cheese 500g', quantity: 25, unit: 'piece', price: 12.99, discount: 10, discountType: 'percentage', taxType: 'gst', taxRate: 12, cgst: 17.54, sgst: 17.54, igst: 0, vat: 0, total: 327.23, hsnCode: '0406' },
              { id: generateId(), name: 'Olive Oil 1L', quantity: 20, unit: 'bottle', price: 15.99, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 7.99, sgst: 7.99, igst: 0, vat: 0, total: 335.79, hsnCode: '1509' },
            ],
            subtotal: 612.05,
            discount: 32.48,
            discountType: 'percentage',
            taxDetails: { cgst: 25.53, sgst: 25.53, igst: 0, vat: 0, total: 51.06 },
            total: 663.02,
            status: 'sent',
            paidAmount: 0,
            currency: 'AED',
            exchangeRate: 1,
          },
          // Proforma Invoice
          {
            id: generateId(),
            number: 'PRO-001',
            type: 'proforma',
            customer: 'TechStart Inc',
            customerId: customers[1]?.id || '',
            date: new Date().toISOString(),
            dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
            items: [
              { id: generateId(), name: 'Rice 5kg', quantity: 100, unit: 'bag', price: 18.99, discount: 8, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 43.72, sgst: 43.72, igst: 0, vat: 0, total: 1834.43, hsnCode: '1006' },
            ],
            subtotal: 1899.00,
            discount: 151.92,
            discountType: 'percentage',
            taxDetails: { cgst: 43.72, sgst: 43.72, igst: 0, vat: 0, total: 87.44 },
            total: 1834.43,
            status: 'sent',
            paidAmount: 0,
            currency: 'AED',
            exchangeRate: 1,
          },
          // Credit Note
          {
            id: generateId(),
            number: 'CN-001',
            type: 'credit_note',
            customer: 'Global Retail',
            customerId: customers[2]?.id || '',
            date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7).toISOString(),
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            items: [
              { id: generateId(), name: 'Fresh Bread Loaf', quantity: 10, unit: 'piece', price: 3.49, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 0.87, sgst: 0.87, igst: 0, vat: 0, total: 36.64, hsnCode: '1905' },
            ],
            subtotal: 34.90,
            discount: 0,
            discountType: 'percentage',
            taxDetails: { cgst: 0.87, sgst: 0.87, igst: 0, vat: 0, total: 1.74 },
            total: 36.64,
            status: 'sent',
            paidAmount: 0,
            currency: 'AED',
            exchangeRate: 1,
            notes: 'Credit for returned stale bread',
          },
        
        // Purchase Invoices
        {
          id: generateId(),
          number: 'PI-0001',
          type: 'purchase',
          customer: suppliers[0]?.name || 'ABC Supplies Ltd',
          supplierId: suppliers[0]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 15).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 15).toISOString(),
          items: [
            { id: generateId(), productId: inventory[0]?.id, name: 'Organic Milk 1L', quantity: 200, unit: 'piece', price: 3.50, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 17.50, sgst: 17.50, igst: 0, vat: 0, total: 735.00, hsnCode: '0401' },
            { id: generateId(), productId: inventory[1]?.id, name: 'Fresh Bread Loaf', quantity: 100, unit: 'piece', price: 2.00, discount: 5, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 4.75, sgst: 4.75, igst: 0, vat: 0, total: 199.50, hsnCode: '1905' },
          ],
          subtotal: 890.00,
          discount: 10.00,
          discountType: 'fixed',
          taxDetails: { cgst: 22.25, sgst: 22.25, igst: 0, vat: 0, total: 44.50 },
          total: 924.50,
          status: 'paid',
          paidAmount: 924.50,
          currency: 'AED',
          exchangeRate: 1,
          notes: 'Regular monthly stock replenishment',
        },
        {
          id: generateId(),
          number: 'PI-0002',
          type: 'purchase',
          customer: suppliers[1]?.name || 'XYZ Materials',
          supplierId: suppliers[1]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 10).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 20).toISOString(),
          items: [
            { id: generateId(), productId: inventory[2]?.id, name: 'Premium Cheese 500g', quantity: 50, unit: 'piece', price: 8.50, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 12, cgst: 25.50, sgst: 25.50, igst: 0, vat: 0, total: 476.00, hsnCode: '0406' },
            { id: generateId(), productId: inventory[3]?.id, name: 'Olive Oil 1L', quantity: 100, unit: 'bottle', price: 10.00, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 25.00, sgst: 25.00, igst: 0, vat: 0, total: 1050.00, hsnCode: '1509' },
          ],
          subtotal: 1425.00,
          discount: 0,
          discountType: 'percentage',
          taxDetails: { cgst: 50.50, sgst: 50.50, igst: 0, vat: 0, total: 101.00 },
          total: 1526.00,
          status: 'partial',
          paidAmount: 1000.00,
          currency: 'AED',
          exchangeRate: 1,
        },
        {
          id: generateId(),
          number: 'PI-0003',
          type: 'purchase',
          customer: suppliers[0]?.name || 'ABC Supplies Ltd',
          supplierId: suppliers[0]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 25).toISOString(),
          items: [
            { id: generateId(), productId: inventory[4]?.id, name: 'Rice 5kg', quantity: 80, unit: 'bag', price: 12.00, discount: 2, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 23.52, sgst: 23.52, igst: 0, vat: 0, total: 987.84, hsnCode: '1006' },
          ],
          subtotal: 960.00,
          discount: 19.20,
          discountType: 'percentage',
          taxDetails: { cgst: 23.52, sgst: 23.52, igst: 0, vat: 0, total: 47.04 },
          total: 987.84,
          status: 'sent',
          paidAmount: 0,
          currency: 'AED',
          exchangeRate: 1,
          notes: 'Bulk order for upcoming festival season',
        },
        {
          id: generateId(),
          number: 'PI-0004',
          type: 'purchase',
          customer: suppliers[2]?.name || 'Tech Solutions',
          supplierId: suppliers[2]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 20).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 5).toISOString(),
          items: [
            { id: generateId(), name: 'Office Computer', quantity: 2, unit: 'piece', price: 800.00, discount: 5, discountType: 'percentage', taxType: 'gst', taxRate: 18, cgst: 136.80, sgst: 136.80, igst: 0, vat: 0, total: 1793.60, hsnCode: '8471' },
            { id: generateId(), name: 'Office Desk', quantity: 3, unit: 'piece', price: 250.00, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 18, cgst: 67.50, sgst: 67.50, igst: 0, vat: 0, total: 885.00, hsnCode: '9403' },
          ],
          subtotal: 2270.00,
          discount: 80.00,
          discountType: 'fixed',
          taxDetails: { cgst: 204.30, sgst: 204.30, igst: 0, vat: 0, total: 408.60 },
          total: 2598.60,
          status: 'overdue',
          paidAmount: 0,
          currency: 'AED',
          exchangeRate: 1,
          notes: 'Office equipment purchase',
        },
        {
          id: generateId(),
          number: 'PI-0005',
          type: 'purchase',
          customer: suppliers[1]?.name || 'XYZ Materials',
          supplierId: suppliers[1]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 27).toISOString(),
          items: [
            { id: generateId(), productId: inventory[5]?.id, name: 'Fresh Apples 1kg', quantity: 150, unit: 'kg', price: 3.50, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 0, cgst: 0, sgst: 0, igst: 0, vat: 0, total: 525.00, hsnCode: '0808' },
          ],
          subtotal: 525.00,
          discount: 0,
          discountType: 'percentage',
          taxDetails: { cgst: 0, sgst: 0, igst: 0, vat: 0, total: 0 },
          total: 525.00,
          status: 'sent',
          paidAmount: 0,
          currency: 'AED',
          exchangeRate: 1,
        },
        
        // Import Purchase Invoice
        {
          id: generateId(),
          number: 'PI-IMP-0001',
          type: 'purchase',
          customer: 'Global Imports Ltd',
          supplierId: suppliers[0]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 25).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5).toISOString(),
          items: [
            { id: generateId(), name: 'Italian Pasta 500g', quantity: 500, unit: 'pack', price: 2.50, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 31.25, sgst: 31.25, igst: 0, vat: 0, total: 1312.50, hsnCode: '1902' },
            { id: generateId(), name: 'French Wine 750ml', quantity: 100, unit: 'bottle', price: 15.00, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 28, cgst: 210.00, sgst: 210.00, igst: 0, vat: 0, total: 1920.00, hsnCode: '2204' },
          ],
          subtotal: 2750.00,
          discount: 0,
          discountType: 'percentage',
          taxDetails: { cgst: 241.25, sgst: 241.25, igst: 0, vat: 0, total: 482.50 },
          total: 3732.50,
          status: 'paid',
          paidAmount: 3732.50,
          currency: 'AED',
          exchangeRate: 1,
          isImport: true,
          importDetails: {
            billOfEntry: 'BOE-2026-000123',
            portOfEntry: 'Los Angeles Port',
            customsDuty: 350.00,
            shippingCharges: 200.00,
            insuranceCharges: 50.00,
          },
          notes: 'Import shipment from Europe',
        },
        
        // Purchase Returns
        {
          id: generateId(),
          number: 'PR-0001',
          type: 'purchase_return',
          customer: suppliers[0]?.name || 'ABC Supplies Ltd',
          supplierId: suppliers[0]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 12).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 18).toISOString(),
          linkedInvoiceId: 'PI-0001',
          items: [
            { id: generateId(), productId: inventory[0]?.id, name: 'Organic Milk 1L', quantity: 20, unit: 'piece', price: 3.50, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 1.75, sgst: 1.75, igst: 0, vat: 0, total: 73.50, hsnCode: '0401', batchNumber: 'BATCH-RET-001' },
          ],
          subtotal: 70.00,
          discount: 0,
          discountType: 'percentage',
          taxDetails: { cgst: 1.75, sgst: 1.75, igst: 0, vat: 0, total: 3.50 },
          total: 73.50,
          status: 'paid',
          paidAmount: 73.50,
          currency: 'AED',
          exchangeRate: 1,
          notes: 'Damaged packaging - 20 units returned to supplier',
        },
        {
          id: generateId(),
          number: 'PR-0002',
          type: 'purchase_return',
          customer: suppliers[1]?.name || 'XYZ Materials',
          supplierId: suppliers[1]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 8).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 22).toISOString(),
          linkedInvoiceId: 'PI-0002',
          items: [
            { id: generateId(), productId: inventory[2]?.id, name: 'Premium Cheese 500g', quantity: 5, unit: 'piece', price: 8.50, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 12, cgst: 2.55, sgst: 2.55, igst: 0, vat: 0, total: 47.60, hsnCode: '0406', batchNumber: 'BATCH-RET-002' },
          ],
          subtotal: 42.50,
          discount: 0,
          discountType: 'percentage',
          taxDetails: { cgst: 2.55, sgst: 2.55, igst: 0, vat: 0, total: 5.10 },
          total: 47.60,
          status: 'sent',
          paidAmount: 0,
          currency: 'AED',
          exchangeRate: 1,
          notes: 'Quality issue - cheese was moldy before expiry date',
        },
        {
          id: generateId(),
          number: 'PR-0003',
          type: 'purchase_return',
          customer: suppliers[0]?.name || 'ABC Supplies Ltd',
          supplierId: suppliers[0]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 28).toISOString(),
          items: [
            { id: generateId(), productId: inventory[1]?.id, name: 'Fresh Bread Loaf', quantity: 15, unit: 'piece', price: 2.00, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 5, cgst: 0.75, sgst: 0.75, igst: 0, vat: 0, total: 31.50, hsnCode: '1905' },
          ],
          subtotal: 30.00,
          discount: 0,
          discountType: 'percentage',
          taxDetails: { cgst: 0.75, sgst: 0.75, igst: 0, vat: 0, total: 1.50 },
          total: 31.50,
          status: 'draft',
          paidAmount: 0,
          currency: 'AED',
          exchangeRate: 1,
          notes: 'Stale bread received - preparing return request',
        },
        {
          id: generateId(),
          number: 'PR-0004',
          type: 'purchase_return',
          customer: suppliers[2]?.name || 'Tech Solutions',
          supplierId: suppliers[2]?.id || '',
          date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 18).toISOString(),
          dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 12).toISOString(),
          linkedInvoiceId: 'PI-0004',
          items: [
            { id: generateId(), name: 'Office Desk', quantity: 1, unit: 'piece', price: 250.00, discount: 0, discountType: 'percentage', taxType: 'gst', taxRate: 18, cgst: 22.50, sgst: 22.50, igst: 0, vat: 0, total: 295.00, hsnCode: '9403' },
          ],
          subtotal: 250.00,
          discount: 0,
          discountType: 'percentage',
          taxDetails: { cgst: 22.50, sgst: 22.50, igst: 0, vat: 0, total: 45.00 },
          total: 295.00,
          status: 'paid',
          paidAmount: 295.00,
          currency: 'AED',
          exchangeRate: 1,
          notes: 'Desk arrived with scratched surface - replaced by supplier',
        },
      ];
      saveToStorage(STORAGE_KEYS.INVOICES, sampleInvoices);
    }

  // Sample Payments
  if (getPayments().length === 0) {
    const customers = getCustomers();
    const invoices = getInvoices();
    const samplePayments: Payment[] = [
      { id: generateId(), type: 'receipt', partyType: 'customer', partyId: customers[0]?.id || '', partyName: customers[0]?.name || 'Customer', date: new Date().toISOString(), amount: 150, paymentMethod: 'Bank Transfer', invoiceId: invoices[0]?.id, invoiceNumber: invoices[0]?.number, isAdvance: false, status: 'completed' },
    ];
    saveToStorage(STORAGE_KEYS.PAYMENTS, samplePayments);
  }

// Sample Delivery Challans
    if (getDeliveryChallans().length === 0) {
      const sampleChallans: DeliveryChallan[] = [
        { id: generateId(), challanNumber: 'DC-0001', customer: 'Acme Corporation', date: new Date().toISOString(), deliveryAddress: '123 Main St, New York, NY', items: [{ name: 'Product A', quantity: 50, unit: 'pcs' }], vehicleNumber: 'ABC-1234', driverName: 'John Driver', status: 'dispatched' },
      ];
      saveToStorage(STORAGE_KEYS.DELIVERY_CHALLANS, sampleChallans);
    }

    // Sample Vehicles
    if (getVehicles().length === 0) {
      const sampleVehicles: Vehicle[] = [
        { id: generateId(), number: 'ABC-1234', type: 'truck', capacity: 5000, capacityUnit: 'kg', isRefrigerated: false, status: 'available' },
        { id: generateId(), number: 'DEF-5678', type: 'van', capacity: 2000, capacityUnit: 'kg', isRefrigerated: true, status: 'available' },
        { id: generateId(), number: 'GHI-9012', type: 'truck', capacity: 8000, capacityUnit: 'kg', isRefrigerated: false, status: 'in_use' },
        { id: generateId(), number: 'JKL-3456', type: 'bike', capacity: 50, capacityUnit: 'kg', isRefrigerated: false, status: 'available' },
      ];
      saveToStorage(STORAGE_KEYS.VEHICLES, sampleVehicles);
    }

    // Sample Employees
    if (getEmployees().length === 0) {
      const sampleEmployees: Employee[] = [
        { id: generateId(), employeeId: 'EMP001', name: 'John Smith', email: 'john.smith@company.com', phone: '+1 234 567 8900', department: 'Sales', designation: 'Sales Manager', joiningDate: '2022-01-15', salary: 5000, salaryType: 'monthly', status: 'active' },
        { id: generateId(), employeeId: 'EMP002', name: 'Sarah Johnson', email: 'sarah.j@company.com', phone: '+1 234 567 8901', department: 'Accounts', designation: 'Accountant', joiningDate: '2022-03-01', salary: 4000, salaryType: 'monthly', status: 'active' },
        { id: generateId(), employeeId: 'EMP003', name: 'Mike Wilson', email: 'mike.w@company.com', phone: '+1 234 567 8902', department: 'Warehouse', designation: 'Warehouse Manager', joiningDate: '2021-06-15', salary: 4500, salaryType: 'monthly', status: 'active' },
        { id: generateId(), employeeId: 'EMP004', name: 'Emily Davis', email: 'emily.d@company.com', phone: '+1 234 567 8903', department: 'HR', designation: 'HR Executive', joiningDate: '2023-01-10', salary: 3500, salaryType: 'monthly', status: 'active' },
        { id: generateId(), employeeId: 'EMP005', name: 'Robert Brown', email: 'robert.b@company.com', phone: '+1 234 567 8904', department: 'Delivery', designation: 'Driver', joiningDate: '2022-08-20', salary: 200, salaryType: 'daily', status: 'active' },
      ];
      saveToStorage(STORAGE_KEYS.EMPLOYEES, sampleEmployees);
    }

    // Sample Delivery Schedules
    if (getDeliverySchedules().length === 0) {
      const orders = getSalesOrders();
      const customers = getCustomers();
      const vehicles = getVehicles();
      const employees = getEmployees();
      const driver = employees.find(e => e.designation === 'Driver');
      
      const sampleSchedules: DeliverySchedule[] = orders.slice(0, 2).map((order, idx) => ({
        id: generateId(),
        scheduleNumber: `DS-${String(idx + 1).padStart(4, '0')}`,
        salesOrderId: order.id,
        orderNumber: order.orderNumber,
        customerId: order.customerId,
        customerName: order.customer,
        scheduledDate: new Date(Date.now() + (idx + 1) * 24 * 60 * 60 * 1000).toISOString(),
        scheduledTime: '10:00',
        deliveryAddress: customers.find(c => c.id === order.customerId)?.address || '123 Main St',
        vehicleId: vehicles[idx % vehicles.length]?.id,
        driverId: driver?.id,
        driverName: driver?.name || 'John Driver',
        status: idx === 0 ? 'delivered' : 'scheduled',
        deliveredAt: idx === 0 ? new Date().toISOString() : undefined,
        podSignature: idx === 0 ? 'John Doe' : undefined,
        podNotes: idx === 0 ? 'Received in good condition' : undefined,
      }));
      saveToStorage(STORAGE_KEYS.DELIVERY_SCHEDULES, sampleSchedules);
    }

    // Sample Import Purchase Orders
    const purchaseOrders = getPurchaseOrders();
    const hasImports = purchaseOrders.some(po => po.isImport);
    if (!hasImports) {
      const suppliers = getSuppliers();
      const inventory = getInventory();
      const importPOs: PurchaseOrder[] = [
        {
          id: generateId(),
          orderNumber: 'IMP-0001',
          supplierId: suppliers[0]?.id || '',
          supplierName: 'Global Imports Ltd',
          date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          items: [
            { productId: inventory[3]?.id || '', productName: 'Olive Oil 1L', quantity: 500, receivedQuantity: 500, price: 8.00, total: 4000 },
          ],
          total: 4850,
          status: 'received',
          isImport: true,
          importDetails: {
            billOfEntry: 'BOE-2024-001234',
            portOfEntry: 'Los Angeles Port',
            customsDuty: 400,
            shippingCharges: 350,
            insuranceCharges: 100,
          },
        },
        {
          id: generateId(),
          orderNumber: 'IMP-0002',
          supplierId: suppliers[1]?.id || '',
          supplierName: 'European Foods GmbH',
          date: new Date().toISOString(),
          expectedDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
          items: [
            { productId: inventory[2]?.id || '', productName: 'Premium Cheese 500g', quantity: 200, receivedQuantity: 0, price: 6.50, total: 1300 },
          ],
          total: 1750,
          status: 'partial',
          isImport: true,
          importDetails: {
            billOfEntry: 'BOE-2024-001567',
            portOfEntry: 'New York Port',
            customsDuty: 250,
            shippingCharges: 150,
            insuranceCharges: 50,
          },
        },
      ];
      const allPOs = [...purchaseOrders, ...importPOs];
      saveToStorage(STORAGE_KEYS.PURCHASE_ORDERS, allPOs);
    }

    // Sample Stock Issues (Damaged/Expired)
    const stockIssuesKey = 'erp_stock_issues';
    const existingIssues = localStorage.getItem(stockIssuesKey);
    if (!existingIssues) {
      const inventory = getInventory();
      const warehouses = getWarehouses();
      const stockIssues = [
        {
          id: generateId(),
          productId: inventory[1]?.id || '',
          productName: inventory[1]?.name || 'Fresh Bread Loaf',
          batchNumber: 'BATCH-EXP-001',
          type: 'expired',
          quantity: 15,
          reason: 'Product past expiry date',
          reportedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          warehouseId: warehouses[0]?.id,
          value: 15 * 2.00,
        },
        {
          id: generateId(),
          productId: inventory[5]?.id || '',
          productName: inventory[5]?.name || 'Fresh Apples 1kg',
          type: 'near_expiry',
          quantity: 10,
          reason: 'Expiring in 5 days',
          reportedDate: new Date().toISOString(),
          status: 'pending',
          warehouseId: warehouses[1]?.id,
          value: 10 * 3.50,
        },
        {
          id: generateId(),
          productId: inventory[0]?.id || '',
          productName: inventory[0]?.name || 'Organic Milk 1L',
          batchNumber: 'BATCH-DMG-001',
          type: 'damaged',
          quantity: 8,
          reason: 'Packaging damaged during handling',
          reportedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          resolvedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'written_off',
          warehouseId: warehouses[0]?.id,
          value: 8 * 3.50,
        },
      ];
      localStorage.setItem(stockIssuesKey, JSON.stringify(stockIssues));
    }

    // Sample Pricing Tiers
    const tiersKey = 'erp_pricing_tiers';
    const existingTiers = localStorage.getItem(tiersKey);
    if (!existingTiers) {
      const pricingTiers = [
        { id: '1', name: 'Standard', discount: 0 },
        { id: '2', name: 'Silver', discount: 5, minOrderValue: 10000 },
        { id: '3', name: 'Gold', discount: 10, minOrderValue: 50000 },
        { id: '4', name: 'Platinum', discount: 15, minOrderValue: 100000 },
      ];
      localStorage.setItem(tiersKey, JSON.stringify(pricingTiers));
    }

    // Sample Communications
    const commsKey = 'erp_communications';
    const existingComms = localStorage.getItem(commsKey);
    if (!existingComms) {
      const customers = getCustomers();
      const suppliers = getSuppliers();
      const communications = [
        {
          id: generateId(),
          partyId: customers[0]?.id || '',
          partyName: customers[0]?.name || 'Acme Corporation',
          partyType: 'customer',
          type: 'email',
          subject: 'Welcome to our partnership',
          content: 'Thank you for choosing us as your supplier. We look forward to a long and successful business relationship.',
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: 'Admin',
          status: 'completed',
        },
        {
          id: generateId(),
          partyId: customers[0]?.id || '',
          partyName: customers[0]?.name || 'Acme Corporation',
          partyType: 'customer',
          type: 'phone',
          subject: 'Order confirmation call',
          content: 'Called to confirm order SO-0001. Customer confirmed delivery address and requested morning delivery.',
          date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: 'John Smith',
          status: 'completed',
        },
        {
          id: generateId(),
          partyId: customers[1]?.id || '',
          partyName: customers[1]?.name || 'TechStart Inc',
          partyType: 'customer',
          type: 'meeting',
          subject: 'Quarterly business review',
          content: 'Scheduled quarterly review meeting to discuss pricing and volume commitments for next quarter.',
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: 'Admin',
          followUpDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'scheduled',
        },
        {
          id: generateId(),
          partyId: suppliers[0]?.id || '',
          partyName: suppliers[0]?.name || 'ABC Supplies Ltd',
          partyType: 'supplier',
          type: 'email',
          subject: 'Price negotiation',
          content: 'Sent email requesting 5% discount on bulk orders above $10,000. Awaiting response.',
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: 'Sarah Johnson',
          followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
        },
        {
          id: generateId(),
          partyId: customers[2]?.id || '',
          partyName: customers[2]?.name || 'Global Retail',
          partyType: 'customer',
          type: 'sms',
          subject: 'Payment reminder sent',
          content: 'SMS reminder sent for outstanding invoice INV-0015. Amount: $2,500',
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          createdBy: 'System',
          status: 'completed',
        },
      ];
      localStorage.setItem(commsKey, JSON.stringify(communications));
    }

    // Update customers with pricing tiers and custom prices
    const customers = getCustomers();
    const inventory = getInventory();
    if (customers.length > 0 && !customers[0].pricingTier) {
      const updatedCustomers = customers.map((c, idx) => ({
        ...c,
        pricingTier: idx === 0 ? '3' : idx === 1 ? '2' : '1',
        customPrices: idx === 0 ? [
          { productId: inventory[0]?.id || '', price: 4.50 },
          { productId: inventory[3]?.id || '', price: 14.50 },
        ] : undefined,
        paymentTermsId: getPaymentTerms()[idx % 3]?.id,
      }));
      saveToStorage(STORAGE_KEYS.CUSTOMERS, updatedCustomers);
    }

    // Update suppliers with product prices
    const suppliers = getSuppliers();
    if (suppliers.length > 0 && (!suppliers[0].productPrices || suppliers[0].productPrices.length === 0)) {
      const updatedSuppliers = suppliers.map((s, idx) => ({
        ...s,
        paymentTermsId: getPaymentTerms()[idx % 4]?.id,
        productPrices: inventory.slice(idx * 2, idx * 2 + 3).map(p => ({
          productId: p.id,
          price: p.cost * (0.9 + idx * 0.02),
          lastUpdated: new Date().toISOString(),
        })),
      }));
      saveToStorage(STORAGE_KEYS.SUPPLIERS, updatedSuppliers);
    }

    // Sample Backorders
    const orders = getSalesOrders();
    const hasBackorders = orders.some(o => o.isBackorder);
    if (!hasBackorders && orders.length > 0) {
      const partialOrder = orders.find(o => o.status === 'partial');
      if (partialOrder) {
        const backorder: SalesOrder = {
          id: generateId(),
          orderNumber: `BO-${partialOrder.orderNumber}`,
          customer: partialOrder.customer,
          customerId: partialOrder.customerId,
          date: new Date().toISOString(),
          deliveryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
          items: partialOrder.items.filter(i => i.fulfilledQuantity < i.quantity).map(i => ({
            ...i,
            id: generateId(),
            quantity: i.quantity - i.fulfilledQuantity,
            fulfilledQuantity: 0,
            total: (i.quantity - i.fulfilledQuantity) * i.price,
          })),
          total: partialOrder.items.filter(i => i.fulfilledQuantity < i.quantity).reduce((sum, i) => sum + (i.quantity - i.fulfilledQuantity) * i.price, 0),
          status: 'confirmed',
          packingStatus: 'not_started',
          isBackorder: true,
          parentOrderId: partialOrder.id,
        };
        const allOrders = [...orders, backorder];
        saveToStorage(STORAGE_KEYS.SALES_ORDERS, allOrders);
      }
    }

    // Update orders with dispatch details for shipped orders
    const salesOrders = getSalesOrders();
    const vehicles = getVehicles();
    const employees = getEmployees();
    const driver = employees.find(e => e.designation === 'Driver');
    const updatedOrders = salesOrders.map(order => {
      if ((order.status === 'shipped' || order.status === 'delivered') && !order.dispatchDetails?.trackingNumber) {
        return {
          ...order,
          dispatchDetails: {
            dispatchDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            vehicleNumber: vehicles[0]?.number || 'ABC-1234',
            driverName: driver?.name || 'John Driver',
            driverPhone: driver?.phone || '+1 234 567 8904',
            trackingNumber: `TRK${Date.now().toString().slice(-8)}`,
            courierName: 'FastShip Logistics',
            estimatedDelivery: order.deliveryDate,
            actualDelivery: order.status === 'delivered' ? new Date().toISOString() : undefined,
          },
        };
      }
      return order;
    });
      saveToStorage(STORAGE_KEYS.SALES_ORDERS, updatedOrders);

    // Sample Purchase Returns (using erp_purchase_returns storage key for PurchaseReturns page)
    const existingPurchaseReturnsData = localStorage.getItem(purchaseReturnsKey);
    if (!existingPurchaseReturnsData) {
      const purchaseInvoices = getInvoices().filter(i => i.type === 'purchase');
      const samplePurchaseReturns = [
        {
          id: generateId(),
          returnNumber: 'RET-0001',
          purchaseInvoiceId: purchaseInvoices[0]?.id || '',
          purchaseInvoiceNumber: purchaseInvoices[0]?.number || 'PI-0001',
          supplierId: suppliers[0]?.id || '',
          supplierName: suppliers[0]?.name || 'ABC Supplies Ltd',
          date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
          items: [
            { productId: inventory[0]?.id || '', productName: 'Organic Milk 1L', quantity: 20, rate: 3.50, amount: 70.00, reason: 'Damaged packaging' },
          ],
          subtotal: 70.00,
          tax: 3.50,
          total: 73.50,
          status: 'completed',
          notes: 'Damaged packaging - 20 units returned to supplier',
        },
        {
          id: generateId(),
          returnNumber: 'RET-0002',
          purchaseInvoiceId: purchaseInvoices[1]?.id || '',
          purchaseInvoiceNumber: purchaseInvoices[1]?.number || 'PI-0002',
          supplierId: suppliers[1]?.id || '',
          supplierName: suppliers[1]?.name || 'XYZ Materials',
          date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
          items: [
            { productId: inventory[2]?.id || '', productName: 'Premium Cheese 500g', quantity: 5, rate: 8.50, amount: 42.50, reason: 'Quality issue - moldy before expiry' },
          ],
          subtotal: 42.50,
          tax: 5.10,
          total: 47.60,
          status: 'approved',
          notes: 'Quality issue - cheese was moldy before expiry date',
        },
        {
          id: generateId(),
          returnNumber: 'RET-0003',
          purchaseInvoiceId: purchaseInvoices[0]?.id || '',
          purchaseInvoiceNumber: purchaseInvoices[0]?.number || 'PI-0001',
          supplierId: suppliers[0]?.id || '',
          supplierName: suppliers[0]?.name || 'ABC Supplies Ltd',
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          items: [
            { productId: inventory[1]?.id || '', productName: 'Fresh Bread Loaf', quantity: 15, rate: 2.00, amount: 30.00, reason: 'Stale bread received' },
          ],
          subtotal: 30.00,
          tax: 1.50,
          total: 31.50,
          status: 'submitted',
          notes: 'Stale bread received - preparing return request',
        },
        {
          id: generateId(),
          returnNumber: 'RET-0004',
          purchaseInvoiceId: purchaseInvoices[3]?.id || '',
          purchaseInvoiceNumber: purchaseInvoices[3]?.number || 'PI-0004',
          supplierId: suppliers[2]?.id || '',
          supplierName: suppliers[2]?.name || 'Tech Solutions',
          date: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
          items: [
            { productId: '', productName: 'Office Desk', quantity: 1, rate: 250.00, amount: 250.00, reason: 'Scratched surface' },
          ],
          subtotal: 250.00,
          tax: 45.00,
          total: 295.00,
          status: 'completed',
          notes: 'Desk arrived with scratched surface - replaced by supplier',
        },
      ];
      localStorage.setItem(purchaseReturnsKey, JSON.stringify(samplePurchaseReturns));
    }

    // Sample Stock Movements
    if (getStockMovements().length === 0) {
      const sampleMovements: StockMovement[] = [
        { id: generateId(), type: 'in', productId: inventory[0]?.id || '', productName: inventory[0]?.name || 'Organic Milk 1L', quantity: 100, batchNumber: 'BATCH-001', warehouseId: defaultWarehouse?.id || '', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), reference: 'PO-0001', reason: 'Purchase order received' },
        { id: generateId(), type: 'in', productId: inventory[1]?.id || '', productName: inventory[1]?.name || 'Fresh Bread Loaf', quantity: 50, batchNumber: 'BATCH-BRD-01', warehouseId: defaultWarehouse?.id || '', date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), reference: 'PO-0001', reason: 'Purchase order received' },
        { id: generateId(), type: 'out', productId: inventory[0]?.id || '', productName: inventory[0]?.name || 'Organic Milk 1L', quantity: 30, warehouseId: defaultWarehouse?.id || '', date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), reference: 'SO-0001', reason: 'Sales order fulfillment' },
        { id: generateId(), type: 'in', productId: inventory[2]?.id || '', productName: inventory[2]?.name || 'Premium Cheese 500g', quantity: 25, batchNumber: 'BATCH-CH-01', warehouseId: warehouses[1]?.id || defaultWarehouse?.id || '', date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), reference: 'PO-0002', reason: 'Purchase order received' },
        { id: generateId(), type: 'damage', productId: inventory[0]?.id || '', productName: inventory[0]?.name || 'Organic Milk 1L', quantity: 5, warehouseId: defaultWarehouse?.id || '', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), reason: 'Damaged during handling' },
        { id: generateId(), type: 'out', productId: inventory[1]?.id || '', productName: inventory[1]?.name || 'Fresh Bread Loaf', quantity: 20, warehouseId: defaultWarehouse?.id || '', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), reference: 'SO-0002', reason: 'Sales order fulfillment' },
        { id: generateId(), type: 'transfer', productId: inventory[3]?.id || '', productName: inventory[3]?.name || 'Olive Oil 1L', quantity: 15, warehouseId: defaultWarehouse?.id || '', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), reference: 'ST-0001', reason: 'Transfer to cold storage' },
        { id: generateId(), type: 'adjustment', productId: inventory[4]?.id || '', productName: inventory[4]?.name || 'Rice 5kg', quantity: 5, warehouseId: defaultWarehouse?.id || '', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), reason: 'Inventory count adjustment' },
        { id: generateId(), type: 'in', productId: inventory[5]?.id || '', productName: inventory[5]?.name || 'Fresh Apples 1kg', quantity: 40, batchNumber: 'BATCH-APP-01', warehouseId: warehouses[1]?.id || defaultWarehouse?.id || '', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), reference: 'PO-0003', reason: 'Purchase order received' },
        { id: generateId(), type: 'expiry', productId: inventory[1]?.id || '', productName: inventory[1]?.name || 'Fresh Bread Loaf', quantity: 10, warehouseId: defaultWarehouse?.id || '', date: new Date().toISOString(), reason: 'Expired items removed' },
      ];
      saveToStorage(STORAGE_KEYS.STOCK_MOVEMENTS, sampleMovements);
    }

    // Sample Attendance Data
    if (getAttendance().length === 0) {
      const today = new Date();
      const sampleAttendance: Attendance[] = [];
      const empList = getEmployees();
      
      for (let day = 0; day < 7; day++) {
        const date = new Date(today);
        date.setDate(date.getDate() - day);
        const dateStr = date.toISOString().split('T')[0];
        
        empList.forEach(emp => {
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;
          const random = Math.random();
          
          if (isWeekend) {
            sampleAttendance.push({
              id: generateId(),
              employeeId: emp.id,
              employeeName: emp.name,
              date: dateStr,
              status: 'holiday',
              hoursWorked: 0,
            });
          } else if (random > 0.9) {
            sampleAttendance.push({
              id: generateId(),
              employeeId: emp.id,
              employeeName: emp.name,
              date: dateStr,
              status: 'absent',
              hoursWorked: 0,
              notes: 'Unplanned absence',
            });
          } else if (random > 0.8) {
            sampleAttendance.push({
              id: generateId(),
              employeeId: emp.id,
              employeeName: emp.name,
              date: dateStr,
              checkIn: '09:00',
              checkOut: '13:00',
              status: 'half_day',
              hoursWorked: 4,
              notes: 'Half day leave',
            });
          } else {
            const checkIn = `0${8 + Math.floor(Math.random() * 2)}:${Math.floor(Math.random() * 30).toString().padStart(2, '0')}`;
            const checkOut = `1${7 + Math.floor(Math.random() * 2)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`;
            const hours = 8 + Math.random() * 2;
            sampleAttendance.push({
              id: generateId(),
              employeeId: emp.id,
              employeeName: emp.name,
              date: dateStr,
              checkIn,
              checkOut,
              status: 'present',
              hoursWorked: parseFloat(hours.toFixed(1)),
              overtime: hours > 9 ? parseFloat((hours - 9).toFixed(1)) : 0,
            });
          }
        });
      }
      saveToStorage(STORAGE_KEYS.ATTENDANCE, sampleAttendance);
    }

    // Sample Refunds
    if (getRefunds().length === 0) {
      const sampleRefunds: Refund[] = [
        {
          id: generateId(),
          refundNumber: 'REF-0001',
          type: 'customer',
          partyId: customers[0]?.id || '',
          partyName: customers[0]?.name || 'Acme Corporation',
          date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          amount: 150.00,
          reason: 'Product damaged during shipping',
          status: 'processed',
          paymentMethod: 'Bank Transfer',
          processedDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
          notes: 'Full refund for damaged items in order SO-0001',
        },
        {
          id: generateId(),
          refundNumber: 'REF-0002',
          type: 'customer',
          partyId: customers[1]?.id || '',
          partyName: customers[1]?.name || 'TechStart Inc',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          amount: 75.50,
          reason: 'Wrong product delivered',
          status: 'approved',
          notes: 'Customer received wrong item - approved for refund',
        },
        {
          id: generateId(),
          refundNumber: 'REF-0003',
          type: 'supplier',
          partyId: suppliers[0]?.id || '',
          partyName: suppliers[0]?.name || 'ABC Supplies Ltd',
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          amount: 200.00,
          reason: 'Returned defective goods',
          status: 'pending',
          notes: 'Awaiting supplier confirmation',
        },
      ];
      saveToStorage(STORAGE_KEYS.REFUNDS, sampleRefunds);
    }

    // Sample Fuel Expenses
    if (getFuelExpenses().length === 0) {
      const vehiclesList = getVehicles();
      const sampleFuelExpenses: FuelExpense[] = [
        { id: generateId(), vehicleId: vehiclesList[0]?.id || '', vehicleNumber: vehiclesList[0]?.number || 'ABC-1234', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), fuelType: 'diesel', quantity: 80, rate: 1.45, amount: 116.00, odometer: 45320, station: 'Emirates Petrol Station' },
        { id: generateId(), vehicleId: vehiclesList[1]?.id || '', vehicleNumber: vehiclesList[1]?.number || 'DEF-5678', date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), fuelType: 'diesel', quantity: 50, rate: 1.48, amount: 74.00, odometer: 32150, station: 'ADNOC Service Station' },
        { id: generateId(), vehicleId: vehiclesList[0]?.id || '', vehicleNumber: vehiclesList[0]?.number || 'ABC-1234', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), fuelType: 'diesel', quantity: 75, rate: 1.46, amount: 109.50, odometer: 46100, station: 'Emirates Petrol Station' },
        { id: generateId(), vehicleId: vehiclesList[2]?.id || '', vehicleNumber: vehiclesList[2]?.number || 'GHI-9012', date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), fuelType: 'diesel', quantity: 100, rate: 1.44, amount: 144.00, odometer: 78500, station: 'ENOC Station' },
        { id: generateId(), vehicleId: vehiclesList[3]?.id || '', vehicleNumber: vehiclesList[3]?.number || 'JKL-3456', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), fuelType: 'petrol', quantity: 15, rate: 1.55, amount: 23.25, odometer: 12300, station: 'Emarat Petrol' },
        { id: generateId(), vehicleId: vehiclesList[0]?.id || '', vehicleNumber: vehiclesList[0]?.number || 'ABC-1234', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), fuelType: 'diesel', quantity: 85, rate: 1.47, amount: 124.95, odometer: 46950, station: 'ADNOC Service Station' },
        { id: generateId(), vehicleId: vehiclesList[1]?.id || '', vehicleNumber: vehiclesList[1]?.number || 'DEF-5678', date: new Date().toISOString(), fuelType: 'diesel', quantity: 55, rate: 1.46, amount: 80.30, odometer: 33200, station: 'Emirates Petrol Station' },
      ];
      saveToStorage(STORAGE_KEYS.FUEL_EXPENSES, sampleFuelExpenses);
    }

    // Sample Journal Entries
    if (getJournalEntries().length === 0) {
      const sampleJournalEntries: JournalEntry[] = [
        {
          id: generateId(),
          entryNumber: 'JV-0001',
          date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          description: 'Recording monthly rent expense',
          reference: 'RENT-JAN',
          entries: [
            { id: generateId(), accountCode: '6100', accountName: 'Rent Expense', debit: 3500, credit: 0 },
            { id: generateId(), accountCode: '1100', accountName: 'Bank Account', debit: 0, credit: 3500 },
          ],
          status: 'posted',
          postedDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: generateId(),
          entryNumber: 'JV-0002',
          date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          description: 'Recording sales revenue',
          reference: 'INV-001',
          entries: [
            { id: generateId(), accountCode: '1200', accountName: 'Accounts Receivable', debit: 1500, credit: 0 },
            { id: generateId(), accountCode: '4000', accountName: 'Sales Revenue', debit: 0, credit: 1500 },
          ],
          status: 'posted',
          postedDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: generateId(),
          entryNumber: 'JV-0003',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          description: 'Recording supplier payment',
          reference: 'PAY-SUP-001',
          entries: [
            { id: generateId(), accountCode: '2000', accountName: 'Accounts Payable', debit: 2500, credit: 0 },
            { id: generateId(), accountCode: '1100', accountName: 'Bank Account', debit: 0, credit: 2500 },
          ],
          status: 'posted',
          postedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: generateId(),
          entryNumber: 'JV-0004',
          date: new Date().toISOString(),
          description: 'Adjusting entry for prepaid insurance',
          entries: [
            { id: generateId(), accountCode: '6500', accountName: 'Insurance Expense', debit: 500, credit: 0 },
            { id: generateId(), accountCode: '1400', accountName: 'Prepaid Expenses', debit: 0, credit: 500 },
          ],
          status: 'draft',
        },
      ];
      saveToStorage(STORAGE_KEYS.JOURNAL_ENTRIES, sampleJournalEntries);
    }

    // Sample Cash Book Entries
    if (getCashBookEntries().length === 0) {
      let balance = 5000;
      const sampleCashEntries: CashBookEntry[] = [
        { id: generateId(), date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'CV-0001', type: 'receipt', partyName: 'Acme Corporation', description: 'Cash received for invoice INV-001', amount: 500, balance: balance += 500, accountId: '1010' },
        { id: generateId(), date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'CV-0002', type: 'payment', partyName: 'Office Supplies Store', description: 'Office supplies purchase', amount: 75, balance: balance -= 75, accountId: '1010' },
        { id: generateId(), date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'CV-0003', type: 'receipt', partyName: 'Walk-in Customer', description: 'Cash sale', amount: 250, balance: balance += 250, accountId: '1010' },
        { id: generateId(), date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'CV-0004', type: 'payment', partyName: 'Courier Service', description: 'Delivery charges', amount: 45, balance: balance -= 45, accountId: '1010' },
        { id: generateId(), date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'CV-0005', type: 'receipt', partyName: 'TechStart Inc', description: 'Partial payment received', amount: 1000, balance: balance += 1000, accountId: '1010' },
        { id: generateId(), date: new Date().toISOString(), voucherNumber: 'CV-0006', type: 'payment', partyName: 'Staff Lunch', description: 'Team lunch expense', amount: 85, balance: balance -= 85, accountId: '1010' },
      ];
      saveToStorage(STORAGE_KEYS.CASH_BOOK, sampleCashEntries);
    }

    // Sample Bank Book Entries
    if (getBankBookEntries().length === 0) {
      let bankBalance = 125000;
      const sampleBankEntries: BankBookEntry[] = [
        { id: generateId(), date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'BV-0001', type: 'deposit', partyName: 'Acme Corporation', description: 'Invoice payment received', debit: 5000, credit: 0, balance: bankBalance += 5000, accountId: '1100', isCleared: true, clearanceDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() },
        { id: generateId(), date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'BV-0002', type: 'withdrawal', partyName: 'ABC Supplies Ltd', description: 'Supplier payment', debit: 0, credit: 2500, balance: bankBalance -= 2500, accountId: '1100', chequeNumber: 'CHQ-001', isCleared: true, clearanceDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
        { id: generateId(), date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'BV-0003', type: 'charge', description: 'Bank service charges', debit: 0, credit: 25, balance: bankBalance -= 25, accountId: '1100', isCleared: true },
        { id: generateId(), date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'BV-0004', type: 'deposit', partyName: 'TechStart Inc', description: 'Wire transfer received', debit: 8500, credit: 0, balance: bankBalance += 8500, accountId: '1100', isCleared: true, clearanceDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
        { id: generateId(), date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'BV-0005', type: 'withdrawal', partyName: 'Landlord', description: 'Monthly rent payment', debit: 0, credit: 3500, balance: bankBalance -= 3500, accountId: '1100', chequeNumber: 'CHQ-002', isCleared: true },
        { id: generateId(), date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'BV-0006', type: 'interest', description: 'Interest credit', debit: 150, credit: 0, balance: bankBalance += 150, accountId: '1100', isCleared: true },
        { id: generateId(), date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), voucherNumber: 'BV-0007', type: 'withdrawal', partyName: 'XYZ Materials', description: 'Supplier payment - pending', debit: 0, credit: 1500, balance: bankBalance -= 1500, accountId: '1100', chequeNumber: 'CHQ-003', isCleared: false },
      ];
      saveToStorage(STORAGE_KEYS.BANK_BOOK, sampleBankEntries);
    }
}
