import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight, Store, Star } from "lucide-react"

export default function Branches() {
  const [branches, setBranches] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    name: "", code: "", address: "", phone: "", email: "", is_main: false, is_active: true
  })

  const getAuthHeaders = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      Accept: "application/json"
    }
  })

  const fetchBranches = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/branches?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setBranches(res.data.branches.data)
        setCurrentPage(res.data.branches.current_page)
        setLastPage(res.data.branches.last_page)
        setTotalCount(res.data.branches.total)
      }
    } catch (error) {
      toast.error("Failed to load branches")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBranches(1, "") }, [])
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchBranches(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;
    if (type === 'checkbox') {
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  }

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const payload = {
      ...formData,
      is_main: formData.is_main ? 1 : 0,
      is_active: formData.is_active ? 1 : 0
    }

    try {
      if (editId) {
        await axios.put(`/branches/${editId}`, payload, getAuthHeaders())
        toast.success("Branch updated successfully!")
      } else {
        await axios.post("/branches", payload, getAuthHeaders())
        toast.success("Branch created successfully!")
      }
      setIsDialogOpen(false)
      fetchBranches(currentPage, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save branch")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setEditId(null)
    setFormData({ name: "", code: "", address: "", phone: "", email: "", is_main: false, is_active: true })
    setIsDialogOpen(true)
  }

  const openEditDialog = (branch: any) => {
    setEditId(branch.id)
    setFormData({
      name: branch.name, code: branch.code, address: branch.address || "", 
      phone: branch.phone || "", email: branch.email || "", 
      is_main: branch.is_main === 1, is_active: branch.is_active === 1
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this branch?")) return
    try {
      await axios.delete(`/branches/${id}`, getAuthHeaders())
      toast.success("Branch deleted successfully!")
      fetchBranches(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete branch")
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Branches & Locations</h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Manage your store branches and warehouses.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search branches..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
                <Plus className="mr-2 h-5 w-5" /> Add Branch
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] bg-white/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl">
              <DialogHeader><DialogTitle className="text-xl font-bold">{editId ? "Edit Branch" : "Create Branch"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSaveBranch} className="grid grid-cols-2 gap-4 py-4">
                
                <div className="col-span-2 grid gap-2">
                  <Label>Branch Name *</Label>
                  <Input name="name" value={formData.name} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="e.g. Main Outlet" />
                </div>
                
                <div className="col-span-2 sm:col-span-1 grid gap-2">
                  <Label>Short Code *</Label>
                  <Input name="code" value={formData.code} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="e.g. HQ, BR-01" />
                </div>

                <div className="col-span-2 sm:col-span-1 grid gap-2">
                  <Label>Phone Number</Label>
                  <Input name="phone" value={formData.phone} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="e.g. 017XXXXX" />
                </div>

                <div className="col-span-2 grid gap-2">
                  <Label>Email Address</Label>
                  <Input name="email" type="email" value={formData.email} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="branch@example.com" />
                </div>

                <div className="col-span-2 grid gap-2">
                  <Label>Full Address</Label>
                  <Input name="address" value={formData.address} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="123 Street, City" />
                </div>

                <div className="col-span-2 flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-xl mt-2">
                  <input type="checkbox" id="is_main" name="is_main" checked={formData.is_main} onChange={handleInputChange} className="w-5 h-5 rounded border-slate-300 text-[#054451]" />
                  <Label htmlFor="is_main" className="text-slate-800 font-bold cursor-pointer">Set as Main/HQ Branch</Label>
                </div>

                <Button type="submit" disabled={isSaving} className="col-span-2 mt-4 h-12 rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
                  {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Save Branch"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 border-b border-slate-200">
            <TableRow>
              <TableHead className="font-bold pl-6 py-4">BRANCH</TableHead>
              <TableHead className="font-bold">CONTACT</TableHead>
              <TableHead className="font-bold text-center">STATUS</TableHead>
              <TableHead className="text-right font-bold pr-6">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-[#054451]" /></TableCell></TableRow> ) 
            : branches.length === 0 ? ( <TableRow><TableCell colSpan={4} className="text-center h-48 font-medium">No branches found.</TableCell></TableRow> ) 
            : (
              branches.map((branch) => (
                <TableRow key={branch.id} className="border-b border-slate-50">
                  <TableCell className="pl-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400"><Store size={18} /></div>
                      <div>
                        <p className="font-bold text-slate-800 flex items-center gap-2">
                          {branch.name}
                          {branch.is_main === 1 && <Star size={14} className="text-amber-500 fill-amber-500" />}
                        </p>
                        <p className="text-xs text-slate-500 font-semibold tracking-wider">CODE: {branch.code}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-semibold text-slate-700">{branch.phone || "N/A"}</p>
                    <p className="text-xs text-slate-500">{branch.email || "N/A"}</p>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${branch.is_active ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}`}>
                      {branch.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(branch)} className="text-blue-600"><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(branch.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm text-slate-500 font-medium">Showing {(currentPage - 1) * 10 + 1} to {Math.min(currentPage * 10, totalCount)} of {totalCount}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchBranches(currentPage - 1)}><ChevronLeft className="h-4 w-4" /> Prev</Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchBranches(currentPage + 1)}>Next <ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}