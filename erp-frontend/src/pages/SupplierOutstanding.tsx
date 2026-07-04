import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Loader2, ChevronLeft, ChevronRight, Banknote, Building2 } from "lucide-react"
import { Link } from "react-router-dom"

export default function OutstandingPayables() {
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  // Notice the ?due_only=true
  const fetchDueSuppliers = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/suppliers?page=${page}&search=${searchQuery}&due_only=true`, getAuthHeaders())
      const data = res.data.suppliers || res.data;
      setSuppliers(data.data || [])
      setCurrentPage(data.current_page || 1)
      setLastPage(data.last_page || 1)
      setTotalCount(data.total || 0)
    } catch (error) {
      toast.error("Failed to load outstanding payables")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDueSuppliers(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchDueSuppliers(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-rose-100 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-rose-700 tracking-tight flex items-center gap-2">
            <Banknote className="text-rose-600" /> Outstanding Payables
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">List of suppliers whom you owe money.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input type="text" placeholder="Search supplier..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-rose-100 focus:bg-white rounded-xl shadow-sm" />
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-rose-50/50">
              <TableRow>
                <TableHead className="font-bold text-rose-800 py-4 pl-6">SUPPLIER</TableHead>
                <TableHead className="font-bold text-rose-800">CONTACT</TableHead>
                <TableHead className="font-bold text-rose-800 text-right">TOTAL DUE</TableHead>
                <TableHead className="font-bold text-rose-800 text-right pr-6">ACTION</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-rose-600" /> Loading payables...</TableCell></TableRow>
              ) : suppliers.length === 0 ? ( 
                <TableRow>
                    <TableCell colSpan={4} className="text-center h-64">
                        <div className="flex flex-col items-center justify-center text-slate-500">
                            <div className="h-12 w-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">🎉</div>
                            <p className="font-bold text-lg text-slate-700">Zero Due!</p>
                            <p className="text-sm">You don't owe money to any suppliers.</p>
                        </div>
                    </TableCell>
                </TableRow>
              ) : (
                suppliers.map((supplier) => (
                  <TableRow key={supplier.id} className="hover:bg-rose-50/30 transition-colors border-b border-slate-50">
                    <TableCell className="pl-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                <Building2 size={18} />
                            </div>
                            <div>
                                <span className="font-bold text-slate-800 text-sm block">{supplier.name}</span>
                                <span className="text-xs font-semibold text-slate-400">Code: {supplier.code || 'N/A'}</span>
                            </div>
                        </div>
                    </TableCell>
                    <TableCell className="text-slate-600 font-medium text-sm">
                        {supplier.phone || 'No phone number'}
                    </TableCell>
                    <TableCell className="text-right">
                        <span className="font-black text-rose-600 text-lg block">৳ {Number(supplier.current_balance).toFixed(2)}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Payable Balance</span>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      {/* Navigate to Purchase Due Payments where actual payment logic lives */}
                      <Link to="/purchase/due-payments">
                        <Button size="sm" className="h-9 px-4 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-md">
                            <Banknote className="h-4 w-4 mr-1.5" /> Make Payment
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}