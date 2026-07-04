import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight, UploadCloud, Image as ImageIcon } from "lucide-react"

export default function Brands() {
  const [brands, setBrands] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  
  // Form States (Added description)
  const [brandName, setBrandName] = useState("")
  const [description, setDescription] = useState("")
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const tenantId = localStorage.getItem('tenant_id');
  const baseUrl = tenantId ? `http://${tenantId}.erp-backend.test` : 'http://erp-backend.test';
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getAuthHeaders = (isMultipart = false) => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      Accept: "application/json",
      ...(isMultipart ? { "Content-Type": "multipart/form-data" } : {})
    }
  })

  const fetchBrands = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/brands?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setBrands(res.data.brands.data)
        setCurrentPage(res.data.brands.current_page)
        setLastPage(res.data.brands.last_page)
        setTotalCount(res.data.brands.total)
      }
    } catch (error) {
      toast.error("Failed to load brands")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBrands(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { 
      fetchBrands(1, search) 
    }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setLogoFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const formData = new FormData()
    formData.append("name", brandName)
    
    // Append description to FormData
    if (description) formData.append("description", description)
    
    if (logoFile) formData.append("logo", logoFile)
    if (editId) formData.append("_method", "PUT")

    try {
      if (editId) {
        await axios.post(`/brands/${editId}`, formData, getAuthHeaders(true))
        toast.success("Brand updated successfully!")
      } else {
        await axios.post("/brands", formData, getAuthHeaders(true))
        toast.success("Brand created successfully!")
      }
      setIsDialogOpen(false)
      fetchBrands(currentPage, search) 
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save brand")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setEditId(null)
    setBrandName("")
    setDescription("") // Reset description
    setLogoFile(null)
    setPreviewUrl(null)
    if(fileInputRef.current) fileInputRef.current.value = ""
    setIsDialogOpen(true)
  }

  const openEditDialog = (brand: any) => {
    setEditId(brand.id)
    setBrandName(brand.name)
    setDescription(brand.description || "") // Set description for editing
    setLogoFile(null)
    setPreviewUrl(brand.logo ? `${baseUrl}/${brand.logo}` : null)
    
    if(fileInputRef.current) fileInputRef.current.value = ""
    setIsDialogOpen(true)
}

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this brand?")) return
    try {
      await axios.delete(`/brands/${id}`, getAuthHeaders())
      toast.success("Brand deleted successfully!")
      fetchBrands(currentPage, search) 
    } catch (error) {
      toast.error("Failed to delete")
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Manage Brands
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="text-[oklch(67.3%_0.182_276.935)] font-bold">{totalCount}</span> brands found.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search brands..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm transition-all focus-visible:ring-[oklch(67.3%_0.182_276.935)]" />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-gradient-to-r from-[oklch(67.3%_0.182_276.935)] to-[oklch(62.3%_0.214_259.815)] hover:shadow-lg hover:shadow-[oklch(67.3%_0.182_276.935)]/20 text-white border-0 transition-all">
                <Plus className="mr-2 h-5 w-5" /> Add Brand
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-white/90 backdrop-blur-2xl border-white/50 rounded-3xl shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-slate-800">{editId ? "Edit Brand" : "Create Brand"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSaveBrand} className="grid gap-5 py-4">
                
                <div className="flex flex-col items-center gap-4 mb-2">
                  <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    {previewUrl ? (
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-contain p-2" />
                    ) : (
                      <div className="text-slate-400 flex flex-col items-center">
                        <ImageIcon size={28} className="mb-1" />
                        <span className="text-[10px] font-bold">UPLOAD LOGO</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <UploadCloud className="text-white" size={24} />
                    </div>
                  </div>
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="name" className="text-slate-700 font-semibold">Brand Name *</Label>
                  <Input id="name" value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="e.g. Samsung, Apple" required className="h-12 rounded-xl bg-white/50 focus:bg-white border-slate-200" />
                </div>

                {/* New Description Input Field */}
                <div className="grid gap-2">
                  <Label htmlFor="description" className="text-slate-700 font-semibold">Description</Label>
                  <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description..." className="h-12 rounded-xl bg-white/50 focus:bg-white border-slate-200" />
                </div>
                
                <Button type="submit" disabled={isSaving} className="mt-4 h-12 text-md rounded-xl bg-gradient-to-r from-[oklch(67.3%_0.182_276.935)] to-[oklch(62.3%_0.214_259.815)] text-white hover:shadow-lg">
                  {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (editId ? "Update Brand" : "Save Brand")}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 overflow-hidden">
        <div className="overflow-x-auto min-h-[300px]">
          <Table>
            <TableHeader className="bg-white/40 border-b border-white/50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[80px] font-bold text-slate-600 py-5">SL</TableHead>
                <TableHead className="font-bold text-slate-600">LOGO</TableHead>
                <TableHead className="font-bold text-slate-600">BRAND NAME</TableHead>
                <TableHead className="font-bold text-slate-600">DESCRIPTION</TableHead>
                <TableHead className="text-right font-bold text-slate-600 pr-8">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( 
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-48 text-slate-500">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-[oklch(67.3%_0.182_276.935)]" /> 
                    Loading brands...
                  </TableCell>
                </TableRow>
              ) : brands.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-48 text-slate-500 font-medium">No brands found.</TableCell>
                </TableRow>
              ) : (
                brands.map((brand, index) => (
                  <TableRow key={brand.id} className="hover:bg-white/60 transition-colors border-b border-white/30">
                    <TableCell className="font-bold text-slate-400 py-4">{(currentPage - 1) * 10 + index + 1}</TableCell>
                    <TableCell>
                      {brand.logo ? (
                        <div className="w-12 h-12 rounded-lg bg-white border border-slate-100 p-1 flex items-center justify-center shadow-sm">
                            <img 
                              src={`${baseUrl}/${brand.logo}`} 
                              alt={brand.name} 
                              className="max-w-full max-h-full object-contain" 
                            />
                          </div>
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 text-xs font-bold shadow-sm">N/A</div>
                      )}
                    </TableCell>
                    <TableCell className="font-bold text-slate-800 text-md">{brand.name}</TableCell>
                    
                    {/* Added Description to Table View */}
                    <TableCell className="text-slate-500 text-sm">
                      {brand.description || "-"}
                    </TableCell>

                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(brand)} className="h-9 w-9 rounded-lg bg-white/50 text-[oklch(62.3%_0.214_259.815)] hover:bg-white shadow-sm border border-white/50"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(brand.id)} className="h-9 w-9 rounded-lg bg-white/50 text-red-500 hover:text-red-600 hover:bg-red-50 shadow-sm border border-white/50"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-white/30 border-t border-white/50">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 10 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 10, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchBrands(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white/50 border-white/50 hover:bg-white text-slate-700 font-semibold shadow-sm">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchBrands(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white/50 border-white/50 hover:bg-white text-slate-700 font-semibold shadow-sm">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}