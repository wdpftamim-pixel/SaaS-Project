import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "sonner"
import { PauseCircle, Trash2, PlayCircle, Clock, Search, Loader2, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function DraftOrders() {
  const [drafts, setDrafts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  
  // Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const navigate = useNavigate()

  const fetchDrafts = async () => {
    try {
      const res = await axios.get(`/held-orders`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }
      })
      setDrafts(res.data.data || [])
    } catch (error) {
      toast.error("Failed to fetch draft orders")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchDrafts() }, [])

  // Reset to page 1 when searching
  useEffect(() => { setCurrentPage(1) }, [search])

  const deleteDraft = async (id: number) => {
    if (!confirm("Are you sure you want to remove this parked order?")) return;
    try {
      await axios.delete(`/held-orders/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }
      })
      toast.success("Draft removed successfully")
      fetchDrafts()
    } catch (error) {
      toast.error("Failed to delete draft")
    }
  }

  const recallDraft = (id: number) => {
    navigate(`/pos/terminal?recall_id=${id}`)
  }

  const filteredDrafts = drafts.filter(d => 
    d.reference.toLowerCase().includes(search.toLowerCase()) || 
    (d.customer?.name || "Walk-in Guest").toLowerCase().includes(search.toLowerCase()) ||
    d.note?.toLowerCase().includes(search.toLowerCase())
  )

  // Pagination Logic
  const totalPages = Math.ceil(filteredDrafts.length / itemsPerPage)
  const paginatedDrafts = filteredDrafts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <PauseCircle size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">Parked / Hold Orders</h2>
            <p className="text-sm font-semibold text-slate-500">Manage parked sales and recall them to the POS terminal.</p>
          </div>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
          <Input 
            placeholder="Search by ref, customer or note..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            className="pl-12 h-12 rounded-xl bg-slate-50 border-slate-200 font-medium focus-visible:ring-indigo-500" 
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
            <Table>
            <TableHeader className="bg-slate-50 border-b border-slate-100">
                <TableRow>
                <TableHead className="font-extrabold text-slate-600 py-4 pl-6">Reference & Time</TableHead>
                <TableHead className="font-extrabold text-slate-600 py-4">Customer</TableHead>
                <TableHead className="font-extrabold text-slate-600 py-4">Hold Note</TableHead>
                <TableHead className="font-extrabold text-slate-600 py-4">Items</TableHead>
                <TableHead className="font-extrabold text-slate-600 py-4">Est. Amount</TableHead>
                <TableHead className="font-extrabold text-slate-600 py-4 text-right pr-6">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? (
                <TableRow><TableCell colSpan={6} className="h-64 text-center"><Loader2 className="animate-spin h-8 w-8 text-indigo-600 mx-auto"/></TableCell></TableRow>
                ) : paginatedDrafts.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={6} className="h-64 text-center">
                        <PauseCircle size={48} className="mx-auto text-slate-200 mb-3" />
                        <p className="text-slate-400 font-bold text-lg">No parked orders found</p>
                    </TableCell>
                </TableRow>
                ) : (
                paginatedDrafts.map((draft) => (
                    <TableRow key={draft.id} className="hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                    <TableCell className="pl-6 py-4">
                        <span className="font-black text-slate-800 tracking-wide">{draft.reference}</span>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mt-1.5"><Clock size={12}/> {new Date(draft.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</div>
                    </TableCell>
                    <TableCell className="font-bold text-slate-700">
                        {draft.customer ? draft.customer.name : <span className="bg-slate-100 text-slate-500 px-2 py-1 rounded-md text-xs">Walk-in Guest</span>}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-600 max-w-[200px] truncate">
                        {draft.note || <span className="text-slate-300 italic">No note provided</span>}
                    </TableCell>
                    <TableCell>
                        <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg font-bold text-xs">{draft.items_count} items</span>
                    </TableCell>
                    <TableCell className="font-black text-slate-800 text-lg">৳ {Number(draft.subtotal).toLocaleString('en-IN', {minimumFractionDigits: 2})}</TableCell>
                    <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-2">
                        <Button onClick={() => recallDraft(draft.id)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl h-10 px-4 shadow-md transition-all active:scale-95">
                            <PlayCircle className="h-4 w-4 mr-2"/> Recall
                        </Button>
                        <Button variant="outline" onClick={() => deleteDraft(draft.id)} className="border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 rounded-xl h-10 px-3 transition-all">
                            <Trash2 className="h-4 w-4"/>
                        </Button>
                        </div>
                    </TableCell>
                    </TableRow>
                ))
                )}
            </TableBody>
            </Table>
        </div>

        {/* Pagination Footer */}
        {!loading && filteredDrafts.length > itemsPerPage && (
            <div className="bg-slate-50 border-t border-slate-100 p-4 flex items-center justify-between">
                <p className="text-sm font-bold text-slate-500 pl-2">
                    Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredDrafts.length)} of {filteredDrafts.length} drafts
                </p>
                <div className="flex items-center gap-2 pr-2">
                    <Button variant="outline" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="h-9 w-9 p-0 rounded-lg border-slate-200 text-slate-600">
                        <ChevronLeft size={16} />
                    </Button>
                    <div className="flex gap-1">
                        {Array.from({ length: totalPages }, (_, i) => (
                            <Button key={i} variant={currentPage === i + 1 ? 'default' : 'outline'} onClick={() => setCurrentPage(i + 1)} className={`h-9 w-9 p-0 rounded-lg font-bold ${currentPage === i + 1 ? 'bg-indigo-600 text-white shadow-md' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>
                                {i + 1}
                            </Button>
                        ))}
                    </div>
                    <Button variant="outline" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="h-9 w-9 p-0 rounded-lg border-slate-200 text-slate-600">
                        <ChevronRight size={16} />
                    </Button>
                </div>
            </div>
        )}
      </div>
    </div>
  )
}