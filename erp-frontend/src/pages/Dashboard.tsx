import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { 
  Megaphone, X, DollarSign, ShoppingBag, Users, AlertCircle, 
  TrendingUp, ArrowUpRight, ArrowDownRight, Package, Loader2, BarChart2
} from "lucide-react"
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts'

const COLORS = ['#054451', '#52b788', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899']

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null) 
  const navigate = useNavigate()
  
  //  Announcement States
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [dismissed, setDismissed] = useState<number[]>([])

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("auth_token")
        const tenantId = localStorage.getItem("tenant_id")
        
        if (!token || !tenantId) return

        // 1. Fetch Dashboard Stats
        const statsRes = await axios.get(`http://${tenantId}.erp-backend.test/api/dashboard-stats`, {
          headers: { Authorization: `Bearer ${token}` }
        })

        if (statsRes.data.success) {
          setStats(statsRes.data.data)
        } else {
          setError("Failed to load dashboard data.")
        }

        //  2. Fetch Announcements
        try {
          const annRes = await axios.get(`http://${tenantId}.erp-backend.test/api/announcements`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (annRes.data.success) {
            setAnnouncements(annRes.data.data)
          }
        } catch (annErr) {
          console.warn("Failed to load announcements, might not be configured yet.")
        }

      } catch (err: any) {
        console.error("Dashboard API Error:", err)
        setError(err.response?.data?.message || "Failed to connect to the server. Please check your backend.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  //  Dismiss Announcement Logic
  const handleDismiss = (id: number) => {
    setDismissed([...dismissed, id])
  }
  const activeAnnouncements = announcements.filter(a => !dismissed.includes(a.id))


  // 1. Loading UI
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-[#054451]">
        <Loader2 className="animate-spin mb-4" size={48} />
        <h2 className="text-xl font-bold text-slate-700">Loading Dashboard...</h2>
        <p className="text-slate-500 text-sm">Gathering real-time insights from database</p>
      </div>
    )
  }

  // 2. Error UI (If API fails, no more dummy data)
  if (error) {
    return (
      <div className="p-8 text-center mt-20">
        <div className="inline-block bg-red-50 text-red-500 p-6 rounded-2xl border border-red-100">
          <AlertCircle size={40} className="mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Oops! Something went wrong</h2>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  if (!stats) return null

  // Helper to format currency
  const formatMoney = (amount: number) => `৳ ${amount.toLocaleString()}`

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-in fade-in duration-500">
      
      {/*  System Announcements Banner Section */}
      {activeAnnouncements.length > 0 && (
        <div className="space-y-3 mb-2">
          {activeAnnouncements.map((announcement) => (
            <div 
              key={announcement.id} 
              className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex items-start gap-4 relative shadow-sm"
            >
              <div className="bg-indigo-100 p-2.5 rounded-xl text-indigo-600 shrink-0 mt-0.5">
                <Megaphone size={20} strokeWidth={2.5} />
              </div>
              <div className="pr-8">
                <h4 className="font-black text-indigo-900 text-sm">
                  {announcement.title} <span className="text-indigo-400 text-xs ml-2 font-semibold">({announcement.date})</span>
                </h4>
                <p className="text-sm text-indigo-700 font-medium mt-1 leading-relaxed">{announcement.message}</p>
              </div>
              <button 
                onClick={() => handleDismiss(announcement.id)}
                className="absolute top-4 right-4 text-indigo-400 hover:text-indigo-700 hover:bg-indigo-100 p-1.5 rounded-lg transition-colors"
                title="Dismiss Announcement"
              >
                <X size={18} strokeWidth={2.5} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Page Header */}
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Business Overview</h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Real-time insights for your store.</p>
        </div>
        <div className="text-sm font-bold text-slate-500 bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-100">
          Last updated: Just now
        </div>
      </div>

      {/* --- Top Summary Cards --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Total Revenue */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Revenue</p>
              <h3 className="text-3xl font-extrabold text-slate-800">{formatMoney(stats.summary.totalRevenue)}</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#e2f1f3] text-[#054451] flex items-center justify-center">
              <DollarSign size={24} strokeWidth={2.5} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className={`flex items-center font-bold px-2 py-1 rounded-lg ${stats.summary.revenueGrowth >= 0 ? 'text-[#52b788] bg-[#eafaf1]' : 'text-rose-500 bg-rose-50'}`}>
              {stats.summary.revenueGrowth >= 0 ? <ArrowUpRight size={16} className="mr-1" /> : <ArrowDownRight size={16} className="mr-1" />}
              {Math.abs(stats.summary.revenueGrowth)}%
            </span>
            <span className="text-slate-400 ml-2 font-medium">from last month</span>
          </div>
        </div>

        {/* Card 2: Total Sales */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Sales</p>
              <h3 className="text-3xl font-extrabold text-slate-800">{stats.summary.totalSales.toLocaleString()}</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingBag size={24} strokeWidth={2.5} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className={`flex items-center font-bold px-2 py-1 rounded-lg ${stats.summary.salesGrowth >= 0 ? 'text-[#52b788] bg-[#eafaf1]' : 'text-rose-500 bg-rose-50'}`}>
              {stats.summary.salesGrowth >= 0 ? <ArrowUpRight size={16} className="mr-1" /> : <ArrowDownRight size={16} className="mr-1" />}
              {Math.abs(stats.summary.salesGrowth)}%
            </span>
            <span className="text-slate-400 ml-2 font-medium">from last month</span>
          </div>
        </div>

        {/* Card 3: Active Customers */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col justify-between hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Customers</p>
              <h3 className="text-3xl font-extrabold text-slate-800">{stats.summary.totalCustomers.toLocaleString()}</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users size={24} strokeWidth={2.5} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className={`flex items-center font-bold px-2 py-1 rounded-lg ${stats.summary.customerGrowth >= 0 ? 'text-[#52b788] bg-[#eafaf1]' : 'text-rose-500 bg-rose-50'}`}>
              {stats.summary.customerGrowth >= 0 ? <ArrowUpRight size={16} className="mr-1" /> : <ArrowDownRight size={16} className="mr-1" />}
              {Math.abs(stats.summary.customerGrowth)}%
            </span>
            <span className="text-slate-400 ml-2 font-medium">from last month</span>
          </div>
        </div>

        {/* Card 4: Low Stock Alert */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-rose-100 flex flex-col justify-between relative overflow-hidden hover:shadow-lg transition-shadow">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-bl-full -z-0"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-bold text-rose-400 uppercase tracking-wider mb-1">Low Stock Alerts</p>
              <h3 className="text-3xl font-extrabold text-rose-600">{stats.summary.lowStockCount} Items</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <AlertCircle size={24} strokeWidth={2.5} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm relative z-10">
            <span 
              onClick={() => navigate("/inventory/low-stock")} 
              className="text-rose-600 font-bold hover:underline cursor-pointer"
            >
              View inventory to restock &rarr;
            </span>
          </div>
        </div>
      </div>

      {/* --- Charts Section (Area, Bar, Pie) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. Revenue & Expense Area Chart (Spans 2 columns) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp size={20} className="text-[#054451]" /> Revenue vs Expenses (Last 6 Months)
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.revenueExpenseChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#054451" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#054451" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '4px' }}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue (৳)" stroke="#054451" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="expenses" name="Expenses (৳)" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorExp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Category Sales Donut Chart (Spans 1 column) */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Package size={20} className="text-[#054451]" /> Sales by Category
          </h3>
          <div className="flex-1 h-[250px] w-full flex items-center justify-center mt-4">
            {stats.categoryPieChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.categoryPieChart}
                    cx="50%" cy="50%" innerRadius={65} outerRadius={90} paddingAngle={5}
                    dataKey="value" stroke="none"
                  >
                    {stats.categoryPieChart.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: '600', color: '#64748b' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-400 text-sm">No sales data found for categories.</p>
            )}
          </div>
        </div>

        {/* 3. Top Selling Products Bar Chart (Spans 3 columns) */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <BarChart2 size={20} className="text-[#054451]" /> Top 5 Selling Products
            </h3>
          </div>
          <div className="h-[300px] w-full">
            {stats.topProductsBarChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.topProductsBarChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="product" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}
                    cursor={{fill: '#f8fafc'}}
                  />
                  <Bar dataKey="sales" name="Units Sold" fill="#054451" radius={[6, 6, 0, 0]}>
                    {stats.topProductsBarChart.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#054451' : '#8fb7bd'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400">No products sold yet.</div>
            )}
          </div>
        </div>

      </div>

      {/* --- Tables Section --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Transactions */}
        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Recent Transactions</h3>
            <button onClick={() => navigate('/sales/all')} className="text-sm font-bold text-[#054451] hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Invoice</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {stats.recentTransactions.length > 0 ? (
                  stats.recentTransactions.map((tx: any, i: number) => (
                    <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-[#054451]">{tx.invoice_no}</td>
                      <td className="px-6 py-4 font-semibold text-slate-700">
                        {tx.customer}
                        <div className="text-[11px] text-slate-400 font-normal">{tx.date}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wider uppercase ${
                          tx.status === 'Paid' ? 'bg-[#eafaf1] text-[#52b788]' : 'bg-amber-50 text-amber-500'
                        }`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-extrabold text-slate-800">{formatMoney(tx.amount)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-400">No recent transactions found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Low Stock Items</h3>
            <button onClick={() => navigate('/inventory/low-stock')} className="text-sm font-bold text-rose-500 hover:underline">Restock Info</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4 text-center">Alert Level</th>
                  <th className="px-6 py-4 text-right">Current Stock</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {stats.lowStockItems.length > 0 ? (
                  stats.lowStockItems.map((item: any, i: number) => (
                    <tr key={i} className="border-b border-slate-50 hover:bg-rose-50/30 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-700 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                          <Package size={14} className="text-slate-400" />
                        </div>
                        {item.name}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-slate-500 font-medium">{item.alert} Pcs</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`px-3 py-1 rounded-lg text-xs font-bold ${
                          item.current <= item.alert / 2 ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                        }`}>
                          {item.current} Pcs Left
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-slate-400">All products are well stocked!</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}