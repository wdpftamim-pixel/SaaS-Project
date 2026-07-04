import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Loader2, ChevronLeft, ChevronRight, HandCoins } from "lucide-react"

export default function CustomerOutstanding() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchOutstanding = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/customers?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        // Filter only customers who owe us money (current_balance > 0)
        const outstandingList = res.data.customers.data.filter((c: any) => Number(c.current_balance) > 0)
        setCustomers(outstandingList)
        setCurrentPage(res.data.customers.current_page)
        setLastPage(res.data.customers.last_page)
        setTotalCount(outstandingList.length)
      }
    } catch (error) {
      toast.error("Failed to load outstanding balances")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOutstanding(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchOutstanding(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-rose-700 tracking-tight flex items-center gap-2">
            Outstanding Balances (Due)
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">List of customers who have pending due amounts.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input 
            type="text" 
            placeholder="Search customer..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" 
          />
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
            <Table>
            <TableHeader className="bg-rose-50 border-b border-rose-100">
                <TableRow>
                <TableHead className="font-bold py-4 pl-6 text-rose-800">CUSTOMER</TableHead>
                <TableHead className="font-bold text-rose-800">CONTACT</TableHead>
                <TableHead className="font-bold text-right text-rose-800">TOTAL DUE</TableHead>
                <TableHead className="text-right font-bold pr-6 text-rose-800">ACTION</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-600" /></TableCell></TableRow> ) 
                : customers.length === 0 ? ( 
                  <TableRow>
                    <TableCell colSpan={4} className="text-center h-48">
                      <div className="flex flex-col items-center justify-center text-slate-500">
                        <div className="h-12 w-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">🎉</div>
                        <p className="font-bold text-lg text-slate-700">Zero Dues!</p>
                        <p className="text-sm">No customers currently have any outstanding balance.</p>
                      </div>
                    </TableCell>
                  </TableRow> 
                ) 
                : (
                customers.map((cust) => (
                    <TableRow key={cust.id} className="border-b border-slate-50 hover:bg-rose-50/30">
                    <TableCell className="pl-6 py-4">
                        <p className="font-bold text-slate-800 text-md">{cust.name}</p>
                        <p className="text-xs font-semibold text-slate-500">Code: {cust.code}</p>
                    </TableCell>
                    <TableCell>
                        <p className="text-sm text-slate-600">{cust.phone || 'N/A'}</p>
                    </TableCell>
                    <TableCell className="text-right">
                        <p className="font-extrabold text-xl text-rose-600">
                            ৳ {Number(cust.current_balance).toFixed(2)}
                        </p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Pending Collection</p>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                        <Button size="sm" onClick={() => toast.info("Collection feature will be unlocked with the Sales module.")} className="h-9 bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-sm">
                            <HandCoins className="mr-2 h-4 w-4" /> Collect Due
                        </Button>
                    </TableCell>
                    </TableRow>
                ))
                )}
            </TableBody>
            </Table>
        </div>

        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchOutstanding(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchOutstanding(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}