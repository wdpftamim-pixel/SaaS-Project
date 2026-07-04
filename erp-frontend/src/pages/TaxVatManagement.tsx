import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Receipt, Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react"

export default function TaxVatManagement() {
  const [taxes, setTaxes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [search, setSearch] = useState("")

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    rate: "",
    type: "exclusive",
    is_default: false
  })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchTaxes = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/tax-rates?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        const data = res.data.data;
        setTaxes(data.data || [])
        setCurrentPage(data.current_page || 1)
        setLastPage(data.last_page || 1)
        setTotalCount(data.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load tax rates")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTaxes(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchTaxes(1, search) }, 500)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleOpenDialog = (tax: any = null) => {
    if (tax) {
      setEditId(tax.id)
      setFormData({
        name: tax.name,
        rate: tax.rate,
        type: tax.type,
        is_default: tax.is_default === 1 || tax.is_default === true
      })
    } else {
      setEditId(null)
      setFormData({ name: "", rate: "", type: "exclusive", is_default: false })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.rate) return toast.error("Name and Rate are required")
    setIsSaving(true)

    try {
      if (editId) {
        await axios.put(`/tax-rates/${editId}`, formData, getAuthHeaders())
        toast.success("Tax Rate updated successfully!")
      } else {
        await axios.post(`/tax-rates`, formData, getAuthHeaders())
        toast.success("Tax Rate created successfully!")
      }
      setIsDialogOpen(false)
      fetchTaxes(currentPage, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Operation failed")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this tax rate?")) return
    try {
      await axios.delete(`/tax-rates/${id}`, getAuthHeaders())
      toast.success("Tax Rate deleted successfully!")
      fetchTaxes(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete tax rate")
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <Receipt className="text-indigo-600" /> Tax / VAT Management
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="font-bold text-indigo-600">{totalCount}</span> tax rates configured.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search taxes..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
          </div>
          <Button onClick={() => handleOpenDialog()} className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0 shadow-md">
            <Plus className="h-5 w-5 mr-1" /> Add Tax Rate
          </Button>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[350px]">
            <Table>
            <TableHeader className="bg-slate-100/50">
                <TableRow>
                <TableHead className="font-bold text-slate-600 py-4 pl-6">TAX NAME</TableHead>
                <TableHead className="font-bold text-slate-600 text-center">RATE (%)</TableHead>
                <TableHead className="font-bold text-slate-600 text-center">TYPE</TableHead>
                <TableHead className="font-bold text-slate-600 text-center">DEFAULT</TableHead>
                <TableHead className="font-bold text-slate-600 text-right pr-6 w-32">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-6 w-6 animate-spin mb-2" /> Loading...</TableCell></TableRow>
                ) : taxes.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500 font-medium">No tax rates found.</TableCell></TableRow>
                ) : (
                taxes.map((tax) => (
                    <TableRow key={tax.id} className="hover:bg-white border-b border-slate-50 transition-colors">
                    <TableCell className="pl-6 font-bold text-slate-800">{tax.name}</TableCell>
                    <TableCell className="text-center font-black text-indigo-600 text-lg">{Number(tax.rate)}%</TableCell>
                    <TableCell className="text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${tax.type === 'inclusive' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                            {tax.type}
                        </span>
                    </TableCell>
                    <TableCell className="text-center">
                        {tax.is_default ? <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-500" /> : <span className="text-slate-300">-</span>}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(tax)} className="h-8 w-8 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(tax.id)} className="h-8 w-8 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg"><Trash2 className="h-4 w-4" /></Button>
                        </div>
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
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchTaxes(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchTaxes(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-3xl bg-white border-0 shadow-2xl">
          <DialogHeader className="pb-4 border-b border-slate-100">
            <DialogTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Receipt className="text-indigo-600 h-6 w-6" /> {editId ? "Edit Tax Rate" : "Add Tax Rate"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 pt-4">
            
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Tax Name *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Standard VAT 15%" required className="h-11 rounded-xl bg-slate-50 border-slate-200 font-medium" autoFocus />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label className="font-bold text-slate-700">Rate (%) *</Label>
                    <div className="relative">
                        <Input type="number" min="0" step="0.01" value={formData.rate} onChange={(e) => setFormData({...formData, rate: e.target.value})} placeholder="15.00" required className="h-11 pr-8 rounded-xl bg-slate-50 border-slate-200 font-bold text-indigo-600 text-lg" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-black text-slate-400">%</span>
                    </div>
                </div>
                <div className="grid gap-2">
                    <Label className="font-bold text-slate-700">Tax Type *</Label>
                    <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none">
                        <option value="exclusive">Exclusive (Added on top)</option>
                        <option value="inclusive">Inclusive (Inside price)</option>
                    </select>
                </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 mt-2">
              <input type="checkbox" id="is_default" checked={formData.is_default} onChange={(e) => setFormData({...formData, is_default: e.target.checked})} className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500" />
              <Label htmlFor="is_default" className="font-bold text-slate-700 cursor-pointer">Set as Default Tax Rate</Label>
            </div>

            <DialogFooter className="pt-4 border-t border-slate-100">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-xl h-11 px-6 border-slate-200 text-slate-600 font-bold hover:bg-slate-100">Cancel</Button>
              <Button type="submit" disabled={isSaving} className="rounded-xl h-11 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : "Save Tax Rate"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}