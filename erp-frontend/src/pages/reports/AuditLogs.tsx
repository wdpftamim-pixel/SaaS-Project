import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, ShieldAlert, User, Clock, ChevronLeft, ChevronRight } from "lucide-react"

export default function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchLogs = async (page = 1) => {
    setLoading(true)
    try {
      const res = await axios.get(`/reports/audit-logs?page=${page}`, getAuthHeaders())
      setLogs(res.data.data || [])
      setCurrentPage(res.data.current_page || 1)
      setLastPage(res.data.last_page || 1)
      setTotalCount(res.data.total || 0)
    } catch (error) { toast.error("Failed to load Audit Logs") } 
    finally { setLoading(false) }
  }

  useEffect(() => { fetchLogs(1) }, [])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-slate-800 p-3.5 rounded-xl text-white border border-slate-700"><ShieldAlert size={24} strokeWidth={2.5} /></div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">System Audit Logs</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Track user activities, logins, and data modifications.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
            <div className="bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">Total Logged Events</p>
                <p className="text-lg font-black text-slate-800">{totalCount}</p>
            </div>
            <Button onClick={() => fetchLogs(1)} className="h-12 px-5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold transition-all active:scale-95">
                <Clock className="h-4 w-4 mr-2" /> Refresh Logs
            </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="overflow-x-auto min-h-[400px]">
              <Table>
                  <TableHeader className="bg-slate-50">
                      <TableRow>
                          <TableHead className="font-bold text-slate-500 pl-6 py-4 w-48">TIMESTAMP</TableHead>
                          <TableHead className="font-bold text-slate-500 w-48">USER</TableHead>
                          <TableHead className="font-bold text-slate-500 w-32 text-center">ACTION</TableHead>
                          <TableHead className="font-bold text-slate-500">DESCRIPTION & DETAILS</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {loading ? <TableRow><TableCell colSpan={4} className="text-center h-64"><Loader2 className="mx-auto h-8 w-8 animate-spin text-slate-600" /></TableCell></TableRow>
                      : logs.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center h-64 text-slate-500 font-medium">No activity recorded yet.</TableCell></TableRow>
                      : logs.map(log => (
                          <TableRow key={log.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50">
                              <TableCell className="pl-6 py-4">
                                  <p className="font-bold text-slate-800 text-sm">{new Date(log.created_at).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'})}</p>
                                  <p className="text-[11px] text-slate-500 font-bold mt-0.5">{new Date(log.created_at).toLocaleTimeString()}</p>
                              </TableCell>
                              <TableCell>
                                  <div className="flex items-center gap-2">
                                      <div className="h-6 w-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-500"><User size={12}/></div>
                                      <span className="font-semibold text-slate-700 text-sm">{log.user_name || 'System Auto'}</span>
                                  </div>
                              </TableCell>
                              <TableCell className="text-center">
                                  <span className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider ${log.event === 'created' ? 'bg-emerald-100 text-emerald-700' : log.event === 'deleted' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                                      {log.event || log.log_name}
                                  </span>
                              </TableCell>
                              <TableCell>
                                  <p className="text-sm font-bold text-slate-800">{log.description}</p>
                                  <p className="text-xs text-slate-500 mt-1 font-mono bg-slate-50 p-1.5 rounded inline-block max-w-xl truncate">
                                      {log.subject_type ? log.subject_type.split('\\').pop() : 'System Module'} ID: {log.subject_id || '-'}
                                  </p>
                              </TableCell>
                          </TableRow>
                      ))}
                  </TableBody>
              </Table>
          </div>
          
          {/* Pagination Component */}
          {!loading && totalCount > 0 && (
            <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-t border-slate-100">
              <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 20 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 20, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> logs</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchLogs(currentPage - 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200 hover:bg-slate-100"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
                <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchLogs(currentPage + 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200 hover:bg-slate-100">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
              </div>
            </div>
          )}
      </div>
    </div>
  )
}