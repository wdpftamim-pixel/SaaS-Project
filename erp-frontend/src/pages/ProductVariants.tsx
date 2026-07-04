import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight, UploadCloud, Image as ImageIcon, Layers } from "lucide-react"

export default function ProductVariants() {
  const [variants, setVariants] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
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
    product_id: "", name: "", sku: "", barcode: "", 
    cost_price: "", selling_price: "",wholesale_price: "",stock_qty: "", alert_qty: "0", sort_order: "0"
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

  // Fetch Parent Products for Dropdown
  const fetchProducts = async () => {
    try {
      const res = await axios.get(`/products`, getAuthHeaders())
      if (res.data.success) {
        // Just grabbing the first page of products for the dropdown in this example.
        // For production with thousands of products, consider a searchable select component.
        setProducts(res.data.products.data || [])
      }
    } catch (error) {
      console.error("Failed to load products dropdown")
    }
  }

  const fetchVariants = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/variants?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setVariants(res.data.variants.data)
        setCurrentPage(res.data.variants.current_page)
        setLastPage(res.data.variants.last_page)
        setTotalCount(res.data.variants.total)
      }
    } catch (error) {
      toast.error("Failed to load variants")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
    fetchVariants(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchVariants(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleSaveVariant = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const payload = new FormData()
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
          payload.append(key, value as string)
      }
    })
    
    if (imageFile) payload.append("image", imageFile)
    if (editId) payload.append("_method", "PUT")

    try {
      if (editId) {
        await axios.post(`/variants/${editId}`, payload, getAuthHeaders(true))
        toast.success("Variant updated successfully!")
      } else {
        await axios.post(`/variants`, payload, getAuthHeaders(true))
        toast.success("Variant created successfully!")
      }
      setIsDialogOpen(false)
      fetchVariants(currentPage, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save variant")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setEditId(null)
    setFormData({ product_id: "", name: "", sku: "", barcode: "", cost_price: "", selling_price: "",wholesale_price: "",stock_qty: "", alert_qty: "0", sort_order: "0" })
    setImageFile(null)
    setPreviewUrl(null)
    if(fileInputRef.current) fileInputRef.current.value = ""
    setIsDialogOpen(true)
  }

  const openEditDialog = (variant: any) => {
    setEditId(variant.id)
    setFormData({
      product_id: variant.product_id, name: variant.name, sku: variant.sku || "", barcode: variant.barcode || "",
      cost_price: variant.cost_price, selling_price: variant.selling_price,wholesale_price: variant.wholesale_price || "",stock_qty: variant.stock_qty, 
      alert_qty: variant.alert_qty, sort_order: variant.sort_order || "0"
    })
    setImageFile(null);
          setPreviewUrl(variant.image ? `${baseUrl}/${variant.image}` : null);

          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
          setIsDialogOpen(true);
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this variant?")) return
    try {
      await axios.delete(`/variants/${id}`, getAuthHeaders())
      toast.success("Variant deleted successfully!")
      fetchVariants(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete variant")
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Product Variants
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Manage sizes, colors, and other variations.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search variants..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-gradient-to-r from-[#054451] to-[#04333d] hover:shadow-lg text-white border-0 transition-all">
                <Plus className="mr-2 h-5 w-5" /> Add Variant
              </Button>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto custom-scrollbar bg-white/95 backdrop-blur-2xl border-white/50 rounded-3xl shadow-2xl p-8">
              <DialogHeader className="mb-4">
                <DialogTitle className="text-2xl font-bold text-slate-800">{editId ? "Edit Variant" : "Create Variant"}</DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSaveVariant} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column: Image Upload */}
                <div className="md:col-span-1 flex flex-col items-center gap-3">
                  <Label className="text-slate-700 font-bold self-start">Variant Image</Label>
                  <div className="w-full aspect-square rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    {previewUrl ? (
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-contain p-2" />
                    ) : (
                      <div className="text-slate-400 flex flex-col items-center">
                        <ImageIcon size={32} className="mb-2" />
                        <span className="text-xs font-bold text-center">UPLOAD SWATCH <br/> OR IMAGE</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <UploadCloud className="text-white" size={28} />
                    </div>
                  </div>
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
                </div>

                {/* Right Column: Form Inputs */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 grid gap-2">
                    <Label className="text-slate-700 font-bold">Parent Product *</Label>
                    <select name="product_id" value={formData.product_id} onChange={handleInputChange} required className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#054451]">
                      <option value="">-- Select Parent Product --</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku})</option>)}
                    </select>
                  </div>

                  <div className="sm:col-span-2 grid gap-2">
                    <Label className="text-slate-700 font-bold">Variant Label/Name *</Label>
                    <Input name="name" value={formData.name} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="e.g. Red-XL, 500ml" />
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">SKU</Label>
                    <Input name="sku" value={formData.sku} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="Auto-generated if blank" />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">Barcode</Label>
                    <Input name="barcode" value={formData.barcode} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="Scan or type..." />
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">Cost Price *</Label>
                    <Input name="cost_price" type="number" step="0.01" value={formData.cost_price} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="0.00" />
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">Selling Price *</Label>
                    <Input name="selling_price" type="number" step="0.01" value={formData.selling_price} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="0.00" />
                  </div>
                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">Wholesale Price</Label>
                    <Input name="wholesale_price" type="number" step="0.01" value={formData.wholesale_price} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="0.00" />
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">Variant Stock *</Label>
                    <Input name="stock_qty" type="number" step="0.01" value={formData.stock_qty} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="0" />
                  </div>

                  <div className="sm:col-span-2 mt-4">
                    <Button type="submit" disabled={isSaving} className="w-full h-12 text-md rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
                      {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (editId ? "Update Variant" : "Save Variant")}
                    </Button>
                  </div>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table>
            <TableHeader className="bg-white/40 border-b border-slate-200">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-bold text-slate-600 py-5 pl-6">VARIANT ITEM</TableHead>
                <TableHead className="font-bold text-slate-600">PARENT PRODUCT</TableHead>
                <TableHead className="font-bold text-slate-600">PRICING</TableHead>
                <TableHead className="font-bold text-slate-600">STOCK</TableHead>
                <TableHead className="text-right font-bold text-slate-600 pr-8">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( 
                <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-[#054451]" /> Loading variants...</TableCell></TableRow>
              ) : variants.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500 font-medium">No variants found.</TableCell></TableRow>
              ) : (
                variants.map((v) => (
                  <TableRow key={v.id} className="hover:bg-white/60 transition-colors border-b border-slate-100">
                    <TableCell className="pl-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 p-1 flex shrink-0 items-center justify-center shadow-sm">
                            {v.image ? (
                              <img 
                                src={`${baseUrl}/${v.image}`} 
                                className="max-w-full max-h-full object-contain rounded-lg" 
                                alt="Variant"
                              /> 
                            ) : (
                              <Layers size={20} className="text-slate-300" />
                            )}
                          </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{v.name}</p>
                          <p className="text-[11px] font-semibold text-slate-400 tracking-wider">SKU: {v.sku}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold text-slate-700 text-sm">{v.product?.name}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-bold text-[#054451]">৳ {Number(v.selling_price).toFixed(2)}</p>
                      <p className="text-xs text-slate-400">Cost: ৳ {Number(v.cost_price).toFixed(2)}
                        {Number(v.wholesale_price) > 0 && <span className="ml-2 text-indigo-600 font-bold">WS: ৳{Number(v.wholesale_price).toFixed(2)}</span>}
                      </p>
                    </TableCell>
                    <TableCell>
                      <span className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        v.stock_qty <= v.alert_qty ? 'bg-rose-100 text-rose-600' : 'bg-[#eafaf1] text-[#52b788]'
                      }`}>
                        {Number(v.stock_qty)} in stock
                      </span>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(v)} className="h-9 w-9 rounded-lg bg-white/50 text-blue-600 hover:bg-white shadow-sm border border-slate-100"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(v.id)} className="h-9 w-9 rounded-lg bg-white/50 text-red-500 hover:bg-red-50 shadow-sm border border-slate-100"><Trash2 className="h-4 w-4" /></Button>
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
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 10 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 10, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchVariants(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchVariants(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}