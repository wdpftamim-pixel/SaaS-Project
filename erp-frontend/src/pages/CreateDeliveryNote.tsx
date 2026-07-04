import { useState, useEffect, useRef } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Truck, Plus, Trash2, Save, Loader2, PackageSearch, Search, ChevronDown, Check, UserCircle, MapPin } from "lucide-react"

export default function CreateDeliveryNote() {
  const navigate = useNavigate()
  const location = useLocation()
  const [customers, setCustomers] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [isPageLoading, setIsPageLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  // Form State
  const [formData, setFormData] = useState({
    sale_id: "",
    customer_id: "",
    delivery_date: new Date().toISOString().split('T')[0],
    status: "pending",
    shipping_address: "",
    note: "",
  })

  // --- SMART SEARCH & SELECT STATE ---
  const [cartItems, setCartItems] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState("")
  const [selectedVariantId, setSelectedVariantId] = useState("") 
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false)
  const [productSearchTerm, setProductSearchTerm] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setIsProductDropdownOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productSearchTerm.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(productSearchTerm.toLowerCase()))
  )

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  useEffect(() => {
    const loadData = async () => {
        try {
            const [custRes, prodRes] = await Promise.all([
                axios.get(`/customers?all=true`, getAuthHeaders()).catch(() => ({ data: {} })),
                axios.get(`/products?all=true`, getAuthHeaders()).catch(() => ({ data: {} }))
            ])
            const loadedCustomers = custRes.data?.data || custRes.data?.customers?.data || []
            const loadedProducts = prodRes.data?.data || prodRes.data?.products?.data || []
            setCustomers(loadedCustomers)
            setProducts(loadedProducts)

            // --- 🚀 CONVERT TO CHALLAN LOGIC ---
            if (location.state && location.state.convertData) {
                const data = location.state.convertData
                
                // Set Customer Info
                const selectedCust = loadedCustomers.find((c:any) => c.id === data.customer_id)
                setFormData(prev => ({
                    ...prev,
                    sale_id: data.id, // Link the Sale ID
                    customer_id: data.customer_id || "",
                    note: `Generated from Invoice #${data.invoice_no}`,
                    shipping_address: selectedCust ? selectedCust.address : "",
                }))

                // Map Items
                const mappedItems = data.items.map((item: any) => {
                    const p = loadedProducts.find((prod: any) => prod.id === item.product_id)
                    let stock = 0
                    if (p) {
                        if (item.variant_id) {
                            const v = p.variants?.find((varItem: any) => varItem.id === item.variant_id)
                            stock = v ? Number(v.stock_qty) : 0
                        } else {
                            stock = Number(p.stock_qty) || 0
                        }
                    }
                    return {
                        product_id: item.product_id,
                        variant_id: item.variant_id,
                        name: item.product_name,
                        quantity: Number(item.quantity),
                        stock: stock
                    }
                })
                setCartItems(mappedItems)
                toast.success("Challan populated from Invoice!")
                
                // Clear state
                window.history.replaceState({}, document.title)
            }
            
        } catch (error) {
            toast.error("Failed to load initial data.")
        } finally {
            setIsPageLoading(false)
        }
    }
    loadData()
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))

    if (name === "customer_id") {
        const selectedCustomer = customers.find(c => c.id.toString() === value)
        if (selectedCustomer && selectedCustomer.address) {
            setFormData(prev => ({ ...prev, shipping_address: selectedCustomer.address }))
        }
    }
  }

  const handleAddProduct = () => {
    if (!selectedProduct) return toast.error("Please select a product first.")
    const product = products.find(p => p.id.toString() === selectedProduct)
    if (!product) return

    let finalName = product.name
    let currentStock = Number(product.stock_qty) || 0
    let variantId = null

    if (product.has_variants) {
        if (!selectedVariantId) return toast.error("Please select a variant for this product.")
        const variant = product.variants?.find((v: any) => v.id.toString() === selectedVariantId)
        if (variant) {
            finalName = `${product.name} - ${variant.name}`
            currentStock = Number(variant.stock_qty) || 0
            variantId = variant.id
        }
    }

    if (currentStock <= 0) toast.warning("Note: This item is currently out of stock.")

    const existingItem = cartItems.find(item => item.product_id === product.id && item.variant_id === variantId)
    
    if (existingItem) {
      const newCart = [...cartItems]
      const index = newCart.indexOf(existingItem)
      newCart[index].quantity += 1
      setCartItems(newCart)
    } else {
        setCartItems([...cartItems, {
          product_id: product.id,
          variant_id: variantId,
          name: finalName,
          quantity: 1,
          stock: currentStock
        }])
    }
    
    setSelectedProduct(""); setSelectedVariantId(""); setProductSearchTerm("")
  }

  const handleItemChange = (index: number, value: string) => {
    const newCart = [...cartItems]
    newCart[index].quantity = Number(value)
    setCartItems(newCart)
  }

  const removeItem = (index: number) => {
    const newCart = [...cartItems]
    newCart.splice(index, 1)
    setCartItems(newCart)
  }

  const handleSaveDeliveryNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.customer_id) return toast.error("Please select a customer.")
    if (cartItems.length === 0) return toast.error("Please add at least one product.")

    setIsSaving(true)
    try {
      const res = await axios.post(`/delivery-notes`, { ...formData, items: cartItems }, getAuthHeaders())
      if (res.data.success) {
        toast.success("Delivery Note created successfully!")
        navigate('/sales/delivery-notes') 
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create delivery note")
    } finally {
      setIsSaving(false)
    }
  }

  if (isPageLoading) return <div className="flex justify-center items-center h-[80vh]"><Loader2 className="animate-spin text-orange-600 h-10 w-10" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <Truck className="text-orange-600" /> Create Delivery Note (Challan)
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Issue a delivery challan without pricing information.</p>
        </div>
      </div>

      <form onSubmit={handleSaveDeliveryNote} className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Column: Products */}
        <div className="xl:col-span-2 space-y-6">
          <div className="relative z-50 bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-100">
            <Label className="text-slate-800 font-bold mb-3 block text-base">Select Products for Delivery</Label>
            
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="relative flex-1 flex flex-col gap-2 w-full" ref={dropdownRef}>
                <div 
                    className="relative flex items-center w-full h-12 px-4 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-orange-400 transition-colors shadow-sm"
                    onClick={() => setIsProductDropdownOpen(!isProductDropdownOpen)}
                >
                    <PackageSearch className="text-orange-500 h-5 w-5 mr-3 shrink-0" />
                    <span className={`flex-1 truncate font-semibold text-sm ${selectedProduct ? 'text-slate-800' : 'text-slate-400'}`}>
                        {selectedProduct ? products.find(p => p.id.toString() === selectedProduct)?.name : "Type product name, SKU..."}
                    </span>
                    <ChevronDown className="text-slate-400 h-4 w-4 ml-2 shrink-0" />
                </div>

                {isProductDropdownOpen && (
                    <div className="absolute z-50 top-[56px] left-0 w-full bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                        <div className="p-2 border-b border-slate-100 bg-slate-50/50 sticky top-0">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input 
                                    type="text" autoFocus placeholder="Search products..." 
                                    className="w-full h-10 pl-9 pr-4 rounded-lg border border-slate-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                                    value={productSearchTerm} onChange={(e) => setProductSearchTerm(e.target.value)} onClick={(e) => e.stopPropagation()} 
                                />
                            </div>
                        </div>

                        <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
                            {filteredProducts.length === 0 ? (
                                <div className="p-4 text-center text-sm text-slate-500">No products found</div>
                            ) : (
                                filteredProducts.map((p) => (
                                    <div 
                                        key={p.id}
                                        onClick={() => { setSelectedProduct(p.id.toString()); setSelectedVariantId(""); setIsProductDropdownOpen(false); setProductSearchTerm(""); }}
                                        className={`flex items-center justify-between p-3 cursor-pointer rounded-lg text-sm transition-colors ${selectedProduct === p.id.toString() ? 'bg-orange-50 text-orange-700 font-bold' : 'hover:bg-slate-50 text-slate-700 font-medium'}`}
                                    >
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-800">{p.name}</span>
                                            <div className="flex items-center gap-3 mt-1">
                                                {p.sku && <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">SKU: {p.sku}</span>}
                                                <span className={`text-[10px] font-bold ${Number(p.stock_qty) > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>Stock: {p.stock_qty}</span>
                                            </div>
                                        </div>
                                        {selectedProduct === p.id.toString() && <Check className="h-5 w-5 text-orange-600" />}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {products?.find(p => p.id.toString() === selectedProduct)?.has_variants && (
                  <div className="relative w-full mt-1 animate-in fade-in slide-in-from-top-2">
                    <select 
                      value={selectedVariantId} onChange={(e) => setSelectedVariantId(e.target.value)} 
                      className="w-full h-11 px-4 rounded-xl bg-orange-50/50 border border-orange-200 text-orange-800 font-bold focus:ring-orange-600 shadow-sm"
                    >
                      <option value="">-- Required: Select Variant --</option>
                      {products?.find(p => p.id.toString() === selectedProduct)?.variants?.map((v: any) => (
                        <option key={v.id} value={v.id}>{v.name} (Stock: {v.stock_qty})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <Button type="button" onClick={handleAddProduct} className="h-12 px-8 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold shrink-0 shadow-md">
                <Plus className="h-5 w-5 mr-1" /> Add
              </Button>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[350px]">
            <Table>
              <TableHeader className="bg-slate-800">
                <TableRow className="hover:bg-slate-800">
                  <TableHead className="font-bold text-white py-3 pl-6">Product Description</TableHead>
                  <TableHead className="font-bold text-white text-center w-32">Delivery Qty</TableHead>
                  <TableHead className="w-16 text-center"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cartItems.length === 0 ? (
                  <TableRow><TableCell colSpan={3} className="text-center h-64 text-slate-400 font-medium">No items added to challan.</TableCell></TableRow>
                ) : (
                  cartItems.map((item, index) => (
                    <TableRow key={index} className="bg-white border-b border-slate-100">
                      <TableCell className="pl-6 py-4">
                          <p className="font-bold text-slate-800 text-base">{item.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold mt-1">Current Stock: {item.stock}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Input type="number" min="1" step="1" value={item.quantity} onChange={(e) => handleItemChange(index, e.target.value)} className="h-10 w-24 mx-auto text-center font-black text-lg bg-slate-50 border-slate-200" />
                      </TableCell>
                      <TableCell className="text-center pr-2">
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)} className="h-8 w-8 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 className="h-5 w-5" /></Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Right Column: Delivery Details */}
        <div className="space-y-6">
          <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-100 space-y-5">
            <h3 className="font-extrabold text-lg text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                <UserCircle className="text-orange-500" size={20}/> Dispatch Details
            </h3>
            
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Select Customer (Required) *</Label>
              <select name="customer_id" value={formData.customer_id} onChange={handleInputChange} required className="h-11 px-3 rounded-xl bg-white border border-slate-200 focus:ring-orange-500 shadow-sm font-medium">
                <option value="">-- Choose Customer --</option>
                {customers.map((c: any) => <option key={c.id} value={c.id}>{c.name} - {c.phone}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="font-bold text-slate-700">Delivery Date *</Label>
                <Input type="date" name="delivery_date" value={formData.delivery_date} onChange={handleInputChange} required className="h-11 rounded-xl bg-white shadow-sm font-medium" />
              </div>
              <div className="grid gap-2">
                <Label className="font-bold text-slate-700">Status</Label>
                <select name="status" value={formData.status} onChange={handleInputChange} className="h-11 px-3 rounded-xl bg-white border border-slate-200 shadow-sm font-medium">
                  <option value="pending">Pending</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label className="font-bold text-slate-700 flex items-center gap-1"><MapPin size={14}/> Shipping Address</Label>
              <textarea name="shipping_address" value={formData.shipping_address} onChange={handleInputChange} rows={3} placeholder="Full delivery address..." className="w-full p-3 rounded-xl bg-white border border-slate-200 shadow-sm resize-none" />
            </div>
            
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Driver / Dispatch Note</Label>
              <Input type="text" name="note" value={formData.note} onChange={handleInputChange} placeholder="e.g. Call before delivery..." className="h-11 rounded-xl bg-white shadow-sm" />
            </div>

            <Button type="submit" disabled={isSaving || cartItems.length === 0} className="w-full h-14 text-lg rounded-xl bg-orange-600 hover:bg-orange-700 text-white shadow-2xl mt-6 transition-all hover:scale-[1.02]">
              {isSaving ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <><Save className="mr-2 h-6 w-6" /> Save Challan</>}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}