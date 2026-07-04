import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Search, Loader2, ChevronLeft, ChevronRight, Hash, QrCode, Smartphone, XCircle, CheckCircle2, ShieldAlert, PackageSearch, ChevronDown, Check } from "lucide-react"

export default function SerialTracking() {
  const [serials, setSerials] = useState<any[]>([])
  const [branches, setBranches] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  // Form States
  const [productId, setProductId] = useState("")
  const [variantId, setVariantId] = useState("")
  const [branchId, setBranchId] = useState("")
  const [serialInput, setSerialInput] = useState("") // Used for barcode scanning or typing comma-separated
  
  const selectedProduct = products.find(p => p.id === Number(productId))

  // --- CLUE 1: SMART SEARCH & SELECT STATE ---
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

  // --- CLUE 2: FILTERING LOGIC ---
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
        axios.get(`/serial-tracking/products`, getAuthHeaders()) // Only gets products with track_serial=true
      ])
      setBranches(branchRes.data.data || [])
      setProducts(prodRes.data.data || [])
    } catch (error) {
      console.error("Failed to load dependencies")
    }
  }

  const fetchSerials = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/serial-tracking?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setSerials(res.data.serials.data)
        setCurrentPage(res.data.serials.current_page)
        setLastPage(res.data.serials.last_page)
        setTotalCount(res.data.serials.total)
      }
    } catch (error) {
      toast.error("Failed to load serials")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDependencies()
    fetchSerials(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchSerials(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleSaveSerials = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!productId) {
        toast.error("Please select a product.")
        return
    }

    // Process input: split by comma or newline, remove empty spaces
    const serialArray = serialInput.split(/[\n,]+/).map(s => s.trim()).filter(s => s !== "")
    
    if (serialArray.length === 0) {
        toast.error("Please enter at least one serial number")
        return
    }

    if ((selectedProduct?.has_variants === 1 || selectedProduct?.has_variants === true) && !variantId) {
        toast.error("Please select a variant")
        return
    }

    setIsSaving(true)
    try {
      await axios.post("/serial-tracking", {
          product_id: productId,
          variant_id: variantId || null,
          branch_id: branchId,
          serials: serialArray
      }, getAuthHeaders())
      
      toast.success("Serial numbers added successfully!")
      setIsDialogOpen(false)
      fetchSerials(1, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add serials. They might be duplicates.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this serial number record?")) return
    try {
      await axios.delete(`/serial-tracking/${id}`, getAuthHeaders())
      toast.success("Serial deleted!")
      fetchSerials(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete")
    }
  }

  const updateStatus = async (id: number, status: string) => {
    try {
      await axios.put(`/serial-tracking/${id}/status`, { status }, getAuthHeaders())
      toast.success(`Status updated to ${status}`)
      fetchSerials(currentPage, search)
    } catch (error) {
      toast.error("Update failed")
    }
  }

  const getStatusBadge = (status: string) => {
      switch(status) {
          case 'available': return <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 w-fit"><CheckCircle2 size={12}/> Available</span>
          case 'sold': return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 w-fit"><Smartphone size={12}/> Sold</span>
          case 'returned': return <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 w-fit"><ShieldAlert size={12}/> Returned</span>
          case 'damaged': return <span className="bg-rose-100 text-rose-700 px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 w-fit"><XCircle size={12}/> Damaged</span>
          default: return null
      }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Serial & IMEI Tracking
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Manage individual product units like Phones, Laptops, etc.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search IMEI or Serial..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setProductId(""); setVariantId(""); setBranchId(""); setSerialInput(""); setProductSearchTerm(""); setIsDialogOpen(true) }} className="h-11 px-6 rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
                <Plus className="mr-2 h-5 w-5" /> Add Serials
              </Button>
            </DialogTrigger>
            {/* Added overflow-visible so the dropdown doesn't get clipped */}
            <DialogContent className="sm:max-w-[500px] bg-white/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl overflow-visible">
              <DialogHeader><DialogTitle className="text-xl font-bold">Register Serial / IMEI</DialogTitle></DialogHeader>
              <form onSubmit={handleSaveSerials} className="grid gap-4 py-4">
                
                <div className="grid gap-2">
                  <Label>Select Branch *</Label>
                  <select value={branchId} onChange={(e) => setBranchId(e.target.value)} required className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200">
                    <option value="">-- Choose Branch --</option>
                    {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>

                {/* --- CLUE 3: THE UI REPLACEMENT FOR PRODUCT SELECT --- */}
                <div className="grid gap-2 relative" ref={dropdownRef}>
                  <Label>Trackable Product *</Label>
                  
                  <div 
                      className="relative flex items-center w-full h-11 px-3 rounded-xl bg-white/60 border border-slate-200 cursor-pointer hover:border-[#054451] transition-colors"
                      onClick={() => setIsProductDropdownOpen(!isProductDropdownOpen)}
                  >
                      <PackageSearch className="text-slate-400 h-5 w-5 mr-3 shrink-0" />
                      <span className={`flex-1 truncate font-medium text-sm ${productId ? 'text-slate-800' : 'text-slate-400'}`}>
                          {productId 
                              ? products.find(p => p.id === Number(productId))?.name 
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
                                  <div className="p-4 text-center text-sm text-slate-500">No trackable products found.</div>
                              ) : (
                                  filteredProducts.map((p) => (
                                      <div 
                                          key={p.id}
                                          onClick={() => {
                                              setProductId(p.id.toString())
                                              setVariantId("")
                                              setIsProductDropdownOpen(false)
                                              setProductSearchTerm("")
                                          }}
                                          className={`flex items-center justify-between p-3 cursor-pointer rounded-lg text-sm transition-colors ${productId === p.id.toString() ? 'bg-emerald-50 text-emerald-700 font-bold' : 'hover:bg-slate-100 text-slate-700 font-medium'}`}
                                      >
                                          <div className="flex flex-col">
                                              <span>{p.name}</span>
                                              {p.sku && <span className="text-[10px] text-slate-400 font-normal">SKU: {p.sku}</span>}
                                          </div>
                                          {productId === p.id.toString() && <Check className="h-4 w-4 text-emerald-600" />}
                                      </div>
                                  ))
                              )}
                          </div>
                      </div>
                  )}
                  <span className="text-[10px] text-slate-500">*Only products with 'Track Serial' enabled are shown here.</span>
                </div>
                {/* --- END SMART SEARCH & SELECT --- */}

                {(selectedProduct?.has_variants === 1 || selectedProduct?.has_variants === true) && (
                  <div className="grid gap-2 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                    <Label className="text-blue-800 font-bold">Product Variant *</Label>
                    <select value={variantId} onChange={(e) => setVariantId(e.target.value)} required className="h-11 px-3 rounded-xl bg-white border border-slate-200">
                      <option value="">-- Select Variant --</option>
                      {selectedProduct.variants?.map((v: any) => <option key={v.id} value={v.id}>{v.name}</option>)}
                    </select>
                  </div>
                )}

                <div className="grid gap-2">
                  <Label className="flex items-center justify-between">
                    <span>Enter Serials / IMEI *</span>
                    <QrCode size={14} className="text-slate-400"/>
                  </Label>
                  <textarea 
                    value={serialInput} 
                    onChange={(e) => setSerialInput(e.target.value)} 
                    required 
                    placeholder="Scan barcodes or type (comma or enter separated)"
                    className="min-h-[120px] p-3 rounded-xl bg-white/60 border border-slate-200 text-sm focus:ring-[#054451]"
                  ></textarea>
                </div>

                <Button type="submit" disabled={isSaving} className="mt-4 h-12 rounded-xl bg-[#054451] text-white hover:bg-[#04333d]">
                  {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Save Serial Numbers"}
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
              <TableHead className="font-bold pl-6 py-4">SERIAL / IMEI</TableHead>
              <TableHead className="font-bold">PRODUCT DETAILS</TableHead>
              <TableHead className="font-bold">LOCATION</TableHead>
              <TableHead className="font-bold">STATUS</TableHead>
              <TableHead className="text-right font-bold pr-6">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-[#054451]" /></TableCell></TableRow> ) 
            : serials.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-48 font-medium">No serials tracked yet.</TableCell></TableRow> ) 
            : (
              serials.map((serial) => (
                <TableRow key={serial.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <TableCell className="pl-6 py-4">
                    <div className="flex items-center gap-2">
                      <Hash size={14} className="text-slate-400" />
                      <span className="font-extrabold text-slate-800 text-[15px] tracking-wide">{serial.serial_number}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-bold text-slate-700 text-sm">{serial.product?.name}</p>
                    {serial.variant && <p className="text-[11px] font-semibold text-slate-500">Variant: {serial.variant.name}</p>}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded">{serial.branch?.name || 'N/A'}</span>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(serial.status)}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex justify-end items-center gap-2">
                        {serial.status === 'available' ? (
                             <select onChange={(e) => updateStatus(serial.id, e.target.value)} className="h-8 text-[11px] font-bold border border-slate-200 rounded bg-white px-2 cursor-pointer">
                                 <option value="">Change Status</option>
                                 <option value="sold">Mark as Sold</option>
                                 <option value="damaged">Mark Damaged</option>
                             </select>
                        ) : (
                             <Button variant="outline" size="sm" onClick={() => updateStatus(serial.id, 'available')} className="h-8 text-[11px] px-2 uppercase">Mark Available</Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(serial.id)} className="h-8 w-8 text-rose-500 hover:bg-rose-50"><XCircle size={14}/></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchSerials(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white border-slate-200"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchSerials(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white border-slate-200">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}