import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, LifeBuoy, Plus, CheckCircle2, Clock, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function TenantSupport() {
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  //  Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [formData, setFormData] = useState({
    subject: "",
    message: "",
    priority: "Medium"
  })

  // Fetch Tickets with Page Parameter
  const fetchMyTickets = async (page: number) => {
    setLoading(true)
    try {
     
      const res = await axios.get(`/support-tickets?page=${page}`)
      if (res.data.success) {
        setTickets(res.data.data)
        setCurrentPage(res.data.pagination.current_page)
        setTotalPages(res.data.pagination.last_page)
      }
    } catch (error: any) {
      console.error("Fetch Error:", error.response?.data || error.message)
      setTickets([]) 
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    fetchMyTickets(currentPage)
  }, [currentPage])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.subject || !formData.message) {
      toast.error("Please fill in all fields.")
      return
    }

    setIsSubmitting(true)
    try {
      const res = await axios.post('/support-tickets', formData)

      if (res.data.success) {
        toast.success("Support ticket submitted successfully!")
        setFormData({ subject: "", message: "", priority: "Medium" })
        
        
        if (currentPage === 1) {
            fetchMyTickets(1)
        } else {
            setCurrentPage(1)
        }
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Unknown Server Error occurred.";
      toast.error(`Backend Error: ${errorMessage}`);
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'Resolved': return <CheckCircle2 size={16} className="text-emerald-500" />
      case 'Pending': return <Clock size={16} className="text-amber-500" />
      default: return <AlertCircle size={16} className="text-rose-500" />
    }
  }

  if (loading && tickets.length === 0) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-[#054451]" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="bg-rose-50 p-4 rounded-2xl text-rose-600 border border-rose-100 shadow-inner">
          <LifeBuoy size={28} strokeWidth={2.5} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Helpdesk & Support</h2>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Submit an issue or track your previous requests.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Create New Ticket Form */}
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 h-fit">
          <h3 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-4">
            <Plus size={20} className="text-[#054451]"/> Open New Ticket
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-700">Subject</label>
              <Input 
                placeholder="e.g., Invoice printer not working" 
                className="bg-slate-50 h-11 border-slate-200"
                value={formData.subject}
                onChange={e => setFormData({...formData, subject: e.target.value})}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-700">Priority</label>
              <select 
                className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#054451]"
                value={formData.priority}
                onChange={e => setFormData({...formData, priority: e.target.value})}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-700">Message / Details</label>
              <textarea 
                placeholder="Describe your problem in detail..." 
                rows={4} 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#054451]"
                value={formData.message}
                onChange={e => setFormData({...formData, message: e.target.value})}
              />
            </div>

            <Button 
              type="submit" 
              disabled={isSubmitting} 
              className="w-full h-11 bg-[#054451] hover:bg-[#04333d] text-white font-bold rounded-xl"
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Submit Ticket"}
            </Button>
          </form>
        </div>

        {/* My Ticket History */}
        <div className="lg:col-span-2 flex flex-col h-full">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-lg font-black text-slate-800 ml-2">My Ticket History</h3>
             {loading && tickets.length > 0 && <Loader2 className="animate-spin h-5 w-5 text-[#054451]" />}
          </div>
          
          <div className="space-y-4 flex-1">
            {tickets.length === 0 ? (
              <div className="text-center py-12 text-slate-500 bg-white rounded-3xl border border-dashed border-slate-200 font-medium">
                You haven't opened any support tickets yet.
              </div>
            ) : (
              tickets.map((ticket, index) => (
                <div key={index} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-slate-300 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border bg-slate-50 text-slate-600 border-slate-200">
                        {ticket.priority} Priority
                      </span>
                      <span className="text-xs font-bold text-slate-400">ID: #{ticket.id}</span>
                    </div>
                    <h4 className="font-bold text-slate-800 text-base">{ticket.subject}</h4>
                    <p className="text-sm text-slate-500 line-clamp-1">{ticket.message}</p>
                    <p className="text-[11px] font-semibold text-slate-400">Submitted on: {new Date(ticket.created_at).toLocaleDateString()}</p>
                  </div>
                  
                  <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 self-start sm:self-auto">
                    {getStatusIcon(ticket.status || 'Open')}
                    <span className="text-sm font-bold text-slate-700">{ticket.status || 'Open'}</span>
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

      </div>
    </div>
  )
}