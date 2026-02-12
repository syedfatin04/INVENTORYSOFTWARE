import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, ProtectedRoute } from "@/lib/auth";
import { RoleProtectedRoute } from "@/components/RoleProtectedRoute";
import Index from "./pages/Index";
import Inventory from "./pages/Inventory";
import Income from "./pages/Income";
import Expenses from "./pages/Expenses";
import PettyCash from "./pages/PettyCash";
import ProfitLoss from "./pages/ProfitLoss";
import Invoices from "./pages/Invoices";
import Customers from "./pages/Customers";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import RoutesFleet from "./pages/RoutesFleet";
import HRM from "./pages/HRM";
import GeneralLedger from "./pages/GeneralLedger";
import BankCash from "./pages/BankCash";
import TaxReports from "./pages/TaxReports";
import PurchaseOrders from "./pages/PurchaseOrders";
import Suppliers from "./pages/Suppliers";
import GRN from "./pages/GRN";
import SalesOrders from "./pages/SalesOrders";
import Quotations from "./pages/Quotations";
import HSNSACCodes from "./pages/HSNSACCodes";
import Warehouses from "./pages/Warehouses";
import Payments from "./pages/Payments";
import NotFound from "./pages/NotFound";
import PurchaseInvoices from "./pages/PurchaseInvoices";
import PurchaseReturns from "./pages/PurchaseReturns";
import PaymentReminders from "./pages/PaymentReminders";
import OverdueAlerts from "./pages/OverdueAlerts";
import PartyOutstandingReport from "./pages/PartyOutstandingReport";
import ExpenseReports from "./pages/ExpenseReports";
import InvoiceProfitReport from "./pages/InvoiceProfitReport";
import RolesPermissions from "./pages/RolesPermissions";
import FinancialPeriodClosing from "./pages/FinancialPeriodClosing";
import MultiCompanyAccounting from "./pages/MultiCompanyAccounting";
import DamagedExpiredStock from "./pages/DamagedExpiredStock";
import ImportPurchases from "./pages/ImportPurchases";
import DispatchTracking from "./pages/DispatchTracking";
import BackorderManagement from "./pages/BackorderManagement";
import PartyRateSettings from "./pages/PartyRateSettings";
import PaymentTermsManagement from "./pages/PaymentTermsManagement";
import CommunicationHistory from "./pages/CommunicationHistory";
import Reports from "./pages/Reports";
import Staff from "./pages/Staff";
import AttendancePage from "./pages/Attendance";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><RoleProtectedRoute path="/"><Index /></RoleProtectedRoute></ProtectedRoute>} />
            <Route path="/invoices" element={<ProtectedRoute><RoleProtectedRoute path="/invoices"><Invoices /></RoleProtectedRoute></ProtectedRoute>} />
            <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
            <Route path="/income" element={<ProtectedRoute><Income /></ProtectedRoute>} />
            <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
            <Route path="/petty-cash" element={<ProtectedRoute><PettyCash /></ProtectedRoute>} />
            <Route path="/pnl" element={<ProtectedRoute><ProfitLoss /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
              <Route path="/customers" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><RoleProtectedRoute path="/settings"><Settings /></RoleProtectedRoute></ProtectedRoute>} />
            <Route path="/sales-orders" element={<ProtectedRoute><SalesOrders /></ProtectedRoute>} />
            <Route path="/quotations" element={<ProtectedRoute><RoleProtectedRoute path="/quotations"><Quotations /></RoleProtectedRoute></ProtectedRoute>} />
            <Route path="/purchase-orders" element={<ProtectedRoute><PurchaseOrders /></ProtectedRoute>} />
            <Route path="/suppliers" element={<ProtectedRoute><Suppliers /></ProtectedRoute>} />
            <Route path="/grn" element={<ProtectedRoute><GRN /></ProtectedRoute>} />
            <Route path="/ledger" element={<ProtectedRoute><GeneralLedger /></ProtectedRoute>} />
            <Route path="/bank-cash" element={<ProtectedRoute><BankCash /></ProtectedRoute>} />
            <Route path="/tax-reports" element={<ProtectedRoute><TaxReports /></ProtectedRoute>} />
            <Route path="/hrm" element={<ProtectedRoute><RoleProtectedRoute path="/hrm"><HRM /></RoleProtectedRoute></ProtectedRoute>} />
            <Route path="/routes" element={<ProtectedRoute><RoleProtectedRoute path="/routes"><RoutesFleet /></RoleProtectedRoute></ProtectedRoute>} />
            <Route path="/hsn-sac" element={<ProtectedRoute><HSNSACCodes /></ProtectedRoute>} />
            <Route path="/warehouses" element={<ProtectedRoute><Warehouses /></ProtectedRoute>} />
            <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
            <Route path="/purchase-invoices" element={<ProtectedRoute><PurchaseInvoices /></ProtectedRoute>} />
            <Route path="/purchase-returns" element={<ProtectedRoute><PurchaseReturns /></ProtectedRoute>} />
            <Route path="/payment-reminders" element={<ProtectedRoute><PaymentReminders /></ProtectedRoute>} />
            <Route path="/overdue-alerts" element={<ProtectedRoute><OverdueAlerts /></ProtectedRoute>} />
            <Route path="/party-outstanding" element={<ProtectedRoute><PartyOutstandingReport /></ProtectedRoute>} />
            <Route path="/expense-reports" element={<ProtectedRoute><ExpenseReports /></ProtectedRoute>} />
            <Route path="/invoice-profit" element={<ProtectedRoute><InvoiceProfitReport /></ProtectedRoute>} />
            <Route path="/roles" element={<ProtectedRoute><RolesPermissions /></ProtectedRoute>} />
            <Route path="/financial-periods" element={<ProtectedRoute><FinancialPeriodClosing /></ProtectedRoute>} />
            <Route path="/multi-company" element={<ProtectedRoute><MultiCompanyAccounting /></ProtectedRoute>} />
            <Route path="/damaged-expired" element={<ProtectedRoute><DamagedExpiredStock /></ProtectedRoute>} />
            <Route path="/import-purchases" element={<ProtectedRoute><ImportPurchases /></ProtectedRoute>} />
            <Route path="/dispatch-tracking" element={<ProtectedRoute><DispatchTracking /></ProtectedRoute>} />
            <Route path="/backorders" element={<ProtectedRoute><BackorderManagement /></ProtectedRoute>} />
            <Route path="/party-rates" element={<ProtectedRoute><PartyRateSettings /></ProtectedRoute>} />
            <Route path="/payment-terms" element={<ProtectedRoute><PaymentTermsManagement /></ProtectedRoute>} />
<Route path="/communications" element={<ProtectedRoute><CommunicationHistory /></ProtectedRoute>} />
              <Route path="/staff" element={<ProtectedRoute><Staff /></ProtectedRoute>} />
              <Route path="/attendance" element={<ProtectedRoute><AttendancePage /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
