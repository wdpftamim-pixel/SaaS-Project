import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, LifeBuoy, Search, CheckCircle2, Clock, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react"
import { Input } from "@/components/ui/input"

export default function SupportTickets() {
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  //  Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  //  Fetch Tickets with Pagination Parameter
  const fetchTickets = async (page: number) => {
    setLoading(true)
    try {
      const res = await axios.get(`saas/tickets?page=${page}`, getAuthHeaders())
      if (res.data.success) {
        setTickets(res.data.data)
        setCurrentPage(res.data.pagination.current_page)
        setTotalPages(res.data.pagination.last_page)
      }
    } catch (error) {
      toast.error("Failed to load tickets. Ensure database table exists.")
    } finally {
      setLoading(false)
    }
  }

  //  Re-fetch when currentPage changes
  useEffect(() => {
    fetchTickets(currentPage)
  }, [currentPage])

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      const res = await axios.patch(`saas/tickets/${id}/status`, { status: newStatus }, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message)
        // Update local state directly for fast UI
        setTickets(tickets.map(t => t.id === id ? { ...t, status: newStatus } : t))
      }
    } catch (error) {
      toast.error("Failed to update status")
    }
  }

  // Helper functions for UI
  const getPriorityColor = (priority: string) => {
    switch(priority?.toLowerCase()) {
      case 'high': return 'text-rose-600 bg-rose-50 border-rose-200'
      case 'medium': return 'text-amber-600 bg-amber-50 border-amber-200'
      case 'low': return 'text-slate-600 bg-slate-50 border-slate-200'
      default: return 'text-slate-600 bg-slate-50 border-slate-200'
    }
  }

  // Note: This search filters the CURRENT page only.
  const filteredTickets = tickets.filter(t => 
    t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.tenant_name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading && tickets.length === 0) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-rose-600" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-rose-50 p-4 rounded-2xl text-rose-600 border border-rose-100 shadow-inner">
            <LifeBuoy size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Support Tickets</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Manage and resolve issues reported by your tenants.</p>
          </div>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input 
            placeholder="Search subject or tenant (current page)..." 
            className="pl-9 h-11 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-rose-500" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Ticket List */}
      <div className="space-y-4">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-white rounded-3xl border border-dashed border-slate-200">
            No support tickets found. Everything looks good!
          </div>
        ) : (
          filteredTickets.map(ticket => (
            <div key={ticket.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col md:flex-row gap-6 md:items-center justify-between group hover:border-slate-300 transition-colors">
              
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${getPriorityColor(ticket.priority)}`}>
                    {ticket.priority || 'Standard'}
                  </span>
                  <span className="text-xs font-bold text-slate-400">ID: #{ticket.id}</span>
                </div>
                <h3 className="text-lg font-black text-slate-800 leading-tight">{ticket.subject}</h3>
                <p className="text-sm text-slate-500 font-medium line-clamp-1">{ticket.message}</p>
                <div className="text-xs text-slate-400 font-medium pt-2">
                  From: <span className="text-slate-700 font-bold">{ticket.tenant_name}</span> &bull; {ticket.created_at}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-center md:items-end">
                {/* Status Indicator */}
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                  {ticket.status === 'Open' && <AlertCircle size={16} className="text-rose-500" />}
                  {ticket.status === 'Pending' && <Clock size={16} className="text-amber-500" />}
                  {(ticket.status === 'Resolved' || ticket.status === 'Closed') && <CheckCircle2 size={16} className="text-emerald-500" />}
                  <span className="text-sm font-bold text-slate-700">{ticket.status}</span>
                </div>

                {/* Status Change Dropdown */}
                <select 
                  className="h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-100 hover:bg-slate-50"
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                >
                  <option value="Open">Mark Open</option>
                  <option value="Pending">Mark Pending</option>
                  <option value="Resolved">Mark Resolved</option>
                  <option value="Closed">Mark Closed</option>
                </select>
              </div>

            </div>
          ))
        )}
      </div>

      {/*  Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft size={16} /> Previous
          </button>
          
          <span className="text-sm font-bold text-slate-500">
            Page <span className="text-slate-800">{currentPage}</span> of {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      )}

    </div>
  )
}