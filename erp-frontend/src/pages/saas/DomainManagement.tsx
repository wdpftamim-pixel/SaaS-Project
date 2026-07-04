import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, Globe, Search, Link as LinkIcon, Building2 } from "lucide-react"
import { Input } from "@/components/ui/input"

export default function DomainManagement() {
  const [domains, setDomains] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchDomains = async () => {
    setLoading(true)
    try {
      const res = await axios.get('saas/domains', getAuthHeaders())
      if (res.data.success) {
        setDomains(res.data.data)
      }
    } catch (error) {
      toast.error("Failed to load domains")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDomains()
  }, [])

  const filteredDomains = domains.filter(d => 
    d.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.tenant_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.tenant_id.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
            <Globe size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Domain Management</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Monitor and manage all tenant subdomains and custom domains.</p>
          </div>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input 
            placeholder="Search domain or tenant..." 
            className="pl-9 h-11 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-sky-500" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Domain Name</th>
                <th className="px-6 py-4">Connected Tenant</th>
                <th className="px-6 py-4">Tenant Status</th>
                <th className="px-6 py-4">Registered On</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDomains.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-medium">No domains found.</td>
                </tr>
              ) : (
                filteredDomains.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <LinkIcon className="h-4 w-4 text-sky-500" />
                        <a href={`http://${item.domain}`} target="_blank" rel="noopener noreferrer" className="font-bold text-sky-600 hover:underline text-base">
                          {item.domain}
                        </a>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-slate-400" />
                        <div>
                          <div className="font-bold text-slate-800">{item.tenant_name}</div>
                          <div className="text-[10px] text-slate-500 font-medium uppercase mt-0.5">ID: {item.tenant_id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                        item.tenant_status ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {item.tenant_status ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium text-xs">
                      {new Date(item.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-right">
                       <a href={`http://${item.domain}`} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-sky-600 hover:underline">
                          Visit Site &rarr;
                       </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}