import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Calculator, LockOpen, Lock, Loader2, Search, Clock, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react"

export default function CashRegisters() {
  const [registers, setRegisters] = useState<any[]>([])
  const [activeRegister, setActiveRegister] = useState<any>(null)
  const [branches, setBranches] = useState<any[]>([])
  
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [search, setSearch] = useState("")

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Dialogs
  const [isOpenDialogOpen, setIsOpenDialogOpen] = useState(false)
  const [isCloseDialogOpen, setIsCloseDialogOpen] = useState(false)

  // Forms
  const [openForm, setOpenForm] = useState({ name: "Main Counter", branch_id: "", opening_balance: "" })
  const [closeForm, setCloseForm] = useState({ closing_balance: "", note: "" })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const loadInitialData = async () => {
    setLoading(true)
    try {
      // Fetch Branches for the dropdown
      const branchRes = await axios.get(`/branches?all=true`, getAuthHeaders()).catch(() => ({ data: {} }))
      setBranches(branchRes.data?.data || [])

      // Check if user has an active register
      checkActiveRegister()
      // Fetch register history
      fetchRegisters(1, search)
    } catch (e) {
      toast.error("Failed to load data")
    } finally {
      setLoading(false)
    }
  }

 const checkActiveRegister = async () => {
    try {
      const res = await axios.get(`/cash-registers/check-open`, getAuthHeaders())
      console.log("Active Register Data:", res.data.data) 
      setActiveRegister(res.data.data || null)
    } catch (e) {
      console.error("Failed to check active register", e)
      setActiveRegister(null)
    }
  }

  const fetchRegisters = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/cash-registers?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        const data = res.data.data;
        setRegisters(data.data || [])
        setCurrentPage(data.current_page || 1)
        setLastPage(data.last_page || 1)
        setTotalCount(data.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load register history")
    }
  }

  useEffect(() => {
    loadInitialData()
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchRegisters(1, search) }, 500)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleOpenRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!openForm.branch_id || !openForm.opening_balance) return toast.error("Please fill required fields")
    
    setIsSaving(true)
    try {
      await axios.post(`/cash-registers/open`, openForm, getAuthHeaders())
      toast.success("Register opened successfully! Ready for sales.")
      setIsOpenDialogOpen(false)
      checkActiveRegister()
      fetchRegisters(1, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to open register")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCloseRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeRegister) return
    if (!closeForm.closing_balance) return toast.error("Please enter the counted cash amount")
    
    setIsSaving(true)
    try {
      await axios.post(`/cash-registers/${activeRegister.id}/close`, closeForm, getAuthHeaders())
      toast.success("Register closed successfully! Day End calculation done.")
      setIsCloseDialogOpen(false)
      setActiveRegister(null)
      fetchRegisters(1, search)
      setCloseForm({ closing_balance: "", note: "" })
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to close register")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* SMART TOP DASHBOARD  */}
      <div className={`p-8 rounded-3xl shadow-lg border relative overflow-hidden transition-all duration-500 ${activeRegister ? 'bg-gradient-to-br from-indigo-50 to-white border-indigo-100' : 'bg-gradient-to-br from-slate-50 to-white border-slate-200'}`}>
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
            <div>
                <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
                    <Calculator className={activeRegister ? "text-indigo-600" : "text-slate-400"} size={32} /> 
                    Cash Register / Till
                </h2>
                <p className="text-base text-slate-500 mt-2 font-medium">
                    {activeRegister 
                        ? "Your register is currently open. All POS sales will be tracked here." 
                        : "You don't have an active register. Open one to start selling."}
                </p>
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto">
                {activeRegister ? (
                    <div className="flex flex-col items-end w-full md:w-auto">
                        <span className="bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 mb-3">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Register Open
                        </span>
                        <Button onClick={() => setIsCloseDialogOpen(true)} className="h-14 px-8 text-lg rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xl hover:scale-105 transition-transform w-full md:w-auto">
                            <Lock className="mr-2 h-5 w-5" /> Close Register (Day End)
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-col items-end w-full md:w-auto">
                        <span className="bg-slate-200 text-slate-600 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 mb-3">
                            <Lock size={14}/> Register Closed
                        </span>
                        <Button onClick={() => setIsOpenDialogOpen(true)} className="h-14 px-8 text-lg rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xl hover:scale-105 transition-transform w-full md:w-auto">
                            <LockOpen className="mr-2 h-5 w-5" /> Open Register (Day Start)
                        </Button>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* History Section */}
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h3 className="text-lg font-bold text-slate-800">Register History (Audit Trail)</h3>
            <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input type="text" placeholder="Search registers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white border-slate-200 focus:bg-white rounded-xl shadow-sm" />
            </div>
        </div>

        <div className="overflow-x-auto min-h-[300px]">
            <Table>
            <TableHeader className="bg-slate-50">
                <TableRow>
                <TableHead className="font-bold text-slate-600 py-4 pl-6">REGISTER DETAILS</TableHead>
                <TableHead className="font-bold text-slate-600">OPENING</TableHead>
                <TableHead className="font-bold text-slate-600">CLOSING</TableHead>
                <TableHead className="font-bold text-slate-600 text-right">DIFFERENCE</TableHead>
                <TableHead className="font-bold text-slate-600 text-center pr-6">STATUS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-48 text-slate-500"><Loader2 className="mx-auto h-6 w-6 animate-spin mb-2" /> Loading history...</TableCell></TableRow>
                ) : registers.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-48 text-slate-500 font-medium">No register history found.</TableCell></TableRow>
                ) : (
                registers.map((reg) => (
                    <TableRow key={reg.id} className="hover:bg-slate-50/50 transition-colors">
                        <TableCell className="pl-6 py-4">
                            <div className="flex flex-col gap-1">
                                <span className="font-bold text-slate-800">{reg.name}</span>
                                <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                                    <Clock size={12}/> Opened: {new Date(reg.opened_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                                </span>
                                {reg.closed_at && (
                                    <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                                        <Lock size={10}/> Closed: {new Date(reg.closed_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                                    </span>
                                )}
                            </div>
                        </TableCell>
                        <TableCell>
                            <span className="font-bold text-slate-700">৳ {Number(reg.opening_balance).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                        </TableCell>
                        <TableCell>
                            {reg.closing_balance !== null ? (
                                <div className="flex flex-col">
                                    <span className="font-bold text-slate-800">৳ {Number(reg.closing_balance).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                                    <span className="text-[10px] text-slate-500 font-semibold" title="System Calculated Expected Balance">Exp: ৳ {Number(reg.expected_balance).toLocaleString('en-IN')}</span>
                                </div>
                            ) : (
                                <span className="text-slate-400 text-sm italic">Not closed yet</span>
                            )}
                        </TableCell>
                        <TableCell className="text-right">
                            {reg.difference !== null ? (
                                <span className={`font-black px-2.5 py-1 rounded-lg text-sm ${Number(reg.difference) === 0 ? 'bg-emerald-50 text-emerald-600' : Number(reg.difference) > 0 ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600'}`}>
                                    {Number(reg.difference) > 0 ? '+' : ''}{Number(reg.difference).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                                </span>
                            ) : (
                                <span>--</span>
                            )}
                        </TableCell>
                        <TableCell className="text-center pr-6">
                            {reg.status === 'open' 
                                ? <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-1"><LockOpen size={10}/> Open</span>
                                : <span className="bg-slate-200 text-slate-600 px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest inline-flex items-center gap-1"><Lock size={10}/> Closed</span>
                            }
                        </TableCell>
                    </TableRow>
                ))
                )}
            </TableBody>
            </Table>
        </div>

        {/* Pagination */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchRegisters(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchRegisters(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* --- OPEN REGISTER DIALOG --- */}
      <Dialog open={isOpenDialogOpen} onOpenChange={setIsOpenDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl bg-white border-0 shadow-2xl">
          <DialogHeader className="pb-4 border-b border-slate-100">
            <DialogTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <LockOpen className="text-emerald-600 h-6 w-6" /> Open Register (Day Start)
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleOpenRegister} className="space-y-5 pt-4">
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Branch / Location *</Label>
              <select value={openForm.branch_id} onChange={(e) => setOpenForm({...openForm, branch_id: e.target.value})} required className="h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-emerald-500 text-sm font-medium outline-none">
                <option value="">-- Select Branch --</option>
                {branches.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Register Name</Label>
              <Input value={openForm.name} onChange={(e) => setOpenForm({...openForm, name: e.target.value})} required className="h-11 rounded-xl bg-slate-50 border-slate-200 font-medium" />
            </div>
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Opening Balance (Cash in Drawer) *</Label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400">৳</span>
                <Input type="number" min="0" step="0.01" value={openForm.opening_balance} onChange={(e) => setOpenForm({...openForm, opening_balance: e.target.value})} placeholder="0.00" required className="h-14 pl-10 rounded-xl bg-emerald-50 border-emerald-200 font-black text-emerald-700 text-xl focus:ring-emerald-500" autoFocus />
              </div>
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => setIsOpenDialogOpen(false)} className="rounded-xl h-12 px-6 text-slate-600 font-bold hover:bg-slate-100">Cancel</Button>
              <Button type="submit" disabled={isSaving} className="rounded-xl h-12 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md">
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : "Open Register"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* --- CLOSE REGISTER DIALOG --- */}
      <Dialog open={isCloseDialogOpen} onOpenChange={setIsCloseDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl bg-white border-0 shadow-2xl">
          <DialogHeader className="pb-4 border-b border-rose-100">
            <DialogTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Lock className="text-indigo-600 h-6 w-6" /> Close Register (Day End)
            </DialogTitle>
          </DialogHeader>
          <div className="bg-indigo-50/50 p-4 rounded-2xl mb-2 mt-4 border border-indigo-100">
             <p className="text-xs text-indigo-800 font-semibold mb-1 flex items-center gap-1"><AlertCircle size={12}/> Please count the actual cash in your drawer before closing.</p>
          </div>
          <form onSubmit={handleCloseRegister} className="space-y-5">
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Actual Closing Balance (Counted Cash) *</Label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400">৳</span>
                <Input type="number" step="0.01" value={closeForm.closing_balance} onChange={(e) => setCloseForm({...closeForm, closing_balance: e.target.value})} placeholder="0.00" required className="h-14 pl-10 rounded-xl bg-slate-50 border-slate-200 font-black text-indigo-700 text-xl focus:ring-indigo-500" autoFocus />
              </div>
            </div>
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Closing Note (Optional)</Label>
              <Input type="text" value={closeForm.note} onChange={(e) => setCloseForm({...closeForm, note: e.target.value})} placeholder="Any discrepancies or notes..." className="h-11 rounded-xl bg-slate-50 border-slate-200" />
            </div>
            <DialogFooter className="pt-4 border-t border-slate-100 mt-2">
              <Button type="button" variant="ghost" onClick={() => setIsCloseDialogOpen(false)} className="rounded-xl h-12 px-6 text-slate-600 font-bold hover:bg-slate-100">Cancel</Button>
              <Button type="submit" disabled={isSaving} className="rounded-xl h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : "Confirm & Close"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  )
}