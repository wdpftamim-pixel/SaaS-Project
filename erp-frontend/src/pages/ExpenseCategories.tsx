import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Tags, Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight } from "lucide-react"

export default function ExpenseCategories() {
  const [categories, setCategories] = useState<any[]>([])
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
  const [formData, setFormData] = useState({ name: "", description: "" })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchCategories = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/expense-categories?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        const data = res.data.data;
        setCategories(data.data || [])
        setCurrentPage(data.current_page || 1)
        setLastPage(data.last_page || 1)
        setTotalCount(data.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load categories")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchCategories(1, search) }, 500)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleOpenDialog = (cat: any = null) => {
    if (cat) {
      setEditId(cat.id)
      setFormData({ name: cat.name, description: cat.description || "" })
    } else {
      setEditId(null)
      setFormData({ name: "", description: "" })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name) return toast.error("Category name is required")
    setIsSaving(true)

    try {
      if (editId) {
        await axios.put(`/expense-categories/${editId}`, formData, getAuthHeaders())
        toast.success("Category updated successfully!")
      } else {
        await axios.post(`/expense-categories`, formData, getAuthHeaders())
        toast.success("Category created successfully!")
      }
      setIsDialogOpen(false)
      fetchCategories(currentPage, search) // Refresh current page
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Operation failed")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return
    try {
      await axios.delete(`/expense-categories/${id}`, getAuthHeaders())
      toast.success("Category deleted successfully!")
      fetchCategories(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete category")
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <Tags className="text-emerald-600" /> Expense Categories
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="font-bold text-emerald-600">{totalCount}</span> categories found.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
          </div>
          <Button onClick={() => handleOpenDialog()} className="h-11 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shrink-0 shadow-md">
            <Plus className="h-5 w-5 mr-1" /> Add New
          </Button>
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[350px]">
            <Table>
            <TableHeader className="bg-slate-100/50">
                <TableRow>
                <TableHead className="font-bold text-slate-600 py-4 pl-6">CATEGORY NAME</TableHead>
                <TableHead className="font-bold text-slate-600">DESCRIPTION</TableHead>
                <TableHead className="font-bold text-slate-600 text-right pr-6 w-32">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? (
                <TableRow><TableCell colSpan={3} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-6 w-6 animate-spin mb-2" /> Loading...</TableCell></TableRow>
                ) : categories.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center h-64 text-slate-500 font-medium">No categories found.</TableCell></TableRow>
                ) : (
                categories.map((cat) => (
                    <TableRow key={cat.id} className="hover:bg-white border-b border-slate-50 transition-colors">
                    <TableCell className="pl-6 font-bold text-slate-800">{cat.name}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{cat.description || "--"}</TableCell>
                    <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(cat)} className="h-8 w-8 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id)} className="h-8 w-8 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg"><Trash2 className="h-4 w-4" /></Button>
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
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchCategories(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchCategories(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl bg-white border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Tags className="text-emerald-600 h-5 w-5" /> {editId ? "Edit Category" : "Add Expense Category"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 py-4">
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Category Name *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Office Rent" required className="h-11 rounded-xl bg-slate-50 border-slate-200" autoFocus />
            </div>
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Description (Optional)</Label>
              <Input value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Details about this category..." className="h-11 rounded-xl bg-slate-50 border-slate-200" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-xl h-11 px-6 border-slate-200 text-slate-600">Cancel</Button>
              <Button type="submit" disabled={isSaving} className="rounded-xl h-11 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md">
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}