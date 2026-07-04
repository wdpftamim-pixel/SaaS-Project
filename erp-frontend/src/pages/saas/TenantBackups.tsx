import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, DatabaseBackup, Search, HardDrive, ShieldCheck, AlertTriangle, RefreshCw } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function TenantBackups() {
  const [backups, setBackups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [processingId, setProcessingId] = useState<string | null>(null)

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchBackups = async () => {
    setLoading(true)
    try {
      const res = await axios.get('saas/backups', getAuthHeaders())
      if (res.data.success) {
        setBackups(res.data.data)
      }
    } catch (error) {
      toast.error("Failed to load backup data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBackups()
  }, [])

  //  Handle Triggering a New Backup
  const handleTriggerBackup = async (tenantId: string) => {
    setProcessingId(tenantId);
    try {
      const res = await axios.post(`saas/backups/${tenantId}/trigger`, {}, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message)
        fetchBackups() // Refresh the list to show new timestamps
      }
    } catch (error) {
      toast.error("Failed to generate backup")
    } finally {
      setProcessingId(null)
    }
  }

  const filteredBackups = backups.filter(b => 
    b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.id.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-emerald-50 p-4 rounded-2xl text-emerald-600 border border-emerald-100 shadow-inner">
            <DatabaseBackup size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Database Backups</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Manage and monitor daily data backups for all tenants.</p>
          </div>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input 
            placeholder="Search business name..." 
            className="pl-9 h-11 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-emerald-500" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Grid Layout for Backup Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBackups.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-500 bg-white rounded-3xl border border-dashed border-slate-200 font-medium">
            No business records found.
          </div>
        ) : (
          filteredBackups.map(tenant => (
            <div key={tenant.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 flex flex-col hover:border-emerald-200 hover:shadow-md transition-all group">
              
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-800">{tenant.name}</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">ID: {tenant.id}</p>
                </div>
                {tenant.status === 'Secure' ? (
                  <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border border-emerald-200">
                    <ShieldCheck size={12}/> Secure
                  </span>
                ) : (
                  <span className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border border-amber-200">
                    <AlertTriangle size={12}/> Warning
                  </span>
                )}
              </div>

              <div className="flex-1 space-y-4 mb-5">
                <div className="flex items-center gap-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <DatabaseBackup className="text-slate-400" size={18} />
                  <div>
                    <div className="font-bold text-slate-700">Last Backup</div>
                    <div className="text-xs font-medium text-slate-500">{tenant.last_backup} ({tenant.exact_date})</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <HardDrive className="text-slate-400" size={18} />
                  <div>
                    <div className="font-bold text-slate-700">Storage Used</div>
                    <div className="text-xs font-medium text-slate-500">{tenant.size} .sql archive</div>
                  </div>
                </div>
              </div>

              <Button 
                onClick={() => handleTriggerBackup(tenant.id)}
                disabled={processingId === tenant.id}
                className="w-full h-11 bg-slate-900 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors"
              >
                {processingId === tenant.id ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
                ) : (
                  <><RefreshCw className="mr-2 h-4 w-4" /> Trigger Manual Backup</>
                )}
              </Button>

            </div>
          ))
        )}
      </div>

    </div>
  )
}