import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, Activity, Users, ShoppingBag, ShoppingCart, Building2, TrendingUp } from "lucide-react"

export default function UsageAnalytics() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axios.get('saas/analytics', getAuthHeaders())
        if (res.data.success) {
          setStats(res.data.data)
        }
      } catch (error) {
        toast.error("Failed to load analytics")
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [])

  if (loading || !stats) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="bg-fuchsia-50 p-4 rounded-2xl text-fuchsia-600 border border-fuchsia-100 shadow-inner">
          <Activity size={28} strokeWidth={2.5} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Usage Analytics</h2>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Monitor system-wide resource utilization and tenant activities.</p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Building2 size={24}/>} label="Active Businesses" value={stats.overview.total_active_tenants} color="text-blue-600" bg="bg-blue-50" border="border-blue-100" />
        <StatCard icon={<ShoppingBag size={24}/>} label="Total Products Items" value={stats.overview.total_system_products.toLocaleString()} color="text-emerald-600" bg="bg-emerald-50" border="border-emerald-100" />
        <StatCard icon={<ShoppingCart size={24}/>} label="Total Invoices/Sales" value={stats.overview.total_system_sales.toLocaleString()} color="text-indigo-600" bg="bg-indigo-50" border="border-indigo-100" />
        <StatCard icon={<Users size={24}/>} label="Total Registered Users" value={stats.overview.total_system_users.toLocaleString()} color="text-amber-600" bg="bg-amber-50" border="border-amber-100" />
      </div>

      {/* Tenant Breakdown Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <TrendingUp size={20} className="text-fuchsia-500"/> Tenant Usage Breakdown
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
              <tr>
                <th className="px-6 py-4">Business Name</th>
                <th className="px-6 py-4 text-center">Products Added</th>
                <th className="px-6 py-4 text-center">Sales Recorded</th>
                <th className="px-6 py-4 text-center">Active Users</th>
                <th className="px-6 py-4">Usage Activity Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {stats.tenant_breakdown.map((t: any, index: number) => {
                // Calculate an arbitrary activity percentage for the progress bar
                const totalActivity = stats.overview.total_system_sales || 1;
                const percentage = Math.min(100, Math.round((t.sales_count / totalActivity) * 100));
                
                return (
                  <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800">{t.tenant_name}</td>
                    <td className="px-6 py-4 text-center font-medium text-slate-600">{t.products_count.toLocaleString()}</td>
                    <td className="px-6 py-4 text-center font-medium text-slate-600">{t.sales_count.toLocaleString()}</td>
                    <td className="px-6 py-4 text-center font-medium text-slate-600">{t.users_count.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="w-full bg-slate-100 rounded-full h-2.5">
                        <div className={`h-2.5 rounded-full ${percentage > 50 ? 'bg-emerald-500' : percentage > 20 ? 'bg-amber-500' : 'bg-slate-300'}`} style={{ width: `${percentage}%` }}></div>
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold mt-1 text-right">{percentage}% of total sales</div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}

// Reusable Stat Card Component
function StatCard({ icon, label, value, color, bg, border }: any) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5 hover:border-slate-300 transition-colors">
      <div className={`p-4 rounded-2xl ${bg} ${color} border ${border} shadow-inner`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-bold text-slate-500 mb-0.5">{label}</p>
        <h3 className="text-2xl font-black text-slate-800 tracking-tight">{value}</h3>
      </div>
    </div>
  )
}