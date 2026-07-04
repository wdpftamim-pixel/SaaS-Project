import React from "react"
import { Toaster } from "@/components/ui/sonner"
import axios from "axios"
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import MainLayout from "./components/layouts/MainLayout"
import Profile from "./pages/Profile"
import Login from "./pages/Login"

// --- Pages Imports 
import Dashboard from "./pages/Dashboard"
import Categories from "./pages/Categories"
import Brands from "./pages/Brands"
import Units from "./pages/Units" 
import Products from "./pages/Products"
import ProductVariants from "./pages/ProductVariants"
import PrintBarcode from "./pages/PrintBarcode"
import Branches from "./pages/Branches"
import StockAdjustments from "./pages/StockAdjustments"
import StockTransfers from "./pages/StockTransfers"
import LowStockAlerts from "./pages/LowStockAlerts"
import ExpiryTracking from "./pages/ExpiryTracking"
import SerialTracking from "./pages/SerialTracking"
import BulkImport from "./pages/BulkImport"
import Suppliers from "./pages/Suppliers"
import SupplierGroups from "./pages/SupplierGroups"
import SupplierLedgers from "./pages/SupplierLedgers"
import SupplierPaymentHistory from "./pages/SupplierPaymentHistory"
import SupplierOutstanding from "./pages/SupplierOutstanding"
import CustomerGroups from "./pages/CustomerGroups"
import Customers from "./pages/Customers"
import CustomerLedgers from "./pages/CustomerLedgers"
import CustomerOutstanding from "./pages/CustomerOutstanding"
import CustomerCreditLimits from "./pages/CustomerCreditLimits"
import CustomerLoyalty from "./pages/CustomerLoyalty"
import CreatePurchase from "./pages/CreatePurchase"
import PurchaseOrders from "./pages/PurchaseOrders"
import DuePayments from "./pages/DuePayments"
import PurchaseReturns from "./pages/PurchaseReturns"
import PurchaseGRN from "./pages/PurchaseGRN"
import PurchaseInvoices from "./pages/PurchaseInvoices"
import EditPurchase from "./pages/EditPurchase"
import CreateSale from "./pages/CreateSale"
import AllSales from "./pages/AllSales"
import DueCollections from "./pages/DueCollections"
import SalesReturns from "./pages/SalesReturns"
import EditSale from "./pages/EditSale"
import CreateQuotation from "./pages/CreateQuotation"
import Quotations from "./pages/Quotations"
import CreateProforma from "./pages/CreateProforma"
import ProformaInvoices from "./pages/ProformaInvoices"
import CreateDeliveryNote from "./pages/CreateDeliveryNote"
import DeliveryNotes from "./pages/DeliveryNotes"
import ExpenseCategories from "./pages/ExpenseCategories"
import IncomeExpense from "./pages/IncomeExpense"
import CashRegisters from "./pages/CashRegisters"
import TaxVatManagement from "./pages/TaxVatManagement"
import BankAccounts from "./pages/BankAccounts"
import ChartOfAccounts from "./pages/ChartOfAccounts"
import CashFlowStatement from "./pages/CashFlowStatement"
import BalanceSheet from "./pages/BalanceSheet"
import DayEndClosing from "./pages/DayEndClosing"
import POSTerminal from "./pages/pos/POSTerminal"
import DraftOrders from "./pages/pos/DraftOrders"
import OfflineSync from "./pages/pos/OfflineSync"
import ExchangeReturns from "./pages/pos/ExchangeReturns"
import EmployeeList from './pages/hr/EmployeeList';
import Attendance from './pages/hr/Attendance';
import LeaveManagement from './pages/hr/LeaveManagement';
import SalarySetup from './pages/hr/SalarySetup';
import PayrollRun from './pages/hr/PayrollRun';
import PaySlips from './pages/hr/PaySlips';
import SalesReport from './pages/reports/SalesReport';
import PurchaseReport from './pages/reports/PurchaseReport';
import StockReport from './pages/reports/StockReport';
import ProfitLossReport from './pages/reports/ProfitLossReport';
import CustomerReport from './pages/reports/CustomerReport';
import SupplierReport from './pages/reports/SupplierReport';
import TaxReport from './pages/reports/TaxReport';
import TopProductsReport from './pages/reports/TopProductsReport';
import CashFlowReport from './pages/reports/CashFlowReport';
import AuditLogs from './pages/reports/AuditLogs';
import BusinessProfile from './pages/settings/BusinessProfile';
import UsersRoles from './pages/settings/UsersRoles';
import PaymentMethods from './pages/settings/PaymentMethods';
import InvoiceTemplates from './pages/settings/InvoiceTemplates';
import CommunicationSettings from './pages/settings/CommunicationSettings';
import BarcodeFormats from './pages/settings/BarcodeFormats';
import ApiWebhooks from './pages/settings/ApiWebhooks';
import LocalizationSettings from './pages/settings/LocalizationSettings';
import BackupRestore from './pages/settings/BackupRestore';
import SaasDashboard from './pages/saas/SaasDashboard';
import TenantList from "./pages/saas/TenantList";
import SubscriptionPlans from "./pages/saas/SubscriptionPlans";
import BillingPayments from "./pages/saas/BillingPayments";
import DomainManagement from "./pages/saas/DomainManagement";
import FeatureToggles from "./pages/saas/FeatureToggles";
import SupportTickets from "./pages/saas/SupportTickets";
import SystemAnnouncements from "./pages/saas/SystemAnnouncements";
import TenantBackups from "./pages/saas/TenantBackups";
import UsageAnalytics from "./pages/saas/UsageAnalytics";
import TenantSupport from './pages/tenant/Support';
import SubscriptionBilling from './pages/tenant/SubscriptionBilling';
import LandingPage from './pages/landing/LandingPage';
import Register from "./pages/Register"
import AboutUs from './pages/landing/AboutUs';

// ROUTE PROTECTION LOGIC (Authentication & Authorization)


const isAuthenticated = () => localStorage.getItem("auth_token") !== null;

// 1. SaaS Route (Only for Super Admin - Central DB)
const SaaSRoute = ({ children }: { children: React.ReactNode }) => {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  
  const tenantId = localStorage.getItem("tenant_id");
  if (tenantId) return <Navigate to="/dashboard" replace />; 
  
  return <MainLayout>{children}</MainLayout>;
};

// 2. Tenant Route with RBAC 
const TenantRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  if (!isAuthenticated()) return <Navigate to="/login" replace />;

  const tenantId = localStorage.getItem("tenant_id");
  if (!tenantId) return <Navigate to="/saas/dashboard" replace />; 

  // Role Formatting (Safe extraction)
  const userRole = localStorage.getItem("user_role")?.trim() || "";
 
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center h-[70vh]">
          <div className="bg-white p-10 rounded-3xl shadow-sm border border-red-100 text-center max-w-md">
            <div className="text-6xl mb-4">🚫</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h2>
            <p className="text-slate-500">Your role (<span className="font-bold text-red-500">{userRole}</span>) does not have permission to view this page.</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return <MainLayout>{children}</MainLayout>;
};
//    Global Axios Interceptor
axios.interceptors.request.use((config) => {
    const tenantId = localStorage.getItem('tenant_id');
    const token = localStorage.getItem('auth_token');
    config.headers.Accept = 'application/json';

    // 1. Dynamic Base URL
    if (tenantId) {
        config.baseURL = `http://${tenantId}.erp-backend.test/api`; 
    } else {
        config.baseURL = `http://erp-backend.test/api`; 
    }

    // 2. Attach Token
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
}, (error) => {
    return Promise.reject(error);
});


function App() {
  
  const adminRoles = ["Super Admin", "Admin", "Manager"];
  const allRoles = ["Super Admin", "Admin", "Manager", "Cashier"];

  return (
    <Router>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* SAAS ADMIN ROUTES */}
        <Route path="/saas/dashboard" element={<SaaSRoute><SaasDashboard /></SaaSRoute>} />
        <Route path="/saas/profile" element={<SaaSRoute><Profile /></SaaSRoute>} />
        <Route path="/saas/tenants" element={<SaaSRoute><TenantList/></SaaSRoute>} />
        <Route path="/saas/plans" element={<SaaSRoute><SubscriptionPlans /></SaaSRoute>} />
       <Route path="/saas/billing" element={<SaaSRoute><BillingPayments /></SaaSRoute>} />
       <Route path="/saas/domains" element={<SaaSRoute><DomainManagement/></SaaSRoute>} />
       <Route path="/saas/features" element={<SaaSRoute><FeatureToggles/></SaaSRoute>} />
       <Route path="/saas/tickets" element={<SaaSRoute><SupportTickets/></SaaSRoute>} />
       <Route path="/saas/announcements" element={<SaaSRoute><SystemAnnouncements/></SaaSRoute>} />
       <Route path="/saas/backups" element={<SaaSRoute><TenantBackups/></SaaSRoute>} />
       <Route path="/saas/analytics" element={<SaaSRoute><UsageAnalytics/></SaaSRoute>} />
        {/* TENANT ROUTES */}
        <Route path="/profile" element={<TenantRoute><Profile /></TenantRoute>} />

        {/* POS Module */}
        <Route path="/pos/terminal" element={<TenantRoute allowedRoles={allRoles}><POSTerminal /></TenantRoute>} />
        <Route path="/pos/drafts" element={<TenantRoute allowedRoles={allRoles}><DraftOrders /></TenantRoute>} />
        <Route path="/pos/offline-sync" element={<TenantRoute allowedRoles={allRoles}><OfflineSync /></TenantRoute>} />
        <Route path="/pos/returns" element={<TenantRoute allowedRoles={allRoles}><ExchangeReturns /></TenantRoute>} />

        {/* Dashboard */}
        <Route path="/dashboard" element={<TenantRoute allowedRoles={adminRoles}><Dashboard /></TenantRoute>} />
        
        {/* Inventory Management */}
        <Route path="/categories" element={<TenantRoute allowedRoles={adminRoles}><Categories /></TenantRoute>} />
        <Route path="/brands" element={<TenantRoute allowedRoles={adminRoles}><Brands /></TenantRoute>} />
        <Route path="/inventory/units" element={<TenantRoute allowedRoles={adminRoles}><Units /></TenantRoute>} />
        <Route path="/inventory/products" element={<TenantRoute allowedRoles={adminRoles}><Products /></TenantRoute>} />
        <Route path="/inventory/variants" element={<TenantRoute allowedRoles={adminRoles}><ProductVariants /></TenantRoute>} />
        <Route path="/inventory/print-barcode" element={<TenantRoute allowedRoles={adminRoles}><PrintBarcode /></TenantRoute>} />
        <Route path="/inventory/stock-adjustment" element={<TenantRoute allowedRoles={adminRoles}><StockAdjustments /></TenantRoute>} />
        <Route path="/inventory/stock-transfers" element={<TenantRoute allowedRoles={adminRoles}><StockTransfers /></TenantRoute>} />
        <Route path="/inventory/low-stock" element={<TenantRoute allowedRoles={adminRoles}><LowStockAlerts /></TenantRoute>} />
        <Route path="/inventory/expiry-tracking" element={<TenantRoute allowedRoles={adminRoles}><ExpiryTracking /></TenantRoute>} />
        <Route path="/inventory/serial-tracking" element={<TenantRoute allowedRoles={adminRoles}><SerialTracking /></TenantRoute>} />
        <Route path="/inventory/bulk-import" element={<TenantRoute allowedRoles={adminRoles}><BulkImport /></TenantRoute>} />

        {/* Purchase & Suppliers */}
        <Route path="/suppliers/list" element={<TenantRoute allowedRoles={adminRoles}><Suppliers /></TenantRoute>} />
        <Route path="/suppliers/groups" element={<TenantRoute allowedRoles={adminRoles}><SupplierGroups /></TenantRoute>} />
        <Route path="/suppliers/ledgers" element={<TenantRoute allowedRoles={adminRoles}><SupplierLedgers /></TenantRoute>} />
        <Route path="/suppliers/payment-history" element={<TenantRoute allowedRoles={adminRoles}><SupplierPaymentHistory /></TenantRoute>} />
        <Route path="/suppliers/outstanding" element={<TenantRoute allowedRoles={adminRoles}><SupplierOutstanding /></TenantRoute>} />
        <Route path="/purchase/create" element={<TenantRoute allowedRoles={adminRoles}><CreatePurchase /></TenantRoute>} />
        <Route path="/purchase/orders" element={<TenantRoute allowedRoles={adminRoles}><PurchaseOrders /></TenantRoute>} />
        <Route path="/purchase/due-payments" element={<TenantRoute allowedRoles={adminRoles}><DuePayments /></TenantRoute>} />
        <Route path="/purchase/returns" element={<TenantRoute allowedRoles={adminRoles}><PurchaseReturns /></TenantRoute>} />
        <Route path="/purchase/grn" element={<TenantRoute allowedRoles={adminRoles}><PurchaseGRN /></TenantRoute>} />
        <Route path="/purchase/invoices" element={<TenantRoute allowedRoles={adminRoles}><PurchaseInvoices /></TenantRoute>} />
        <Route path="/purchase/edit/:id" element={<TenantRoute allowedRoles={adminRoles}><EditPurchase /></TenantRoute>} />

        {/* Sales & Customers */}
        <Route path="/customers/list" element={<TenantRoute allowedRoles={allRoles}><Customers /></TenantRoute>} />
        <Route path="/customers/loyalty-points" element={<TenantRoute allowedRoles={allRoles}><CustomerLoyalty /></TenantRoute>} />
        <Route path="/sales/all" element={<TenantRoute allowedRoles={allRoles}><AllSales /></TenantRoute>} />
        <Route path="/sales/returns" element={<TenantRoute allowedRoles={allRoles}><SalesReturns /></TenantRoute>} />
        <Route path="/sales/due-collections" element={<TenantRoute allowedRoles={allRoles}><DueCollections /></TenantRoute>} />
        
        <Route path="/customers/groups" element={<TenantRoute allowedRoles={adminRoles}><CustomerGroups /></TenantRoute>} />
        <Route path="/customers/ledgers" element={<TenantRoute allowedRoles={adminRoles}><CustomerLedgers /></TenantRoute>} />
        <Route path="/customers/outstanding" element={<TenantRoute allowedRoles={adminRoles}><CustomerOutstanding /></TenantRoute>} />
        <Route path="/customers/credit-limits" element={<TenantRoute allowedRoles={adminRoles}><CustomerCreditLimits /></TenantRoute>} />
        <Route path="/sales/create" element={<TenantRoute allowedRoles={adminRoles}><CreateSale /></TenantRoute>} />
        <Route path="/sales/edit/:id" element={<TenantRoute allowedRoles={adminRoles}><EditSale /></TenantRoute>} />
        <Route path="/sales/quotations/create" element={<TenantRoute allowedRoles={adminRoles}><CreateQuotation /></TenantRoute>} />
        <Route path="/sales/quotations" element={<TenantRoute allowedRoles={adminRoles}><Quotations /></TenantRoute>} />
        <Route path="/sales/proforma/create" element={<TenantRoute allowedRoles={adminRoles}><CreateProforma /></TenantRoute>} />
        <Route path="/sales/proforma" element={<TenantRoute allowedRoles={adminRoles}><ProformaInvoices /></TenantRoute>} />
        <Route path="/sales/delivery-notes/create" element={<TenantRoute allowedRoles={adminRoles}><CreateDeliveryNote /></TenantRoute>} />
        <Route path="/sales/delivery-notes" element={<TenantRoute allowedRoles={adminRoles}><DeliveryNotes /></TenantRoute>} />

        {/* HR & Payroll */}
        <Route path="/hr/employees" element={<TenantRoute allowedRoles={adminRoles}><EmployeeList /></TenantRoute>} />
        <Route path="/hr/attendance" element={<TenantRoute allowedRoles={adminRoles}><Attendance /></TenantRoute>} />
        <Route path="/hr/leaves" element={<TenantRoute allowedRoles={adminRoles}><LeaveManagement /></TenantRoute>} />
        <Route path="/hr/salary-setup" element={<TenantRoute allowedRoles={adminRoles}><SalarySetup /></TenantRoute>} />
        <Route path="/hr/payroll-run" element={<TenantRoute allowedRoles={adminRoles}><PayrollRun /></TenantRoute>} />
        <Route path="/hr/pay-slips" element={<TenantRoute allowedRoles={adminRoles}><PaySlips /></TenantRoute>} />

        {/* Reports */}
        <Route path="/reports/sales" element={<TenantRoute allowedRoles={adminRoles}><SalesReport /></TenantRoute>} />
        <Route path="/reports/purchases" element={<TenantRoute allowedRoles={adminRoles}><PurchaseReport /></TenantRoute>} />
        <Route path="/reports/stock" element={<TenantRoute allowedRoles={adminRoles}><StockReport /></TenantRoute>} />
        <Route path="/reports/profit-loss" element={<TenantRoute allowedRoles={adminRoles}><ProfitLossReport /></TenantRoute>} />
        <Route path="/reports/customers" element={<TenantRoute allowedRoles={adminRoles}><CustomerReport /></TenantRoute>} />
        <Route path="/reports/suppliers" element={<TenantRoute allowedRoles={adminRoles}><SupplierReport /></TenantRoute>} />
        <Route path="/reports/tax" element={<TenantRoute allowedRoles={adminRoles}><TaxReport /></TenantRoute>} />
        <Route path="/reports/top-products" element={<TenantRoute allowedRoles={adminRoles}><TopProductsReport /></TenantRoute>} />
        <Route path="/reports/cash-flow" element={<TenantRoute allowedRoles={adminRoles}><CashFlowReport /></TenantRoute>} />
        <Route path="/reports/audit-logs" element={<TenantRoute allowedRoles={adminRoles}><AuditLogs /></TenantRoute>} />

        {/* Accounts & Finance */}
        <Route path="/accounts/expense-categories" element={<TenantRoute allowedRoles={adminRoles}><ExpenseCategories /></TenantRoute>} />
        <Route path="/accounts/income-expense" element={<TenantRoute allowedRoles={adminRoles}><IncomeExpense /></TenantRoute>} />
        <Route path="/accounts/registers" element={<TenantRoute allowedRoles={adminRoles}><CashRegisters /></TenantRoute>} />
        <Route path="/accounts/tax-vat" element={<TenantRoute allowedRoles={adminRoles}><TaxVatManagement /></TenantRoute>} />
        <Route path="/accounts/banks" element={<TenantRoute allowedRoles={adminRoles}><BankAccounts /></TenantRoute>} />
        <Route path="/accounts/chart" element={<TenantRoute allowedRoles={adminRoles}><ChartOfAccounts /></TenantRoute>} />
        <Route path="/accounts/cash-flow" element={<TenantRoute allowedRoles={adminRoles}><CashFlowStatement /></TenantRoute>} />
        <Route path="/accounts/balance-sheet" element={<TenantRoute allowedRoles={adminRoles}><BalanceSheet /></TenantRoute>} />
        <Route path="/accounts/day-end" element={<TenantRoute allowedRoles={adminRoles}><DayEndClosing /></TenantRoute>} />

        {/* Settings & Config */}
        <Route path="/settings/profile" element={<TenantRoute allowedRoles={adminRoles}><BusinessProfile /></TenantRoute>} />
        <Route path="/settings/branches" element={<TenantRoute allowedRoles={adminRoles}><Branches /></TenantRoute>} />
        <Route path="/settings/roles" element={<TenantRoute allowedRoles={adminRoles}><UsersRoles /></TenantRoute>} />
        <Route path="/settings/payment-methods" element={<TenantRoute allowedRoles={adminRoles}><PaymentMethods /></TenantRoute>} />
        <Route path="/settings/invoice-templates" element={<TenantRoute allowedRoles={adminRoles}><InvoiceTemplates /></TenantRoute>} />
        <Route path="/settings/communications" element={<TenantRoute allowedRoles={adminRoles}><CommunicationSettings /></TenantRoute>} />
        <Route path="/settings/barcode-formats" element={<TenantRoute allowedRoles={adminRoles}><BarcodeFormats /></TenantRoute>} />
        <Route path="/settings/api" element={<TenantRoute allowedRoles={adminRoles}><ApiWebhooks /></TenantRoute>} />
        <Route path="/settings/localization" element={<TenantRoute allowedRoles={adminRoles}><LocalizationSettings /></TenantRoute>} />
        <Route path="/settings/backup" element={<TenantRoute allowedRoles={adminRoles}><BackupRestore /></TenantRoute>} />
        <Route path="/support" element={<TenantRoute allowedRoles={adminRoles}><TenantSupport /></TenantRoute>} />
        <Route path="/subscription" element={<TenantRoute allowedRoles={adminRoles}><SubscriptionBilling /></TenantRoute>} />


        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutUs />} />
      </Routes>
    </Router>
  )
}

export default App