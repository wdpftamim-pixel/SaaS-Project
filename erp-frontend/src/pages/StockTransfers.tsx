import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Search, Loader2, ChevronLeft, ChevronRight, Truck, PackageSearch, PackagePlus, ArrowRight, CheckCircle2, XCircle, Clock, ChevronDown, Check } from "lucide-react"

export default function StockTransfers() {
  const [transfers, setTransfers] = useState<any[]>([])
  const [branches, setBranches] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  // Create Transfer Form States
  const [fromBranch, setFromBranch] = useState("")
  const [toBranch, setToBranch] = useState("")
  const [note, setNote] = useState("")
  
  // Items Array for the transfer
  const [transferItems, setTransferItems] = useState<any[]>([])
  
  // Temporary states for adding items to the list
  const [selectedProductId, setSelectedProductId] = useState("")
  const [selectedVariantId, setSelectedVariantId] = useState("")
  const [itemQty, setItemQty] = useState("")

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
        axios.get(`/products?all=true`, getAuthHeaders()) 
      ])
      setBranches(branchRes.data.data || [])
      setProducts(prodRes.data.data || prodRes.data.products?.data || [])
    } catch (error) {
      console.error("Failed to load dependencies")
    }
  }

  const fetchTransfers = async (page = 1) => {
    try {
      const res = await axios.get(`/stock-transfers?page=${page}`, getAuthHeaders())
      if (res.data.success) {
        setTransfers(res.data.transfers.data)
        setCurrentPage(res.data.transfers.current_page)
        setLastPage(res.data.transfers.last_page)
        setTotalCount(res.data.transfers.total)
      }
    } catch (error) {
      toast.error("Failed to load transfers")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDependencies()
    fetchTransfers(1)
  }, [])

  const handleAddItem = () => {
    if (!selectedProductId || !itemQty) {
      toast.error("Please select a product and enter quantity.")
      return
    }

    const prod = products.find(p => p.id === Number(selectedProductId))
    if ((prod?.has_variants === 1 || prod?.has_variants === true) && !selectedVariantId) {
      toast.error("Please select a variant for this product.")
      return
    }

    const variantName = prod?.variants?.find((v: any) => v.id === Number(selectedVariantId))?.name || ""

    const newItem = {
      product_id: selectedProductId,
      variant_id: selectedVariantId || null,
      product_name: prod.name,
      variant_name: variantName,
      quantity: itemQty
    }

    setTransferItems([...transferItems, newItem])
    
    // Reset temp inputs
    setSelectedProductId("")
    setSelectedVariantId("")
    setItemQty("")
    setProductSearchTerm("") // Reset search term
  }

  const handleRemoveItem = (index: number) => {
    const newItems = [...transferItems]
    newItems.splice(index, 1)
    setTransferItems(newItems)
  }

  const handleSaveTransfer = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (fromBranch === toBranch) {
        toast.error("Source and destination branches cannot be the same.")
        return
    }

    if (transferItems.length === 0) {
        toast.error("Please add at least one item to transfer.")
        return
    }

    setIsSaving(true)
    
    const payload = {
        from_branch_id: fromBranch,
        to_branch_id: toBranch,
        note: note,
        items: transferItems
    }

    try {
      await axios.post("/stock-transfers", payload, getAuthHeaders())
      toast.success("Stock transfer created successfully!")
      setIsDialogOpen(false)
      fetchTransfers(1)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create transfer")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setFromBranch("")
    setToBranch("")
    setNote("")
    setTransferItems([])
    setSelectedProductId("")
    setSelectedVariantId("")
    setItemQty("")
    setProductSearchTerm("")
    setIsDialogOpen(true)
  }

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      await axios.put(`/stock-transfers/${id}/status`, { status: newStatus }, getAuthHeaders())
      toast.success(`Transfer status updated to ${newStatus.replace('_', ' ')}`)
      fetchTransfers(currentPage)
    } catch (error) {
      toast.error("Failed to update status")
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
        case 'pending': return <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1"><Clock size={12}/> Pending</span>
        case 'in_transit': return <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1"><Truck size={12}/> In Transit</span>
        case 'completed': return <span className="bg-green-100 text-green-700 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1"><CheckCircle2 size={12}/> Completed</span>
        case 'cancelled': return <span className="bg-rose-100 text-rose-700 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1"><XCircle size={12}/> Cancelled</span>
        default: return null
    }
  }

  const selectedProductData = products.find(p => p.id === Number(selectedProductId))

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Stock Transfers
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Move inventory between your branches/warehouses.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
              <Plus className="mr-2 h-5 w-5" /> New Transfer
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[750px] max-h-[90vh] overflow-visible bg-white/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl">
            <DialogHeader><DialogTitle className="text-xl font-bold">Create Stock Transfer</DialogTitle></DialogHeader>
            
            <form onSubmit={handleSaveTransfer} className="grid grid-cols-2 gap-5 py-4">
              
              {/* Branch Selection */}
              <div className="grid gap-2">
                <Label>From Branch (Source) *</Label>
                <select value={fromBranch} onChange={(e) => setFromBranch(e.target.value)} required className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200">
                  <option value="">-- Select Source --</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              <div className="grid gap-2">
                <Label>To Branch (Destination) *</Label>
                <select value={toBranch} onChange={(e) => setToBranch(e.target.value)} required className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200">
                  <option value="">-- Select Destination --</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              {/* Item Addition Section */}
              <div className="col-span-2 p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4 relative z-50">
                <h4 className="font-bold text-slate-700 flex items-center gap-2"><PackagePlus size={16}/> Add Items to Transfer</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    
                    {/* --- CLUE 3: THE UI REPLACEMENT FOR PRODUCT SELECT --- */}
                    <div className="sm:col-span-2 relative" ref={dropdownRef}>
                        <div 
                            className="relative flex items-center w-full h-11 px-3 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-[#054451] transition-colors"
                            onClick={() => setIsProductDropdownOpen(!isProductDropdownOpen)}
                        >
                            <PackageSearch className="text-slate-400 h-5 w-5 mr-2 shrink-0" />
                            <span className={`flex-1 truncate font-medium text-sm ${selectedProductId ? 'text-slate-800' : 'text-slate-400'}`}>
                                {selectedProductId 
                                    ? products.find(p => p.id === Number(selectedProductId))?.name 
                                    : "Search Product..."}
                            </span>
                            <ChevronDown className="text-slate-400 h-4 w-4 ml-2 shrink-0" />
                        </div>

                        {isProductDropdownOpen && (
                            <div className="absolute z-50 top-[48px] left-0 w-full bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                                {/* Search Input Box */}
                                <div className="p-2 border-b border-slate-100 bg-slate-50/50 sticky top-0">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input 
                                            type="text" 
                                            autoFocus
                                            placeholder="Type to search..." 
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
                                                    setSelectedProductId(p.id.toString())
                                                    setSelectedVariantId("")
                                                    setIsProductDropdownOpen(false)
                                                    setProductSearchTerm("")
                                                }}
                                                className={`flex items-center justify-between p-3 cursor-pointer rounded-lg text-sm transition-colors ${selectedProductId === p.id.toString() ? 'bg-emerald-50 text-emerald-700 font-bold' : 'hover:bg-slate-100 text-slate-700 font-medium'}`}
                                            >
                                                <div className="flex flex-col">
                                                    <span>{p.name}</span>
                                                    {p.sku && <span className="text-[10px] text-slate-400 font-normal">SKU: {p.sku}</span>}
                                                </div>
                                                {selectedProductId === p.id.toString() && <Check className="h-4 w-4 text-emerald-600" />}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    {/* --- END SMART SEARCH & SELECT --- */}

                    <div className="sm:col-span-1">
                        {(selectedProductData?.has_variants === 1 || selectedProductData?.has_variants === true) ? (
                             <select value={selectedVariantId} onChange={(e) => setSelectedVariantId(e.target.value)} className="w-full h-11 px-3 rounded-xl bg-white border border-slate-200 text-sm">
                                <option value="">-- Variant --</option>
                                {selectedProductData.variants?.map((v: any) => <option key={v.id} value={v.id}>{v.name}</option>)}
                            </select>
                        ) : (
                            <Input disabled placeholder="No Variants" className="h-11 rounded-xl bg-slate-100" />
                        )}
                    </div>

                    <div className="sm:col-span-1 flex gap-2">
                        <Input type="number" step="0.01" value={itemQty} onChange={(e) => setItemQty(e.target.value)} placeholder="Qty" className="h-11 rounded-xl bg-white" />
                        <Button type="button" onClick={handleAddItem} className="h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md">Add</Button>
                    </div>
                </div>

                {/* Added Items List */}
                {transferItems.length > 0 && (
                    <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden bg-white">
                        <Table>
                            <TableHeader className="bg-slate-100/50">
                                <TableRow>
                                    <TableHead className="py-2 h-8 text-xs font-bold text-slate-700">Product</TableHead>
                                    <TableHead className="py-2 h-8 text-xs font-bold text-center text-slate-700">Qty</TableHead>
                                    <TableHead className="py-2 h-8 text-xs font-bold text-right text-slate-700">Remove</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {transferItems.map((item, index) => (
                                    <TableRow key={index} className="border-b border-slate-100">
                                        <TableCell className="py-2 text-sm font-semibold">{item.product_name} {item.variant_name ? `(${item.variant_name})` : ''}</TableCell>
                                        <TableCell className="py-2 text-sm text-center">{item.quantity}</TableCell>
                                        <TableCell className="py-2 text-right">
                                            <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveItem(index)} className="h-6 w-6 text-red-500 hover:bg-red-50"><XCircle size={14}/></Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
              </div>

              <div className="col-span-2 grid gap-2 mt-2">
                <Label>Note / Instructions</Label>
                <Input value={note} onChange={(e) => setNote(e.target.value)} className="h-11 rounded-xl bg-white/60" placeholder="e.g. Fragile items, deliver by morning" />
              </div>

              <Button type="submit" disabled={isSaving || transferItems.length === 0} className="col-span-2 mt-4 h-12 rounded-xl bg-[#054451] text-white hover:bg-[#04333d] shadow-lg">
                {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Create Transfer Request"}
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
              <TableHead className="font-bold">ROUTE (FROM → TO)</TableHead>
              <TableHead className="font-bold">ITEMS</TableHead>
              <TableHead className="text-center font-bold">STATUS</TableHead>
              <TableHead className="text-right font-bold pr-6">UPDATE STATUS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-[#054451]" /></TableCell></TableRow> ) 
            : transfers.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-48 font-medium">No stock transfers found.</TableCell></TableRow> ) 
            : (
              transfers.map((trf) => (
                <TableRow key={trf.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <TableCell className="pl-6 py-4">
                    <p className="font-bold text-slate-800">{trf.reference_no}</p>
                    <p className="text-xs text-slate-500 font-medium">{new Date(trf.created_at).toLocaleDateString()}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      <span className="bg-slate-100 border border-slate-200 px-2 py-1 rounded-md">{trf.from_branch?.code || trf.from_branch?.name}</span>
                      <ArrowRight size={14} className="text-slate-400" />
                      <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-1 rounded-md">{trf.to_branch?.code || trf.to_branch?.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg">{trf.items?.length || 0} Items</span>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center">
                        {getStatusBadge(trf.status)}
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    {trf.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                            <Button size="sm" onClick={() => updateStatus(trf.id, 'in_transit')} className="h-8 bg-blue-600 hover:bg-blue-700 text-[10px] uppercase font-bold shadow-sm">Ship Items</Button>
                            <Button variant="outline" size="sm" onClick={() => updateStatus(trf.id, 'cancelled')} className="h-8 text-rose-600 border-rose-200 hover:bg-rose-50 text-[10px] uppercase font-bold">Cancel</Button>
                        </div>
                    )}
                    {trf.status === 'in_transit' && (
                         <Button size="sm" onClick={() => updateStatus(trf.id, 'completed')} className="h-8 bg-emerald-600 hover:bg-emerald-700 text-[10px] uppercase font-bold shadow-sm">Mark Received</Button>
                    )}
                    {(trf.status === 'completed' || trf.status === 'cancelled') && (
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Resolved</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 10 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 10, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchTransfers(currentPage - 1)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchTransfers(currentPage + 1)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}