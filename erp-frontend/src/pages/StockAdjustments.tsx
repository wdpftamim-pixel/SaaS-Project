import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Search, Loader2, ChevronLeft, ChevronRight, ArrowUpCircle, ArrowDownCircle, PackageSearch, ChevronDown, Check } from "lucide-react"

export default function StockAdjustments() {
  const [adjustments, setAdjustments] = useState<any[]>([])
  const [branches, setBranches] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    branch_id: "", product_id: "", variant_id: "", type: "addition", quantity: "", reason: ""
  })

  // --- SMART SEARCH & SELECT STATE ---
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false)
  const [productSearchTerm, setProductSearchTerm] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProductDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Filter variants based on selected product
  const selectedProduct = products.find(p => p.id === Number(formData.product_id))

  // Filter products based on search term
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productSearchTerm.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(productSearchTerm.toLowerCase()))
  )

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchDependencies = async () => {
    try {
      const [branchRes, prodRes] = await Promise.all([
        axios.get(`/branches?all=true`, getAuthHeaders()),
        axios.get(`/products?all=true`, getAuthHeaders()) 
      ])
      setBranches(branchRes.data.data || [])
      setProducts(prodRes.data.products?.data || prodRes.data.data || [])
    } catch (error) {
      console.error("Failed to load dependencies")
    }
  }

  const fetchAdjustments = async (page = 1) => {
    try {
      const res = await axios.get(`/stock-adjustments?page=${page}`, getAuthHeaders())
      if (res.data.success) {
        setAdjustments(res.data.adjustments.data)
        setCurrentPage(res.data.adjustments.current_page)
        setLastPage(res.data.adjustments.last_page)
        setTotalCount(res.data.adjustments.total)
      }
    } catch (error) {
      toast.error("Failed to load adjustments")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDependencies()
    fetchAdjustments(1)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.product_id) {
        toast.error("Please select a product.");
        return;
    }

    // Safety check: ensure variant is selected if product has variants
    if ((selectedProduct?.has_variants === 1 || selectedProduct?.has_variants === true) && !formData.variant_id) {
        toast.error("Please select a variant for this product.");
        return;
    }

    setIsSaving(true)
    try {
      await axios.post("/stock-adjustments", formData, getAuthHeaders())
      toast.success("Stock adjusted successfully!")
      setIsDialogOpen(false)
      fetchAdjustments(currentPage)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to adjust stock")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setFormData({ branch_id: "", product_id: "", variant_id: "", type: "addition", quantity: "", reason: "" })
    setProductSearchTerm("")
    setIsDialogOpen(true)
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Stock Adjustments
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Manually increase or decrease product stock levels.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
              <Plus className="mr-2 h-5 w-5" /> New Adjustment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] bg-white/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl overflow-visible">
            <DialogHeader><DialogTitle className="text-xl font-bold">Adjust Stock Level</DialogTitle></DialogHeader>
            <form onSubmit={handleSave} className="grid grid-cols-2 gap-5 py-4">
              
              <div className="col-span-2 grid gap-2">
                <Label>Branch / Location *</Label>
                <select name="branch_id" value={formData.branch_id} onChange={handleInputChange} required className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200">
                  <option value="">-- Select Branch --</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              {/* --- SMART SEARCH & SELECT FOR PRODUCT --- */}
              <div className="col-span-2 grid gap-2 relative" ref={dropdownRef}>
                <Label>Product *</Label>
                <div 
                    className="relative flex items-center w-full h-11 px-3 rounded-xl bg-white/60 border border-slate-200 cursor-pointer hover:border-[#054451] transition-colors"
                    onClick={() => setIsProductDropdownOpen(!isProductDropdownOpen)}
                >
                    <PackageSearch className="text-slate-400 h-5 w-5 mr-3 shrink-0" />
                    <span className={`flex-1 truncate font-medium ${formData.product_id ? 'text-slate-800' : 'text-slate-400'}`}>
                        {formData.product_id 
                            ? products.find(p => p.id === Number(formData.product_id))?.name 
                            : "-- Search & Select Product --"}
                    </span>
                    <ChevronDown className="text-slate-400 h-4 w-4 ml-2 shrink-0" />
                </div>

                {isProductDropdownOpen && (
                    <div className="absolute z-50 top-[72px] left-0 w-full bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                        {/* Search Input Box */}
                        <div className="p-2 border-b border-slate-100 bg-slate-50/50 sticky top-0">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input 
                                    type="text" 
                                    autoFocus
                                    placeholder="Type to search products..." 
                                    className="w-full h-10 pl-9 pr-4 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#054451]"
                                    value={productSearchTerm}
                                    onChange={(e) => setProductSearchTerm(e.target.value)}
                                    onClick={(e) => e.stopPropagation()} 
                                />
                            </div>
                        </div>

                        {/* Options List */}
                        <div className="max-h-48 overflow-y-auto custom-scrollbar p-1">
                            {filteredProducts.length === 0 ? (
                                <div className="p-4 text-center text-sm text-slate-500">No products found.</div>
                            ) : (
                                filteredProducts.map((p) => (
                                    <div 
                                        key={p.id}
                                        onClick={() => {
                                            setFormData(prev => ({ ...prev, product_id: p.id.toString(), variant_id: "" }))
                                            setIsProductDropdownOpen(false)
                                            setProductSearchTerm("")
                                        }}
                                        className={`flex items-center justify-between p-3 cursor-pointer rounded-lg text-sm transition-colors ${formData.product_id === p.id.toString() ? 'bg-emerald-50 text-emerald-700 font-bold' : 'hover:bg-slate-100 text-slate-700 font-medium'}`}
                                    >
                                        <div className="flex flex-col">
                                            <span>{p.name}</span>
                                            {p.sku && <span className="text-[10px] text-slate-400 font-normal">SKU: {p.sku}</span>}
                                        </div>
                                        {formData.product_id === p.id.toString() && <Check className="h-4 w-4 text-emerald-600" />}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
              </div>
              {/* --- END SMART SEARCH & SELECT --- */}

              {/* Fixed the '0' rendering bug by being explicitly explicit about boolean/1 checking */}
              {(selectedProduct?.has_variants === 1 || selectedProduct?.has_variants === true) && (
                <div className="col-span-2 grid gap-2 p-4 bg-blue-50/50 border border-blue-100 rounded-xl">
                  <Label className="text-blue-800 font-bold">Select Variant *</Label>
                  <select name="variant_id" value={formData.variant_id} onChange={handleInputChange} required className="h-11 px-3 rounded-xl bg-white border border-blue-200">
                    <option value="">-- Choose Variant --</option>
                    {selectedProduct.variants?.map((v: any) => <option key={v.id} value={v.id}>{v.name} (Stock: {v.stock_qty})</option>)}
                  </select>
                </div>
              )}

              <div className="grid gap-2">
                <Label>Adjustment Type *</Label>
                <select name="type" value={formData.type} onChange={handleInputChange} className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200 font-bold">
                  <option value="addition">Addition (+) Increase</option>
                  <option value="deduction">Deduction (-) Decrease</option>
                </select>
              </div>

              <div className="grid gap-2">
                <Label>Quantity *</Label>
                <Input name="quantity" type="number" step="0.01" value={formData.quantity} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="e.g. 5" />
              </div>

              <div className="col-span-2 grid gap-2">
                <Label>Reason for Adjustment *</Label>
                <Input name="reason" value={formData.reason} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="e.g. Damaged goods, Found extra stock, Expired" />
              </div>

              <Button type="submit" disabled={isSaving} className="col-span-2 mt-4 h-12 rounded-xl bg-[#054451] text-white hover:bg-[#04333d]">
                {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Confirm Adjustment"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 border-b border-slate-200">
            <TableRow>
              <TableHead className="font-bold pl-6 py-4">REFERENCE / DATE</TableHead>
              <TableHead className="font-bold">PRODUCT & BRANCH</TableHead>
              <TableHead className="font-bold">REASON</TableHead>
              <TableHead className="text-right font-bold pr-6">STOCK CHANGE</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-[#054451]" /></TableCell></TableRow> ) 
            : adjustments.length === 0 ? ( <TableRow><TableCell colSpan={4} className="text-center h-48 font-medium">No stock adjustments found.</TableCell></TableRow> ) 
            : (
              adjustments.map((adj) => (
                <TableRow key={adj.id} className="border-b border-slate-50">
                  <TableCell className="pl-6 py-4">
                    <p className="font-bold text-slate-800">{adj.reference_no}</p>
                    <p className="text-xs text-slate-500">{new Date(adj.created_at).toLocaleDateString()}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-bold text-slate-700">
                      {adj.product?.name} {adj.variant ? `(${adj.variant.name})` : ''}
                    </p>
                    <p className="text-xs font-semibold text-slate-500">Branch: {adj.branch?.name}</p>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">{adj.reason}</span>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex flex-col items-end">
                      <span className={`flex items-center gap-1 font-bold ${adj.type === 'addition' ? 'text-green-600' : 'text-rose-600'}`}>
                        {adj.type === 'addition' ? <ArrowUpCircle size={16}/> : <ArrowDownCircle size={16}/>}
                        {adj.type === 'addition' ? '+' : '-'}{Number(adj.quantity)}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 mt-1">
                        {Number(adj.quantity_before)} → <span className="text-slate-600">{Number(adj.quantity_after)}</span>
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Added Pagination Block */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 10 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 10, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchAdjustments(currentPage - 1)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchAdjustments(currentPage + 1)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}