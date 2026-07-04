import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, } from "@/components/ui/dialog"
import { Search, Loader2, ShieldAlert, ShieldCheck, ShieldX, Edit2, ChevronLeft, ChevronRight } from "lucide-react"

export default function CustomerCreditLimits() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editCust, setEditCust] = useState<any>(null)
  const [creditLimit, setCreditLimit] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchCustomers = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/customers?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setCustomers(res.data.customers.data)
        setCurrentPage(res.data.customers.current_page)
        setLastPage(res.data.customers.last_page)
        setTotalCount(res.data.customers.total)
      }
    } catch (error) {
      toast.error("Failed to load customers")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchCustomers(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const openDialog = (customer: any) => {
    setEditCust(customer)
    setCreditLimit(customer?.credit_limit || "")
    setIsDialogOpen(true)
  }

  const handleUpdateLimit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editCust) return;
    
    setIsSaving(true)
    try {
      await axios.put(`/customers/${editCust.id}/credit-limit`, { credit_limit: creditLimit }, getAuthHeaders())
      toast.success("Credit limit updated!")
      setIsDialogOpen(false)
      fetchCustomers(currentPage, search)
    } catch (error) {
      toast.error("Failed to update credit limit")
    } finally {
      setIsSaving(false)
    }
  }

  const getCreditStatus = (due: number, limit: number) => {
      if (!limit || limit <= 0) return { label: "No Limit Set", color: "bg-slate-100 text-slate-600", icon: <ShieldCheck size={14}/> }
      if (due >= limit) return { label: "Limit Exceeded", color: "bg-rose-100 text-rose-700 border-rose-200", icon: <ShieldX size={14}/> }
      if (due >= limit * 0.8) return { label: "Near Limit (80%+)", color: "bg-amber-100 text-amber-700 border-amber-200", icon: <ShieldAlert size={14}/> }
      return { label: "Safe", color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: <ShieldCheck size={14}/> }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Credit Limits
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Control maximum allowable due balance for your B2B customers.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input type="text" placeholder="Search customer..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
           <Table>
            <TableHeader className="bg-slate-50 border-b border-slate-200">
                <TableRow>
                <TableHead className="font-bold py-4 pl-6">CUSTOMER</TableHead>
                {/* NEW: GROUP COLUMN */}
                <TableHead className="font-bold">GROUP</TableHead>
                <TableHead className="font-bold text-right">CURRENT DUE</TableHead>
                <TableHead className="font-bold text-right">CREDIT LIMIT</TableHead>
                <TableHead className="font-bold text-center">STATUS</TableHead>
                <TableHead className="text-right font-bold pr-6">ACTION</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {/* Updated colSpan from 5 to 6 */}
                {loading ? ( <TableRow><TableCell colSpan={6} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow> ) 
                : customers.length === 0 ? ( <TableRow><TableCell colSpan={6} className="text-center h-48 font-medium text-slate-500">No customers found.</TableCell></TableRow> ) 
                : (
                customers.map((cust, index) => {
                    if (!cust) return null;

                    const due = Number(cust?.current_balance) > 0 ? Number(cust?.current_balance) : 0;
                    const limit = Number(cust?.credit_limit) || 0;
                    const status = getCreditStatus(due, limit);

                    return (
                    <TableRow key={cust?.id || `cust-${index}`} className="border-b border-slate-50 hover:bg-slate-50/50">
                        <TableCell className="pl-6 py-4">
                            <p className="font-bold text-slate-800">{cust?.name}</p>
                            <p className="text-[11px] font-semibold text-slate-500">Code: {cust?.code}</p>
                        </TableCell>
                        
                        {/* NEW: GROUP DATA CELL */}
                        <TableCell>
                            {cust?.group ? (
                                <span className="font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md text-xs border border-indigo-100">
                                    {cust.group.name}
                                </span>
                            ) : (
                                <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">General</span>
                            )}
                        </TableCell>

                        <TableCell className="text-right">
                            <p className={`font-bold ${due > 0 ? 'text-rose-600' : 'text-slate-600'}`}>৳ {due.toFixed(2)}</p>
                        </TableCell>
                        <TableCell className="text-right">
                            <p className="font-extrabold text-indigo-600">{limit > 0 ? `৳ ${limit.toFixed(2)}` : 'Unlimited'}</p>
                            {limit > 0 && <p className="text-[10px] text-slate-500 font-bold">Avail: ৳ {Math.max(limit - due, 0).toFixed(2)}</p>}
                        </TableCell>
                        <TableCell className="text-center">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase border ${status.color}`}>
                                {status.icon} {status.label}
                            </span>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                            <Button size="sm" variant="outline" onClick={() => openDialog(cust)} className="h-8 font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                                <Edit2 className="mr-1.5 h-3.5 w-3.5" /> Adjust Limit
                            </Button>
                        </TableCell>
                    </TableRow>
                ); }) )}
            </TableBody>
            </Table>
        </div>
        
        {/* Pagination */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchCustomers(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchCustomers(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Limit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[400px] bg-white/95 backdrop-blur-2xl rounded-3xl p-8">
            <DialogHeader>
                <DialogTitle className="text-xl font-bold text-slate-800">Update Credit Limit</DialogTitle>
                <p className="text-sm text-slate-500 font-medium">For {editCust?.name}</p>
            </DialogHeader>
            <form onSubmit={handleUpdateLimit} className="grid gap-4 mt-2">
                <div className="grid gap-2">
                    <Label className="text-indigo-800 font-bold">New Credit Limit Amount (৳)</Label>
                    <Input type="number" step="0.01" value={creditLimit} onChange={(e) => setCreditLimit(e.target.value)} placeholder="Enter 0 for unlimited" className="h-12 rounded-xl bg-white focus:ring-indigo-600 text-lg font-bold" />
                </div>
                <Button type="submit" disabled={isSaving} className="mt-2 h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                    {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Save Limit"}
                </Button>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}