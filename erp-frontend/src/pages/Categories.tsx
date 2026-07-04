import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight, UploadCloud, Image as ImageIcon } from "lucide-react"

export default function Categories() {
  const [categories, setCategories] = useState<any[]>([])
  const [allCategories, setAllCategories] = useState<any[]>([]) // For Parent Dropdown
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const tenantId = localStorage.getItem('tenant_id');
  const baseUrl = tenantId ? `http://${tenantId}.erp-backend.test` : 'http://erp-backend.test';
  
  // Form States
  const [formData, setFormData] = useState({
    name: "", description: "", parent_id: "", sort_order: "0"
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getAuthHeaders = (isMultipart = false) => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      Accept: "application/json",
      ...(isMultipart ? { "Content-Type": "multipart/form-data" } : {})
    }
  })

  const fetchCategories = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/categories?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setCategories(res.data.categories.data)
        setCurrentPage(res.data.categories.current_page)
        setLastPage(res.data.categories.last_page)
        setTotalCount(res.data.categories.total)
      }
      // Fetch all for dropdown
      const allRes = await axios.get(`/categories?all=true`, getAuthHeaders())
      if (allRes.data.success) setAllCategories(allRes.data.data)
    } catch (error) {
      toast.error("Failed to load categories")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCategories(1, "") }, [])
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchCategories(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleInputChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const payload = new FormData()
    Object.entries(formData).forEach(([key, value]) => {
      if (value) payload.append(key, value as string)
    })
    if (imageFile) payload.append("image", imageFile)
    if (editId) payload.append("_method", "PUT")

    try {
      if (editId) {
        await axios.post(`/categories/${editId}`, payload, getAuthHeaders(true))
        toast.success("Category updated successfully!")
      } else {
        await axios.post("/categories", payload, getAuthHeaders(true))
        toast.success("Category created successfully!")
      }
      setIsDialogOpen(false)
      fetchCategories(currentPage, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save category")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setEditId(null)
    setFormData({ name: "", description: "", parent_id: "", sort_order: "0" })
    setImageFile(null); setPreviewUrl(null);
    if(fileInputRef.current) fileInputRef.current.value = ""
    setIsDialogOpen(true)
  }

  const openEditDialog = (cat: any) => {
    setEditId(cat.id)
    setFormData({
      name: cat.name, description: cat.description || "", 
      parent_id: cat.parent_id || "", sort_order: cat.sort_order || "0"
    })
   setImageFile(null)
      setPreviewUrl(cat.image ? `${baseUrl}/${cat.image}` : null)
      if(fileInputRef.current) {
          fileInputRef.current.value = ""
      }
      setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure?")) return
    try {
      await axios.delete(`/categories/${id}`, getAuthHeaders())
      toast.success("Category deleted!")
      fetchCategories(currentPage, search)
    } catch (error) { toast.error("Failed to delete") }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">Manage Categories</h2>
          <p className="text-sm text-slate-500 mt-1">Total <span className="font-bold">{totalCount}</span> items.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 rounded-xl" />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
                <Plus className="mr-2 h-5 w-5" /> Add New
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] rounded-3xl p-8">
              <DialogHeader><DialogTitle>{editId ? "Edit Category" : "Create Category"}</DialogTitle></DialogHeader>
              <form onSubmit={handleSaveCategory} className="grid grid-cols-2 gap-5 py-4">
                
                <div className="col-span-2 flex justify-center mb-2">
                  <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    {previewUrl ? <img src={previewUrl} className="w-full h-full object-contain p-2" /> : <div className="text-slate-400 text-center"><ImageIcon size={24} className="mx-auto mb-1"/><span className="text-[10px] font-bold">IMAGE</span></div>}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><UploadCloud className="text-white" size={24} /></div>
                  </div>
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
                </div>

                <div className="grid gap-2">
                  <Label>Category Name *</Label>
                  <Input name="name" value={formData.name} onChange={handleInputChange} required className="h-11 rounded-xl" />
                </div>
                
                <div className="grid gap-2">
                  <Label>Parent Category</Label>
                  <select name="parent_id" value={formData.parent_id} onChange={handleInputChange} className="h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#054451]">
                    <option value="">-- None (Root) --</option>
                    {allCategories.filter(c => c.id !== editId).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="grid gap-2 col-span-2">
                  <Label>Description</Label>
                  <Input name="description" value={formData.description} onChange={handleInputChange} className="h-11 rounded-xl" />
                </div>

                <div className="grid gap-2 col-span-2">
                  <Label>Sort Order</Label>
                  <Input name="sort_order" type="number" value={formData.sort_order} onChange={handleInputChange} className="h-11 rounded-xl" />
                </div>

                <Button type="submit" disabled={isSaving} className="col-span-2 mt-2 h-12 rounded-xl bg-[#054451] hover:bg-[#04333d]">
                  {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Save Category"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[300px]">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="w-[80px] font-bold py-4">IMAGE</TableHead>
                <TableHead className="font-bold">NAME</TableHead>
                <TableHead className="font-bold">PARENT</TableHead>
                <TableHead className="text-right font-bold pr-6">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-32"><Loader2 className="mx-auto animate-spin" /></TableCell></TableRow> ) 
              : categories.length === 0 ? ( <TableRow><TableCell colSpan={4} className="text-center h-32">No categories found.</TableCell></TableRow> ) 
              : (
                categories.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell>
                     <div className="w-10 h-10 rounded bg-slate-100 p-1 flex items-center justify-center">
                        {cat.image ? (
                            <img 
                              src={`${baseUrl}/${cat.image}`} 
                              className="max-w-full max-h-full object-contain" 
                              alt="Category" 
                            /> 
                        ) : (
                            <ImageIcon size={16} className="text-slate-400" />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-bold text-slate-800">{cat.name}</TableCell>
                    <TableCell><span className="text-sm bg-slate-100 px-2 py-1 rounded">{cat.parent?.name || "Root"}</span></TableCell>
                    <TableCell className="text-right pr-4">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(cat)} className="text-blue-500"><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* RESTORED PAGINATION */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 10 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 10, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchCategories(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchCategories(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}