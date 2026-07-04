import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Wallet, Plus, Trash2, Edit, Search, Loader2, Calendar, CreditCard, FileText, ChevronLeft, ChevronRight } from "lucide-react"

export default function IncomeExpense() {
  const [expenses, setExpenses] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [search, setSearch] = useState("")

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Form State
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null) // For editing
  const [formData, setFormData] = useState({
    category_id: "",
    amount: "",
    expense_date: new Date().toISOString().split('T')[0],
    payment_method: "cash",
    description: ""
  })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchDependencies = async () => {
    try {
      const catRes = await axios.get(`/expense-categories?all=true`, getAuthHeaders())
      setCategories(catRes.data.data || [])
    } catch (e) {
      toast.error("Failed to load categories")
    }
  }

  const fetchExpenses = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/expenses?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        const data = res.data.data;
        setExpenses(data.data || [])
        setCurrentPage(data.current_page || 1)
        setLastPage(data.last_page || 1)
        setTotalCount(data.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load expenses")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDependencies()
    fetchExpenses(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchExpenses(1, search) }, 500)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleOpenDialog = (exp: any = null) => {
    if (exp) {
        setEditId(exp.id)
        setFormData({
            category_id: exp.category_id,
            amount: exp.amount,
            expense_date: exp.expense_date,
            payment_method: exp.payment_method,
            description: exp.description || ""
        })
    } else {
        setEditId(null)
        setFormData({
            category_id: "", amount: "", expense_date: new Date().toISOString().split('T')[0],
            payment_method: "cash", description: ""
        })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.category_id || !formData.amount) return toast.error("Category and Amount are required")
    
    setIsSaving(true)
    try {
      if (editId) {
          await axios.put(`/expenses/${editId}`, formData, getAuthHeaders())
          toast.success("Expense updated successfully!")
      } else {
          await axios.post(`/expenses`, formData, getAuthHeaders())
          toast.success("Expense recorded successfully!")
      }
      setIsDialogOpen(false)
      fetchExpenses(currentPage, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to process expense")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this expense record?")) return
    try {
      await axios.delete(`/expenses/${id}`, getAuthHeaders())
      toast.success("Expense deleted successfully!")
      fetchExpenses(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete expense")
    }
  }

  const totalExpense = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0)

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm flex-1 w-full">
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <Wallet className="text-emerald-600" /> Income & Expenses
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="text-emerald-600 font-bold">{totalCount}</span> expense records found.</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-3xl shadow-lg text-white min-w-[250px] w-full md:w-auto flex flex-col justify-center items-center">
          <span className="text-emerald-100 font-bold uppercase tracking-widest text-xs mb-1">Page Current Expenses</span>
          <span className="text-3xl font-black">৳ {totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input type="text" placeholder="Search by Ref No or Category..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-12 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
        </div>
        <Button onClick={() => handleOpenDialog()} className="h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md">
          <Plus className="h-5 w-5 mr-1" /> Record Expense
        </Button>
      </div>

      {/* Expense Table */}
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
            <Table>
            <TableHeader className="bg-slate-100/50">
                <TableRow>
                <TableHead className="font-bold text-slate-600 py-4 pl-6">EXPENSE DETAILS</TableHead>
                <TableHead className="font-bold text-slate-600">CATEGORY</TableHead>
                <TableHead className="font-bold text-slate-600">PAYMENT</TableHead>
                <TableHead className="font-bold text-slate-600 text-right">AMOUNT</TableHead>
                <TableHead className="font-bold text-slate-600 text-center pr-6 w-32">ACTION</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-emerald-600" /> Loading expenses...</TableCell></TableRow>
                ) : expenses.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500 font-medium">No expenses found.</TableCell></TableRow>
                ) : (
                expenses.map((exp) => (
                    <TableRow key={exp.id} className="hover:bg-white border-b border-slate-50 transition-colors">
                    <TableCell className="pl-6 py-4">
                        <div className="flex flex-col gap-1">
                        <span className="font-bold text-slate-800 text-sm">{exp.reference_no}</span>
                        <span className="text-xs text-slate-500 font-semibold flex items-center gap-1"><Calendar size={12}/> {new Date(exp.expense_date).toLocaleDateString('en-GB')}</span>
                        {exp.description && <span className="text-xs text-slate-400 mt-1 max-w-xs truncate" title={exp.description}>{exp.description}</span>}
                        </div>
                    </TableCell>
                    <TableCell>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200">
                        <FileText size={12} /> {exp.category?.name || "Unknown"}
                        </span>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-1.5 text-slate-600 text-xs font-bold uppercase tracking-wider">
                        <CreditCard size={14} className="text-slate-400"/> {exp.payment_method}
                        </div>
                    </TableCell>
                    <TableCell className="text-right">
                        <span className="font-black text-rose-600 text-base">৳ {Number(exp.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </TableCell>
                    <TableCell className="text-center pr-6">
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(exp)} className="h-8 w-8 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg">
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(exp.id)} className="h-8 w-8 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </TableCell>
                    </TableRow>
                ))
                )}
            </TableBody>
            </Table>
        </div>

        {/* PAGINATION */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchExpenses(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchExpenses(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ADD/EDIT EXPENSE DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl bg-white border-0 shadow-2xl">
          <DialogHeader className="pb-4 border-b border-slate-100">
            <DialogTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Wallet className="text-emerald-600 h-6 w-6" /> {editId ? "Edit Expense Record" : "Record New Expense"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 pt-4">
            
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Expense Category *</Label>
              <select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} required className="h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-emerald-500 text-sm font-medium outline-none">
                <option value="">-- Select Category --</option>
                {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="font-bold text-slate-700">Amount (৳) *</Label>
                <Input type="number" min="0" step="0.01" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} placeholder="0.00" required className="h-11 rounded-xl bg-slate-50 border-slate-200 font-bold text-rose-600 text-lg" />
              </div>
              <div className="grid gap-2">
                <Label className="font-bold text-slate-700">Expense Date *</Label>
                <Input type="date" value={formData.expense_date} onChange={(e) => setFormData({...formData, expense_date: e.target.value})} required className="h-11 rounded-xl bg-slate-50 border-slate-200 font-medium" />
              </div>
            </div>

            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Payment Method *</Label>
              <select value={formData.payment_method} onChange={(e) => setFormData({...formData, payment_method: e.target.value})} className="h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none">
                <option value="cash">Cash</option>
                <option value="bank">Bank Transfer</option>
                <option value="bkash">Mobile Banking (bKash/Nagad)</option>
              </select>
            </div>

            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Description / Note</Label>
              <Input type="text" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="What was this expense for?" className="h-11 rounded-xl bg-slate-50 border-slate-200" />
            </div>

            <DialogFooter className="pt-4 border-t border-slate-100">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-xl h-11 px-6 border-slate-200 text-slate-600 font-bold hover:bg-slate-100">Cancel</Button>
              <Button type="submit" disabled={isSaving} className="rounded-xl h-11 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md">
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : (editId ? "Update Expense" : "Save Expense")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}