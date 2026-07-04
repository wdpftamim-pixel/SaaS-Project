import React, { useState, useEffect } from "react"
import axios from "axios"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { 
  LayoutDashboard, MonitorSmartphone, Package, ShoppingCart, 
  TrendingUp, Users, Truck, Wallet, UserCheck, PieChart, 
  Settings, ShieldAlert, LogOut, Search, Bell, User, ChevronDown, ChevronRight,FileText, Loader2,LifeBuoy, CreditCard, Menu, X
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import logo from "@/assets/logo_(2).png" 

// RBAC Menu Interface 
interface MenuItem {
  name: string;
  icon: React.ReactNode;
  path?: string;         
  isSingle?: boolean;    
  subItems?: { name: string; path: string; allowedRoles?: string[] }[]; 
  allowedRoles?: string[]; // ["Super Admin", "Manager", "Cashier"]
}

//  Notification Interface for Real Data
interface Notification {
  id: number;
  data: {
    message: string;
    link?: string;
  };
  created_at: string;
  read_at: string | null;
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentDate, setCurrentDate] = useState("")
  
  const [openMenu, setOpenMenu] = useState<string | null>("Dashboard") 
  const [authUser, setAuthUser] = useState<any>(null)

  //  Mobile Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

 //  Top Bar Dynamic States
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([]) 
  const [isSearching, setIsSearching] = useState(false) 
  const [showSearchDropdown, setShowSearchDropdown] = useState(false) 
  
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  // User Role Validation Logic
  const tenantId = localStorage.getItem("tenant_id")
  const isSaaSAdmin = !tenantId 

  useEffect(() => {
    // 1. Date Setup
    const today = new Date()
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
    setCurrentDate(today.toLocaleDateString('en-US', options).toUpperCase())

    const token = localStorage.getItem("auth_token")
    if (!token) return

    // 2. Fetch Logged-in User Data (Dynamic API Fix)
    const fetchUser = async () => {
      try {
        const apiUrl = isSaaSAdmin 
            ? `http://erp-backend.test/api/me` 
            : `http://${tenantId}.erp-backend.test/api/me`;

        const res = await axios.get(apiUrl, {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        if (res.data.success) {
          setAuthUser(res.data.user)
        }
      } catch (error) {
        console.error("Failed to load user data")
      }
    }
    fetchUser()

    //  3. Fetch Real Notifications from Database
    const fetchNotifications = async () => {
      try {
        const apiUrl = isSaaSAdmin 
            ? `http://erp-backend.test/api/notifications` 
            : `http://${tenantId}.erp-backend.test/api/notifications`;

        const res = await axios.get(apiUrl, {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        if (res.data.success) {
          setNotifications(res.data.data)
          setUnreadCount(res.data.data.filter((n: Notification) => n.read_at === null).length)
        }
      } catch (error) {
        console.error("Failed to fetch notifications", error)
      }
    }
    
    fetchNotifications();

  }, [isSaaSAdmin, tenantId])

  //  Live Search Implementation (Debounced)
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true)
        setShowSearchDropdown(true)
        try {
          const token = localStorage.getItem("auth_token")
          const apiUrl = isSaaSAdmin 
            ? `http://erp-backend.test/api/search?q=${encodeURIComponent(searchQuery.trim())}` 
            : `http://${tenantId}.erp-backend.test/api/search?q=${encodeURIComponent(searchQuery.trim())}`

          const res = await axios.get(apiUrl, { headers: { Authorization: `Bearer ${token}` } })
          if (res.data.success) {
            setSearchResults(res.data.data)
          }
        } catch (error) {
          console.error("Search failed", error)
        } finally {
          setIsSearching(false)
        }
      } else {
        searchResults.length > 0 && setSearchResults([])
        setShowSearchDropdown(false)
      }
    }, 300) // 300ms delay

    return () => clearTimeout(delayDebounceFn)
  }, [searchQuery, tenantId, isSaaSAdmin])
  
  const handleLogout = () => {
    localStorage.removeItem("auth_token")
    localStorage.removeItem("tenant_id")
    localStorage.removeItem("user_role") // Clear Role
    navigate("/login")
  }

  const toggleMenu = (menuName: string) => {
    setOpenMenu(openMenu === menuName ? null : menuName)
  }

  // Close sidebar on mobile when a route changes
  useEffect(() => {
    setIsSidebarOpen(false)
  }, [location.pathname])

  //  Mark all notifications as read via API
  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem("auth_token")
      const apiUrl = isSaaSAdmin 
          ? `http://erp-backend.test/api/notifications/mark-all-read` 
          : `http://${tenantId}.erp-backend.test/api/notifications/mark-all-read`;

      const res = await axios.post(apiUrl, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        const updatedNotifications = notifications.map(n => ({ ...n, read_at: new Date().toISOString() }));
        setNotifications(updatedNotifications);
        setUnreadCount(0);
      }
    } catch (error) {
      console.error("Failed to mark notifications as read", error)
    }
  }

  //  11 TENANT MODULES (With RBAC Logic )
  const tenantMenuItems: MenuItem[] = [
    { 
      name: "Dashboard", icon: <LayoutDashboard size={20} />, path: "/dashboard", isSingle: true,
      allowedRoles: ["Super Admin", "Admin", "Manager"]
    },
    { 
      name: "Point of Sale (POS)", icon: <MonitorSmartphone size={20} />, 
      allowedRoles: ["Super Admin", "Admin", "Manager", "Cashier"],
      subItems: [
        { name: "POS Terminal (New Sale)", path: "/pos/terminal" },
        { name: "Hold / Draft Orders", path: "/pos/drafts" },
        { name: "Offline Sales Sync", path: "/pos/offline-sync" },
        { name: "Exchange & Returns", path: "/pos/returns" }
      ]
    },
    { 
      name: "Inventory Management", icon: <Package size={20} />, 
      allowedRoles: ["Super Admin", "Admin", "Manager"],
      subItems: [
        { name: "Product List", path: "/inventory/products" },
        { name: "Categories", path: "/categories" },
        { name: "Brands", path: "/brands" },
        { name: "Units of Measurement", path: "/inventory/units" },
        { name: "Product Variants", path: "/inventory/variants" },
        { name: "Print Barcode/Labels", path: "/inventory/print-barcode" },
        { name: "Stock Adjustment", path: "/inventory/stock-adjustment" },
        { name: "Stock Transfers", path: "/inventory/stock-transfers" },
        { name: "Low Stock Alerts", path: "/inventory/low-stock" },
        { name: "Expiry Date Tracking", path: "/inventory/expiry-tracking" },
        { name: "Serial / IMEI Tracking", path: "/inventory/serial-tracking" },
        { name: "Bulk Import (Excel/CSV)", path: "/inventory/bulk-import" }
      ]
    },
    { 
      name: "Purchase Management", icon: <ShoppingCart size={20} />, 
      allowedRoles: ["Super Admin", "Admin", "Manager"],
      subItems: [
        { name: "Purchase Orders", path: "/purchase/orders" },
        { name: "Create Purchase", path: "/purchase/create" },
        { name: "Goods Receipt Note (GRN)", path: "/purchase/grn" },
        { name: "Purchase Invoices", path: "/purchase/invoices" },
        { name: "Purchase Returns", path: "/purchase/returns" },
        { name: "Due Payments", path: "/purchase/due-payments" }
      ]
    },
    { 
      name: "Sales Management", icon: <TrendingUp size={20} />, 
      allowedRoles: ["Super Admin", "Admin", "Manager", "Cashier"],
      subItems: [
        { name: "All Sales / Invoices", path: "/sales/all" },
        { name: "Create Manual Invoice", path: "/sales/create", allowedRoles: ["Super Admin", "Admin", "Manager"] },
        { name: "Sales Returns / Refunds", path: "/sales/returns" },
        { name: "Quotations / Estimates", path: "/sales/quotations", allowedRoles: ["Super Admin", "Admin", "Manager"] },
        { name: "Proforma Invoices", path: "/sales/proforma", allowedRoles: ["Super Admin", "Admin", "Manager"] },
        { name: "Delivery Notes", path: "/sales/delivery-notes", allowedRoles: ["Super Admin", "Admin", "Manager"] },
        { name: "Due Collections", path: "/sales/due-collections" }
      ]
    },
    { 
      name: "Customer Management", icon: <Users size={20} />, 
      allowedRoles: ["Super Admin", "Admin", "Manager", "Cashier"],
      subItems: [
        { name: "Customer List", path: "/customers/list" },
        { name: "Customer Groups", path: "/customers/groups", allowedRoles: ["Super Admin", "Admin", "Manager"] },
        { name: "Customer Ledgers", path: "/customers/ledgers", allowedRoles: ["Super Admin", "Admin", "Manager"] },
        { name: "Credit Limits", path: "/customers/credit-limits", allowedRoles: ["Super Admin", "Admin", "Manager"] },
        { name: "Outstanding Balances", path: "/customers/outstanding", allowedRoles: ["Super Admin", "Admin", "Manager"] },
        { name: "Loyalty Points", path: "/customers/loyalty-points" }
      ]
    },
    { 
      name: "Supplier Management", icon: <Truck size={20} />, 
      allowedRoles: ["Super Admin", "Admin", "Manager"],
      subItems: [
        { name: "Supplier List", path: "/suppliers/list" },
        { name: "Supplier Groups", path: "/suppliers/groups" },
        { name: "Supplier Ledgers", path: "/suppliers/ledgers" },
        { name: "Payment History", path: "/suppliers/payment-history" },
        { name: "Outstanding Payables", path: "/suppliers/outstanding" }
      ]
    },
    { 
      name: "Accounts & Finance", icon: <Wallet size={20} />, 
      allowedRoles: ["Super Admin", "Admin"],
      subItems: [
        { name: "Chart of Accounts", path: "/accounts/chart" },
        { name: "Income & Expenses", path: "/accounts/income-expense" },
        { name: "Expense Categories", path: "/accounts/expense-categories" },
        { name: "Bank Accounts", path: "/accounts/banks" },
        { name: "Cash Registers / Tills", path: "/accounts/registers" },
        { name: "Cash Flow Statement", path: "/accounts/cash-flow" },
        { name: "Balance Sheet", path: "/accounts/balance-sheet" },
        { name: "Tax / VAT Management", path: "/accounts/tax-vat" },
        { name: "Day-End Closing", path: "/accounts/day-end" }
      ]
    },
    { 
      name: "HR & Payroll", icon: <UserCheck size={20} />, 
      allowedRoles: ["Super Admin", "Admin", "Manager"],
      subItems: [
        { name: "Employee List", path: "/hr/employees" },
        { name: "Attendance (API/Manual)", path: "/hr/attendance" },
        { name: "Leave Management", path: "/hr/leaves" },
        { name: "Salary Setup", path: "/hr/salary-setup" },
        { name: "Payroll Run", path: "/hr/payroll-run" },
        { name: "Pay Slips", path: "/hr/pay-slips" }
      ]
    },
    { 
      name: "Reports & Analytics", icon: <PieChart size={20} />, 
      allowedRoles: ["Super Admin", "Admin", "Manager"],
      subItems: [
        { name: "Sales Report", path: "/reports/sales" },
        { name: "Purchase Report", path: "/reports/purchases" },
        { name: "Stock / Inventory Report", path: "/reports/stock" },
        { name: "Profit & Loss Report", path: "/reports/profit-loss" },
        { name: "Customer Report", path: "/reports/customers" },
        { name: "Supplier Report", path: "/reports/suppliers" },
        { name: "Tax / VAT Report", path: "/reports/tax" },
        { name: "Top Products Report", path: "/reports/top-products" },
        { name: "Cash Flow Report", path: "/reports/cash-flow" },
        { name: "Audit Logs", path: "/reports/audit-logs" }
      ]
    },
    { 
      name: "Settings & Config", icon: <Settings size={20} />, 
      allowedRoles: ["Super Admin", "Admin"],
      subItems: [
        { name: "Business Profile", path: "/settings/profile" },
        { name: "Branches / Locations", path: "/settings/branches" },
        { name: "Users & Roles (RBAC)", path: "/settings/roles" },
        { name: "Payment Methods", path: "/settings/payment-methods" },
        { name: "Invoice Templates", path: "/settings/invoice-templates" },
        { name: "Email / SMS Settings", path: "/settings/communications" },
        { name: "Barcode Formats", path: "/settings/barcode-formats" },
        { name: "API & Webhooks", path: "/settings/api" },
        { name: "Language & Timezone", path: "/settings/localization" },
        { name: "Backup & Restore", path: "/settings/backup" }
      ]
    },
    { 
      name: "Subscription & Billing", icon: <CreditCard size={20} />, path: "/subscription", isSingle: true,
      allowedRoles: ["Super Admin", "Admin"] 
    },
    { 
      name: "Helpdesk & Support", icon: <LifeBuoy size={20} />, path: "/support", isSingle: true,
      allowedRoles: ["Super Admin", "Admin", "Manager"]
    }
  ];

  //  12TH MODULE (Separated for SaaS Admin)
  const saasMenuItems: MenuItem[] = [
    { 
      name: "Super Admin (SaaS)", icon: <ShieldAlert size={20} />, 
      subItems: [
        { name: "SaaS Dashboard", path: "/saas/dashboard" },
        { name: "Tenant / Business List", path: "/saas/tenants" },
        { name: "Subscription Plans", path: "/saas/plans" },
        { name: "Billing & Payments", path: "/saas/billing" },
        { name: "Domain Management", path: "/saas/domains" },
        { name: "Feature Toggles", path: "/saas/features" },
        { name: "Support Tickets", path: "/saas/tickets" },
        { name: "System Announcements", path: "/saas/announcements" },
        { name: "Tenant Backups", path: "/saas/backups" },
        { name: "Usage Analytics", path: "/saas/analytics" }
      ]
    }
  ];

  // RBAC Filtering Logic
  const userRole = (localStorage.getItem("user_role") || "Super Admin").trim(); 
  
  let rawMenu = isSaaSAdmin ? saasMenuItems : tenantMenuItems;

  const activeMenuItems = rawMenu.filter(item => {
    if (!item.allowedRoles) return true;
    return item.allowedRoles.includes(userRole);
  }).map(item => {
    if (item.subItems) {
      return {
        ...item,
        subItems: item.subItems.filter(sub => {
          if (!sub.allowedRoles) return true;
          return sub.allowedRoles.includes(userRole);
        })
      }
    }
    return item;
  });

  return (
    <div className="flex h-screen bg-[#f8fafc] font-sans text-slate-800 overflow-hidden">
      
      {/*  Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* --- Sidebar --- */}
      <aside className={`fixed lg:static top-0 left-0 h-full w-[280px] bg-white border-r border-slate-200 flex flex-col z-50 shadow-[4px_0_24px_rgba(0,0,0,0.02)] transition-transform duration-300 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        
        {/* Logo Area */}
        <div className="h-20 md:h-24 flex items-center justify-between px-4 border-b border-slate-100 bg-white sticky top-0 z-10">
          <div className="flex flex-col items-center justify-center w-full">
             <img src={logo} alt="Logo" className="h-8 md:h-10 object-contain mb-1 md:mb-2" />
             <span className="text-[9px] md:text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] text-center">Multi-TEnant SAAS ERP</span>
          </div>
          {/* Mobile close button */}
          <button className="lg:hidden text-slate-500 absolute right-4" onClick={() => setIsSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>
        
        {/* Navigation Modules */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto custom-scrollbar pb-32">
          {activeMenuItems.map((item) => {
            const isOpen = openMenu === item.name
            
            if (item.isSingle && item.path) {
              const isActive = location.pathname.includes(item.path)
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 ${
                    isActive 
                    ? "bg-[#e2f1f3] text-[#054451] font-bold shadow-sm" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                  }`}
                >
                  <span className={`${isActive ? "text-[#054451]" : "text-slate-400"}`}>{item.icon}</span>
                  {item.name}
                </Link>
              )
            }

            const hasActiveSubItem = item.subItems?.some(sub => location.pathname.includes(sub.path))

            return (
              <div key={item.name} className="flex flex-col mb-1">
                <button
                  onClick={() => toggleMenu(item.name)}
                  className={`flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 w-full ${
                    isOpen || hasActiveSubItem
                    ? "bg-slate-50 text-[#054451] font-bold" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`${isOpen || hasActiveSubItem ? "text-[#054451]" : "text-slate-400"}`}>
                      {item.icon}
                    </span>
                    <span className="text-left text-[14.5px]">{item.name}</span>
                  </div>
                  <span className="text-slate-400">
                    {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </span>
                </button>

                {/* Sub-Items (Dropdown Content) */}
                {isOpen && item.subItems && (
                  <div className="mt-1 ml-4 pl-4 border-l-2 border-slate-100 flex flex-col space-y-0.5 py-2">
                    {item.subItems.map((sub) => {
                      const isSubActive = location.pathname.includes(sub.path)
                      return (
                        <Link
                          key={sub.name}
                          to={sub.path}
                          className={`px-4 py-2.5 rounded-lg text-[13.5px] transition-all duration-200 flex items-center gap-2 ${
                            isSubActive
                            ? "bg-[#e2f1f3] text-[#054451] font-bold"
                            : "text-slate-500 hover:bg-slate-50 hover:text-[#054451] font-medium"
                          }`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full ${isSubActive ? 'bg-[#054451]' : 'bg-slate-300'}`}></div>
                          {sub.name}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </aside>

      {/* --- Main Content Area --- */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden w-full relative">
        
        {/* Top Header */}
        <header className="h-16 md:h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 z-10 shadow-sm shrink-0">
          
          <div className="flex items-center gap-3">
            {/*  Mobile Menu Toggle */}
            <button 
              className="lg:hidden p-2 text-slate-500 hover:text-slate-800 focus:outline-none"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div>
              <p className="text-[10px] md:text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5 md:mb-1 hidden sm:block">{currentDate}</p>
              <div className="font-bold text-slate-800 text-lg md:text-2xl tracking-tight leading-none truncate max-w-[150px] sm:max-w-xs">
                Welcome, {authUser?.name ? authUser.name.split(' ')[0] : (isSaaSAdmin ? 'SaaS Admin' : 'User')}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 md:gap-6">
            
          {/* LIVE DROPDOWN SEARCH */}
            <div className="relative hidden lg:block w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input 
                placeholder="Search products, customers, invoices..." 
                className="pl-9 h-10 bg-slate-50 border-slate-200 rounded-full focus-visible:ring-[#054451] text-sm" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.length > 0 && setShowSearchDropdown(true)}
                onBlur={() => setShowSearchDropdown(false)}
              />
              
              {/* Search Dropdown Results */}
              {showSearchDropdown && (
                <div className="absolute top-12 left-0 w-full bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden z-50">
                  {isSearching ? (
                    <div className="p-4 flex items-center justify-center gap-2 text-slate-500 text-sm">
                      <Loader2 className="animate-spin h-4 w-4" /> Searching...
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="max-h-80 overflow-y-auto py-2 custom-scrollbar">
                      {searchResults.map((item, index) => (
                        <div 
                          key={index}
                          onMouseDown={() => { 
                            navigate(item.link); 
                            setShowSearchDropdown(false); 
                            setSearchQuery(""); 
                          }}
                          className="px-4 py-2.5 hover:bg-slate-50 cursor-pointer flex items-center gap-3 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 flex-shrink-0">
                            {item.type === 'Product' ? <Package size={16} /> : item.type === 'Customer' ? <Users size={16} /> : <FileText size={16} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">{item.title}</p>
                            <p className="text-[11px] text-slate-500 truncate">{item.subtitle}</p>
                          </div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase bg-slate-100 px-2 py-0.5 rounded-md hidden sm:block">
                            {item.type}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-sm text-slate-500">
                      No results found for "{searchQuery}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Dynamic Notification Bell */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="relative p-2 text-slate-400 hover:text-[#054451] transition-colors rounded-full hover:bg-slate-50 outline-none">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white text-[8px] flex items-center justify-center font-bold text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[300px] md:w-80 mt-2 rounded-xl p-0 shadow-lg border-slate-100 overflow-hidden">
                <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <span className="font-bold text-slate-800 text-sm">Notifications</span>
                  {unreadCount > 0 && (
                    <button 
                      onClick={handleMarkAllAsRead}
                      className="text-[11px] font-semibold text-[#054451] hover:underline"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => {
                      const isUnread = notification.read_at === null;
                      return (
                        <div 
                          key={notification.id} 
                          onClick={() => {
                            if (notification.data?.link) navigate(notification.data.link);
                          }}
                          className={`p-3 border-b border-slate-50 flex items-start gap-3 hover:bg-slate-50 transition-colors cursor-pointer ${isUnread ? 'bg-slate-50/50' : ''}`}
                        >
                          <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${isUnread ? 'bg-[#054451]' : 'bg-slate-300'}`}></div>
                          <div className="flex-1">
                            <p className={`text-sm ${isUnread ? 'font-bold text-slate-800' : 'text-slate-600'}`}>
                              {notification.data?.message || 'New Notification'}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">
                              {new Date(notification.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="p-6 text-center">
                      <Bell className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-slate-500 text-sm font-medium">No new notifications</p>
                    </div>
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-3 outline-none cursor-pointer group">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-bold text-slate-800 leading-none group-hover:text-[#054451] transition-colors">
                    {authUser?.name || (isSaaSAdmin ? 'SaaS Admin' : 'Loading...')}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 font-medium uppercase">
                    {userRole || (isSaaSAdmin ? 'Super Admin' : 'Loading...')}
                  </p>
                </div>
                
                {authUser?.avatar ? (
                  <img 
                    src={isSaaSAdmin ? `http://erp-backend.test${authUser.avatar}` : `http://${tenantId}.erp-backend.test${authUser.avatar}`} 
                    alt="Profile" 
                    className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-slate-200 object-cover shadow-sm group-hover:border-[#054451]/30 transition-all" 
                  />
                ) : (
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-[#054451] text-white flex items-center justify-center font-bold shadow-sm border-2 border-slate-100 group-hover:border-[#054451]/30 transition-all text-xs md:text-base">
                    {authUser?.name ? authUser.name.charAt(0).toUpperCase() : (isSaaSAdmin ? 'S' : 'U')}
                  </div>
                )}
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56 mt-2 rounded-xl p-2 shadow-lg border-slate-100">
                <DropdownMenuLabel className="font-bold text-slate-800">My Account</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-100" />
                
                {/* Profile Link  */}
                <DropdownMenuItem onClick={() => navigate(isSaaSAdmin ? '/saas/profile' : '/profile')} className="cursor-pointer py-2.5 rounded-lg focus:bg-slate-50">
                  <User className="mr-2 h-4 w-4 text-slate-500" />
                  <span className="font-medium text-slate-700">Profile</span>
                </DropdownMenuItem>

                {/* Settings  */}
                {userRole !== "Cashier" && (
                  <DropdownMenuItem 
                    onClick={() => navigate(isSaaSAdmin ? '/saas/settings' : '/settings/profile')} 
                    className="cursor-pointer py-2.5 rounded-lg focus:bg-slate-50"
                  >
                    <Settings className="mr-2 h-4 w-4 text-slate-500" />
                    <span className="font-medium text-slate-700">Settings</span>
                  </DropdownMenuItem>
                )}

                <DropdownMenuSeparator className="bg-slate-100" />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer py-2.5 rounded-lg text-red-600 focus:bg-red-50 focus:text-red-700">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span className="font-bold">Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative bg-slate-50/50 custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  )
}