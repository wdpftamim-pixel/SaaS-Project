import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, Loader2, Award, Calculator, ChevronLeft, ChevronRight } from "lucide-react"

export default function CustomerLoyalty() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editCust, setEditCust] = useState<any>(null)
  const [adjustPoints, setAdjustPoints] = useState("")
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
    setAdjustPoints("") // Reset input
    setIsDialogOpen(true)
  }

  const handleAdjustPoints = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!adjustPoints || adjustPoints === "0") {
        toast.error("Please enter a valid point value to add or deduct.")
        return;
    }

    setIsSaving(true)
    try {
      await axios.put(`/customers/${editCust.id}/loyalty-points`, { points: Number(adjustPoints) }, getAuthHeaders())
      toast.success("Points adjusted successfully!")
      setIsDialogOpen(false)
      fetchCustomers(currentPage, search)
    } catch (error) {
      toast.error("Failed to adjust points")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-amber-600 tracking-tight flex items-center gap-2">
            Loyalty & Reward Points
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Manage reward points for your customers.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input type="text" placeholder="Search customer..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
            <Table>
            <TableHeader className="bg-amber-50/50 border-b border-amber-100">
                <TableRow>
                <TableHead className="font-bold py-4 pl-6 text-amber-800">CUSTOMER</TableHead>
                {/* NEW: GROUP COLUMN */}
                <TableHead className="font-bold text-amber-800">GROUP</TableHead>
                <TableHead className="font-bold text-amber-800">CONTACT</TableHead>
                <TableHead className="font-bold text-center text-amber-800">TOTAL POINTS</TableHead>
                <TableHead className="text-right font-bold pr-6 text-amber-800">ACTION</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {/* Updated colSpan from 4 to 5 */}
                {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-amber-600" /></TableCell></TableRow> ) 
                : customers.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-48 font-medium text-slate-500">No customers found.</TableCell></TableRow> ) 
                : (
                customers.map((cust, index) => {
                    // SAFETY CHECK
                    if (!cust) return null;

                    return (
                    <TableRow key={cust?.id || `cust-${index}`} className="border-b border-slate-50 hover:bg-amber-50/30">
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

                        <TableCell>
                            <p className="text-sm text-slate-600">{cust?.phone || 'N/A'}</p>
                        </TableCell>
                        <TableCell className="text-center">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-extrabold bg-amber-100 text-amber-700 border border-amber-200">
                                <Award size={16} /> {cust?.loyalty_points || 0}
                            </span>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                            <Button size="sm" variant="outline" onClick={() => openDialog(cust)} className="h-8 font-bold border-amber-200 text-amber-700 hover:bg-amber-100">
                                <Calculator className="mr-1.5 h-3.5 w-3.5" /> Adjust Points
                            </Button>
                        </TableCell>
                    </TableRow>
                ); })
                )}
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

      {/* Adjust Points Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[400px] bg-white/95 backdrop-blur-2xl rounded-3xl p-8">
            <DialogHeader>
                <DialogTitle className="text-xl font-bold text-slate-800">Adjust Loyalty Points</DialogTitle>
                <p className="text-sm text-slate-500 font-medium">Current Points: <span className="font-bold text-amber-600">{editCust?.loyalty_points || 0}</span></p>
            </DialogHeader>
            <form onSubmit={handleAdjustPoints} className="grid gap-4 mt-2">
                <div className="grid gap-2">
                    <Label className="text-amber-800 font-bold">Add or Deduct Points</Label>
                    <Input type="number" value={adjustPoints} onChange={(e) => setAdjustPoints(e.target.value)} placeholder="Use - to deduct (e.g. 50 or -20)" className="h-12 rounded-xl bg-white focus:ring-amber-500 text-lg font-bold" />
                    <span className="text-xs text-slate-500">Type <strong className="text-emerald-600">50</strong> to add, or <strong className="text-rose-600">-20</strong> to deduct.</span>
                </div>
                <Button type="submit" disabled={isSaving} className="mt-2 h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-lg">
                    {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Save Adjustment"}
                </Button>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}