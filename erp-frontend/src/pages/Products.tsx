import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight, UploadCloud, Image as ImageIcon, PackageSearch, Layers, Calendar, Settings2 } from "lucide-react"

export default function Products() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [categories, setCategories] = useState<any[]>([])
  const [brands, setBrands] = useState<any[]>([])
  const [units, setUnits] = useState<any[]>([])
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const tenantId = localStorage.getItem('tenant_id');
  const baseUrl = tenantId ? `http://${tenantId}.erp-backend.test` : 'http://erp-backend.test';
  
  // STATE UPDATED WITH ALL MISSING SCHEMA FIELDS
  const [formData, setFormData] = useState({
    name: "", sku: "", barcode: "", category_id: "", brand_id: "", unit_id: "",
    cost_price: "", selling_price: "", wholesale_price: "", stock_qty: "", alert_qty: "10", 
    description: "", note: "", expiry_date: "",
    has_variants: false, allow_negative_stock: false, track_serial: false, is_service: false
  })

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getAuthHeaders = (isMultipart = false) => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json", ...(isMultipart ? { "Content-Type": "multipart/form-data" } : {}) }
  })

  const fetchDependencies = async () => {
    try {
      const [catRes, brandRes, unitRes] = await Promise.all([
        axios.get(`/categories?all=true`, getAuthHeaders()),
        axios.get(`/brands?all=true`, getAuthHeaders()),
        axios.get(`/units?all=true`, getAuthHeaders())
      ])
      setCategories(catRes.data.data || catRes.data.categories?.data || [])
      setBrands(brandRes.data.data || brandRes.data.brands?.data || [])
      setUnits(unitRes.data.data || [])
    } catch (error) {
      console.error("Failed to load dependencies")
    }
  }

  const fetchProducts = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/products?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setProducts(res.data.products.data)
        setCurrentPage(res.data.products.current_page)
        setLastPage(res.data.products.last_page)
        setTotalCount(res.data.products.total)
      }
    } catch (error) {
      toast.error("Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDependencies()
    fetchProducts(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchProducts(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;
    if (type === 'checkbox') {
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const payload = new FormData()
    
    const dataToSubmit = { ...formData };
    if (dataToSubmit.has_variants) {
        dataToSubmit.cost_price = "0";
        dataToSubmit.selling_price = "0";
        dataToSubmit.stock_qty = "0";
    }

    Object.entries(dataToSubmit).forEach(([key, value]) => {
      if (typeof value === 'boolean') {
          payload.append(key, value ? "1" : "0");
      } else if (value) {
          payload.append(key, value as string);
      }
    })
    
    if (imageFile) payload.append("featured_image", imageFile)
    if (editId) payload.append("_method", "PUT")

    try {
      if (editId) {
        await axios.post(`products/${editId}`, payload, getAuthHeaders(true))
        toast.success("Product updated successfully!")
      } else {
        await axios.post("/products", payload, getAuthHeaders(true))
        toast.success("Product created successfully!")
      }
      setIsDialogOpen(false)
      fetchProducts(currentPage, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save product")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setEditId(null)
    setFormData({ 
      name: "", sku: "", barcode: "", category_id: "", brand_id: "", unit_id: "", cost_price: "", selling_price: "", wholesale_price: "", 
      stock_qty: "", alert_qty: "10", description: "", note: "", expiry_date: "", 
      has_variants: false, allow_negative_stock: false, track_serial: false, is_service: false 
    })
    setImageFile(null)
    setPreviewUrl(null)
    if(fileInputRef.current) fileInputRef.current.value = ""
    setIsDialogOpen(true)
  }

  const openEditDialog = (product: any) => {
    setEditId(product.id)
    setFormData({
      name: product.name, sku: product.sku || "", barcode: product.barcode || "",
      category_id: product.category_id || "", brand_id: product.brand_id || "", unit_id: product.unit_id || "",
      cost_price: product.cost_price, selling_price: product.selling_price, wholesale_price: product.wholesale_price || "",
      stock_qty: product.stock_qty, alert_qty: product.alert_qty, description: product.description || "", note: product.note || "", 
      expiry_date: product.expiry_date || "",
      has_variants: product.has_variants === 1 || product.has_variants === true,
      allow_negative_stock: product.allow_negative_stock === 1 || product.allow_negative_stock === true,
      track_serial: product.track_serial === 1 || product.track_serial === true,
      is_service: product.is_service === 1 || product.is_service === true,
    })
    setImageFile(null)
            setPreviewUrl(product.featured_image ? `${baseUrl}/${product.featured_image}` : null)

            if(fileInputRef.current) {
                fileInputRef.current.value = ""
            }
            setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return
    try {
      await axios.delete(`/products/${id}`, getAuthHeaders())
      toast.success("Product deleted successfully!")
      fetchProducts(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete product")
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Product Master List
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="text-[#054451] font-bold">{totalCount}</span> products in inventory.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search by name, SKU or barcode..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm transition-all focus-visible:ring-[#054451]" />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-gradient-to-r from-[#054451] to-[#04333d] hover:shadow-lg text-white border-0 transition-all">
                <Plus className="mr-2 h-5 w-5" /> Add Product
              </Button>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-[850px] max-h-[90vh] overflow-y-auto custom-scrollbar bg-white/95 backdrop-blur-2xl border-white/50 rounded-3xl shadow-2xl p-8">
              <DialogHeader className="mb-4">
                <DialogTitle className="text-2xl font-bold text-slate-800">{editId ? "Edit Product" : "Add New Product"}</DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* Left Column: Image & Basic Identifiers */}
                <div className="md:col-span-1 flex flex-col gap-6">
                  <div className="flex flex-col items-center gap-3">
                    <Label className="text-slate-700 font-bold self-start">Product Image</Label>
                    <div className="w-full aspect-square rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                      {previewUrl ? (
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-contain p-2" />
                      ) : (
                        <div className="text-slate-400 flex flex-col items-center">
                          <ImageIcon size={32} className="mb-2" />
                          <span className="text-xs font-bold">CLICK TO UPLOAD</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <UploadCloud className="text-white" size={28} />
                      </div>
                    </div>
                    <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">SKU (Optional)</Label>
                    <Input name="sku" value={formData.sku} onChange={handleInputChange} disabled={formData.has_variants} placeholder={formData.has_variants ? "Managed in Variants" : "Auto-generated if blank"} className="h-11 rounded-xl bg-white/60 disabled:opacity-50" />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">Barcode</Label>
                    <Input name="barcode" value={formData.barcode} onChange={handleInputChange} disabled={formData.has_variants} placeholder={formData.has_variants ? "Managed in Variants" : "Scan or type..."} className="h-11 rounded-xl bg-white/60 disabled:opacity-50" />
                  </div>
                </div>

                {/* Right Column: Pricing, categorization & settings */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2 grid gap-2">
                    <Label className="text-slate-700 font-bold">Product Name *</Label>
                    <Input name="name" value={formData.name} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="Enter product name" />
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">Category *</Label>
                    <select name="category_id" value={formData.category_id} onChange={handleInputChange} required className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200 text-sm">
                      <option value="">-- Select Category --</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>

                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold">Brand</Label>
                    <select name="brand_id" value={formData.brand_id} onChange={handleInputChange} className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200 text-sm">
                      <option value="">-- Select Brand --</option>
                      {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>

                  <div className="sm:col-span-2 grid gap-2">
                    <Label className="text-slate-700 font-bold">Unit *</Label>
                    <select name="unit_id" value={formData.unit_id} onChange={handleInputChange} required className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200 text-sm">
                      <option value="">-- Select Unit --</option>
                      {units.map(u => <option key={u.id} value={u.id}>{u.name} ({u.short_name})</option>)}
                    </select>
                  </div>

                  {/* THE LOGICAL TOGGLE FOR VARIANTS */}
                  <div className="sm:col-span-2 flex items-center gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl my-2">
                    <input type="checkbox" id="has_variants" name="has_variants" checked={formData.has_variants} onChange={handleInputChange} className="w-5 h-5 rounded border-slate-300 text-[#054451]" />
                    <div className="flex flex-col">
                      <Label htmlFor="has_variants" className="text-slate-800 font-bold cursor-pointer">This product has variants</Label>
                      <span className="text-xs text-slate-500">Check this if the product comes in different sizes, colors, etc.</span>
                    </div>
                  </div>

                  {formData.has_variants ? (
                    <div className="sm:col-span-2 flex flex-col items-center justify-center p-6 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center">
                      <Layers className="text-slate-400 mb-2" size={32} />
                      <p className="text-sm font-bold text-slate-600">Pricing and Stock are managed via Variants</p>
                    </div>
                  ) : (
                    <>
                      <div className="grid gap-2">
                        <Label className="text-slate-700 font-bold">Cost Price *</Label>
                        <Input name="cost_price" type="number" step="0.01" value={formData.cost_price} onChange={handleInputChange} required={!formData.has_variants} className="h-11 rounded-xl bg-white/60" />
                      </div>

                      <div className="grid gap-2">
                        <Label className="text-slate-700 font-bold">Selling Price *</Label>
                        <Input name="selling_price" type="number" step="0.01" value={formData.selling_price} onChange={handleInputChange} required={!formData.has_variants} className="h-11 rounded-xl bg-white/60" />
                      </div>
                      
                      <div className="grid gap-2">
                        <Label className="text-slate-700 font-bold">Wholesale Price (Opt)</Label>
                        <Input name="wholesale_price" type="number" step="0.01" value={formData.wholesale_price} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" />
                      </div>

                      <div className="grid gap-2">
                        <Label className="text-slate-700 font-bold">Opening Stock *</Label>
                        <Input name="stock_qty" type="number" step="0.01" value={formData.stock_qty} onChange={handleInputChange} required={!formData.has_variants} className="h-11 rounded-xl bg-white/60" />
                      </div>

                      <div className="grid gap-2">
                        <Label className="text-slate-700 font-bold">Alert Quantity</Label>
                        <Input name="alert_qty" type="number" step="0.01" value={formData.alert_qty} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="10" />
                      </div>
                    </>
                  )}

                  {/* ADDED: Expiry Date */}
                  <div className="grid gap-2">
                    <Label className="text-slate-700 font-bold flex items-center gap-1"><Calendar size={14}/> Expiry Date (Opt)</Label>
                    <Input name="expiry_date" type="date" value={formData.expiry_date} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" />
                  </div>

                  {/* ADDED: Advanced Flags / Settings */}
                  <div className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-4 mt-2 space-y-3">
                     <h4 className="font-bold text-slate-700 flex items-center gap-2 mb-2"><Settings2 size={16}/> Advanced Settings</h4>
                     
                     <div className="flex items-center gap-3">
                        <input type="checkbox" id="allow_negative_stock" name="allow_negative_stock" checked={formData.allow_negative_stock} onChange={handleInputChange} className="w-4 h-4 rounded border-slate-300" />
                        <Label htmlFor="allow_negative_stock" className="text-sm font-semibold cursor-pointer">Allow selling when out of stock (Negative Stock)</Label>
                     </div>

                     <div className="flex items-center gap-3">
                        <input type="checkbox" id="track_serial" name="track_serial" checked={formData.track_serial} onChange={handleInputChange} className="w-4 h-4 rounded border-slate-300" />
                        <Label htmlFor="track_serial" className="text-sm font-semibold cursor-pointer">Track Serial / IMEI Numbers</Label>
                     </div>

                     <div className="flex items-center gap-3">
                        <input type="checkbox" id="is_service" name="is_service" checked={formData.is_service} onChange={handleInputChange} className="w-4 h-4 rounded border-slate-300" />
                        <Label htmlFor="is_service" className="text-sm font-semibold cursor-pointer">This is a Service (No physical stock tracking)</Label>
                     </div>
                  </div>

                  {/* ADDED: Description & Note */}
                  <div className="sm:col-span-2 grid gap-2">
                    <Label className="text-slate-700 font-bold">Product Description</Label>
                    <textarea name="description" value={formData.description} onChange={handleInputChange} className="min-h-[80px] p-3 rounded-xl bg-white/60 border border-slate-200 text-sm" placeholder="Write details here..."></textarea>
                  </div>

                  <div className="sm:col-span-2 grid gap-2">
                    <Label className="text-slate-700 font-bold">Internal Note</Label>
                    <Input name="note" value={formData.note} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="e.g. Keep in cool place" />
                  </div>

                  <div className="sm:col-span-2 mt-4">
                    <Button type="submit" disabled={isSaving} className="w-full h-12 text-md rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
                      {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (editId ? "Update Product Details" : "Save Product")}
                    </Button>
                  </div>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table>
            <TableHeader className="bg-white/40 border-b border-white/50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-bold text-slate-600 py-5 pl-6">ITEM</TableHead>
                <TableHead className="font-bold text-slate-600">CATEGORY & BRAND</TableHead>
                <TableHead className="font-bold text-slate-600">PRICE</TableHead>
                <TableHead className="font-bold text-slate-600">STOCK</TableHead>
                <TableHead className="text-right font-bold text-slate-600 pr-8">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-[#054451]" /> Loading products...</TableCell></TableRow>
              ) : products.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500 font-medium">No products found.</TableCell></TableRow>
              ) : (
                products.map((prod) => (
                  <TableRow key={prod.id} className="hover:bg-white/60 transition-colors border-b border-white/30">
                    <TableCell className="pl-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 p-1 flex shrink-0 items-center justify-center shadow-sm">
                            {prod.featured_image ? (
                                <img 
                                  src={`${baseUrl}/${prod.featured_image}`} 
                                  className="max-w-full max-h-full object-contain rounded-lg" 
                                  alt="Product"
                                /> 
                            ) : (
                                <PackageSearch size={20} className="text-slate-300" />
                            )}
                          </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm flex items-center gap-2">
                            {prod.name}
                            {prod.has_variants ? <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider">Variable</span> : null}
                            {/* NEW: Show Service Badge */}
                            {(prod.is_service === 1 || prod.is_service === true) ? <span className="bg-purple-100 text-purple-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider">Service</span> : null}
                          </p>
                          <p className="text-[11px] font-semibold text-slate-400 tracking-wider">SKU: {prod.sku || 'N/A'}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-bold text-slate-700 text-sm">{prod.category?.name || "N/A"}</p>
                      <p className="text-xs text-slate-500">{prod.brand?.name || "No Brand"}</p>
                    </TableCell>
                    <TableCell>
                      {prod.has_variants ? (
                         <p className="text-xs text-slate-400 font-medium italic">Check Variants</p>
                      ) : (
                        <>
                          <p className="font-bold text-[#054451]">৳ {Number(prod.selling_price).toFixed(2)}</p>
                          {/* NEW: Show Cost and Wholesale Price */}
                          <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                            Cost: ৳{Number(prod.cost_price).toFixed(2)}
                            {prod.wholesale_price > 0 && <span className="ml-2 text-indigo-600 font-bold">WS: ৳{Number(prod.wholesale_price).toFixed(2)}</span>}
                          </p>
                        </>
                      )}
                    </TableCell>
                    <TableCell>
                      {prod.has_variants ? (
                         <p className="text-xs text-slate-400 font-medium italic">Check Variants</p>
                      ) : (
                        <div className="flex flex-col items-start gap-1">
                          <span className={`px-3 py-1 rounded-lg text-xs font-bold ${Number(prod.stock_qty) <= Number(prod.alert_qty) ? 'bg-rose-100 text-rose-600' : 'bg-[#eafaf1] text-[#52b788]'}`}>
                            {Number(prod.stock_qty)} {prod.unit?.short_name}
                          </span>
                          {/* NEW: Show Expiry Date if exists */}
                          {prod.expiry_date && <span className="text-[10px] text-orange-600 font-semibold flex items-center gap-1"><Calendar size={10}/> Exp: {new Date(prod.expiry_date).toLocaleDateString()}</span>}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(prod)} className="h-9 w-9 rounded-lg bg-white/50 text-[#054451] hover:bg-white shadow-sm border border-slate-100"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(prod.id)} className="h-9 w-9 rounded-lg bg-white/50 text-red-500 hover:bg-red-50 shadow-sm border border-slate-100"><Trash2 className="h-4 w-4" /></Button>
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
          <div className="flex items-center justify-between px-8 py-5 bg-white/30 border-t border-white/50">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 10 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 10, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchProducts(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white/50 border-white/50 hover:bg-white text-slate-700 font-semibold shadow-sm">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchProducts(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white/50 border-white/50 hover:bg-white text-slate-700 font-semibold shadow-sm">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}