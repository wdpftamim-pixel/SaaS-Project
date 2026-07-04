import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Loader2, ChevronLeft, ChevronRight, FileText, Calendar, Building2 } from "lucide-react"

export default function PaymentHistory() {
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchPayments = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/supplier-payments?page=${page}&search=${searchQuery}`, getAuthHeaders())
      const data = res.data.data;
      setPayments(data.data || [])
      setCurrentPage(data.current_page || 1)
      setLastPage(data.last_page || 1)
      setTotalCount(data.total || 0)
    } catch (error) {
      toast.error("Failed to load payment history")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPayments(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchPayments(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <FileText className="text-indigo-600" /> Payment History
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Log of all payments made to your suppliers.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input type="text" placeholder="Search by reference or supplier..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-100/50">
              <TableRow>
                <TableHead className="font-bold text-slate-600 py-4 pl-6">DATE & REF</TableHead>
                <TableHead className="font-bold text-slate-600">SUPPLIER</TableHead>
                <TableHead className="font-bold text-slate-600 text-center">PAYMENT METHOD</TableHead>
                <TableHead className="font-bold text-slate-600 text-right pr-6">AMOUNT PAID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-indigo-600" /> Loading records...</TableCell></TableRow>
              ) : payments.length === 0 ? ( <TableRow><TableCell colSpan={4} className="text-center h-64 text-slate-500 font-medium">No payments recorded yet.</TableCell></TableRow>
              ) : (
                payments.map((payment) => (
                  <TableRow key={payment.id} className="hover:bg-white transition-colors border-b border-slate-50">
                    <TableCell className="pl-6 py-4">
                        <span className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><Calendar size={14}/> {new Date(payment.payment_date).toLocaleDateString()}</span>
                        <span className="text-xs text-slate-500 font-medium mt-1 block">{payment.reference || 'No Ref'}</span>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                            <Building2 size={16} className="text-slate-400" />
                            <span className="font-bold text-slate-700">{payment.supplier?.name || "Unknown"}</span>
                        </div>
                    </TableCell>
                    <TableCell className="text-center">
                        <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                            {payment.method.replace('_', ' ')}
                        </span>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                        <span className="font-black text-emerald-600 text-lg">৳ {Number(payment.amount).toFixed(2)}</span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span></span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchPayments(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchPayments(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}