import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Users, Building2, CreditCard, Activity, ArrowRight, ShieldAlert, TrendingUp, BarChart2, PieChart as PieChartIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts'

// Premium color palette for charts
const COLORS = ['#054451', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899']

export default function SaasDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>({
      metrics: { total_tenants: 0, active_tenants: 0, total_revenue: 0 },
      plan_distribution: [],
      recent_tenants: []
  })

  const fetchDashboardData = async () => {
      try {
          const res = await axios.get(`http://erp-backend.test/api/saas/dashboard-stats`, {
              headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }
          })
          if (res.data.success) {
              setStats(res.data.data)
          }
      } catch (error) {
          toast.error("Failed to load SaaS analytics")
      } finally {
          setLoading(false)
      }
  }

  useEffect(() => {
      fetchDashboardData()
  }, [])

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-[#054451]" /></div>

  //  Fallback data for charts (Until backend provides real monthly data)
  const revenueTrendData = stats.revenue_trend || [
    { month: 'Jan', revenue: 4500 }, { month: 'Feb', revenue: 8200 },
    { month: 'Mar', revenue: 12500 }, { month: 'Apr', revenue: 18000 },
    { month: 'May', revenue: 24000 }, { month: 'Jun', revenue: 32000 }
  ]

  const tenantGrowthData = stats.tenant_growth || [
    { month: 'Jan', tenants: 2 }, { month: 'Feb', tenants: 5 },
    { month: 'Mar', tenants: 8 }, { month: 'Apr', tenants: 12 },
    { month: 'May', tenants: 18 }, { month: 'Jun', tenants: 25 }
  ]

  // Filter plan distribution to only show plans with > 0 count for the pie chart
  const activePlansChart = stats.plan_distribution.filter((p: any) => p.count > 0)

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 pb-12">
      
      {/*  Top Header / Hero Section */}
      <div className="relative overflow-hidden bg-[#054451] p-8 md:p-10 rounded-[2rem] shadow-xl text-white border border-[#0a5a6a]">
        {/* Decorative background patterns */}
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-48 h-48 bg-sky-400 opacity-10 rounded-full blur-2xl"></div>
        
        <div className="relative z-10">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3 text-white">
              <ShieldAlert className="text-emerald-400" size={36} />
              SaaS Control Center
          </h2>
        </div>
      </div>

      {/*  Top Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-3xl border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <CardContent className="p-6 flex items-center gap-5">
                <div className="p-4 bg-sky-50 text-sky-600 rounded-2xl"><Building2 size={32} strokeWidth={2} /></div>
                <div>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Tenants</p>
                    <h3 className="text-4xl font-black text-slate-800">{stats.metrics.total_tenants}</h3>
                </div>
            </CardContent>
        </Card>
        
        <Card className="rounded-3xl border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <CardContent className="p-6 flex items-center gap-5">
                <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl"><Activity size={32} strokeWidth={2} /></div>
                <div>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Active Businesses</p>
                    <h3 className="text-4xl font-black text-slate-800">{stats.metrics.active_tenants}</h3>
                </div>
            </CardContent>
        </Card>

        <Card className="rounded-3xl border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
            <CardContent className="p-6 flex items-center gap-5">
                <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl"><CreditCard size={32} strokeWidth={2} /></div>
                <div>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Revenue</p>
                    <h3 className="text-4xl font-black text-slate-800">৳ {Number(stats.metrics.total_revenue).toLocaleString('en-IN')}</h3>
                </div>
            </CardContent>
        </Card>
      </div>

      {/*  Charts Section: Row 1 (Revenue Area Chart & Plan Donut Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Revenue Trend Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp size={20} className="text-[#054451]" /> Revenue Growth (Last 6 Months)
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#054451" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#054451" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `৳${value/1000}k`} />
                <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                formatter={(value: any) => [`৳ ${Number(value).toLocaleString('en-IN')}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#054451" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Plan Distribution Donut Chart */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
            <PieChartIcon size={20} className="text-[#054451]" /> Plan Distribution
          </h3>
          <div className="flex-1 h-[250px] w-full flex items-center justify-center mt-4">
            {activePlansChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={activePlansChart}
                    cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={5}
                    dataKey="count" nameKey="name" stroke="none"
                  >
                    {activePlansChart.map((_: any, index: number)=> (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }} 
                    formatter={(value: any) => [`${value} Tenants`, 'Count']}
                    />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', fontWeight: '600', color: '#475569' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400">
                <PieChartIcon size={48} className="mb-3 opacity-20" />
                <p className="text-sm font-medium">No active subscriptions yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/*  Bottom Section: Row 2 (Tenant Growth Bar Chart & Recent Onboardings) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Tenant Growth Bar Chart */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-6">
              <BarChart2 size={20} className="text-sky-600" /> New Tenant Onboardings
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tenantGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} allowDecimals={false} />
                 <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}
                    cursor={{fill: '#f8fafc'}}
                    formatter={(value: any) => [`${value} Tenants`, 'Onboarded']}
                    />
                  <Bar dataKey="tenants" name="Tenants Onboarded" fill="#3b82f6" radius={[6, 6, 0, 0]}>
                    {tenantGrowthData.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={index === tenantGrowthData.length - 1 ? '#054451' : '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Tenants List */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                  <h3 className="font-black text-slate-800 text-lg flex items-center gap-2"><Users size={20} className="text-purple-600" /> Recent Signups</h3>
                  <Link to="/saas/tenants" className="text-sm font-bold text-[#054451] hover:underline flex items-center gap-1">View All <ArrowRight size={16}/></Link>
              </div>
              
              <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar max-h-[300px]">
                  {stats.recent_tenants.length === 0 ? (
                      <div className="text-center py-10 border border-dashed border-slate-200 rounded-2xl text-slate-500 font-medium">
                          No tenants found in the central database.
                      </div>
                  ) : (
                      stats.recent_tenants.map((tenant: any) => (
                          <div key={tenant.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-300 hover:bg-white transition-all shadow-sm">
                              <div>
                                  <h4 className="font-bold text-slate-800">{tenant.name}</h4>
                                  <p className="text-[11px] text-slate-500 mt-1 font-medium">{tenant.email}</p>
                              </div>
                              <div className="text-right">
                                  <span className={`text-[10px] uppercase tracking-wider font-black px-2.5 py-1 rounded-md border ${tenant.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-rose-50 text-rose-600 border-rose-200'}`}>
                                      {tenant.status}
                                  </span>
                                  <p className="text-[10px] font-bold text-slate-400 mt-2">{tenant.date}</p>
                              </div>
                          </div>
                      ))
                  )}
              </div>
          </div>

      </div>
    </div>
  )
}