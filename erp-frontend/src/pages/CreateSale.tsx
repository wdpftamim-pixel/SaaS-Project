import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TrendingUp, Plus, Trash2, Save, Loader2, PackageSearch, Search, ChevronDown, Check, UserCircle, Calculator, Award } from "lucide-react"
import { useNavigate, useLocation } from "react-router-dom" 

export default function CreateSale() {
  const navigate = useNavigate()
  const location = useLocation() 

  const [customers, setCustomers] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  //  Dynamic Payment Methods State
  const [paymentMethods, setPaymentMethods] = useState<any[]>([])

  // Form State
  const [formData, setFormData] = useState({
    customer_id: "", 
    sale_date: new Date().toISOString().split('T')[0],
    status: "completed",
    payment_status: "paid",
    payment_method: "", // Will be set dynamically
    note: "",
    discount_amount: 0,
    tax_amount: 0,
    shipping_cost: 0,
    paid_amount: 0,
  })

  // Loyalty Points State
  const [redeemPoints, setRedeemPoints] = useState<number>(0)

  // Smart Search States
  const [cartItems, setCartItems] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState("")
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false)
  const [productSearchTerm, setProductSearchTerm] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProductDropdownOpen(false)
      }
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

  const fetchDependencies = async () => {
    try {
      //  Added Payment Methods to Promise.all
      const [custRes, prodRes, varRes, pmRes] = await Promise.all([
        axios.get(`/customers?all=true&with=group`, getAuthHeaders()).catch(() => ({ data: {} })),
        axios.get(`/products?all=true`, getAuthHeaders()).catch(() => ({ data: {} })),
        axios.get(`/variants?per_page=1000`, getAuthHeaders()).catch(() => ({ data: { data: [] } })),
        axios.get(`/settings/payment-methods`, getAuthHeaders()).catch(() => ({ data: { data: [] } }))
      ])
      
      //  Process Dynamic Payment Methods
      const pms = pmRes.data?.data || []
      const activePms = pms.filter((p: any) => p.is_active === 1 || p.is_active === true)
      setPaymentMethods(activePms)
      
      if (activePms.length > 0) {
        setFormData(prev => ({ ...prev, payment_method: activePms[0].id }))
      }

      const custData = custRes.data?.data || custRes.data?.customers?.data || []
      const rawProducts = prodRes.data?.data || prodRes.data?.products?.data || []
      const rawVariants = varRes.data?.variants?.data || varRes.data?.data?.data || varRes.data?.data || varRes.data || []
      
      const sellableItems: any[] = []

      rawProducts.forEach((prod: any) => {
        const pVars = prod.variants || rawVariants.filter((v: any) => v.product_id === prod.id) || []
        if (pVars.length > 0) {
          pVars.forEach((v: any) => {
            sellableItems.push({
              ...prod, unique_id: `v_${v.id}`, product_id: prod.id, variant_id: v.id,
              name: `${prod.name} - ${v.name || v.variant_name || 'Variant'}`,
              selling_price: Number(v.selling_price) || Number(prod.selling_price),
              cost_price: Number(v.cost_price) || Number(prod.cost_price),
              stock_qty: Number(v.stock_qty), sku: v.sku || prod.sku
            })
          })
        } else {
          sellableItems.push({
            ...prod, unique_id: `p_${prod.id}`, product_id: prod.id, variant_id: null,
            stock_qty: Number(prod.stock_qty), selling_price: Number(prod.selling_price)
          })
        }
      })

      setCustomers(custData)
      setProducts(sellableItems) 

      if (location.state && location.state.convertData) {
          const data = location.state.convertData
          setFormData(prev => ({
              ...prev, customer_id: data.customer_id || "", note: data.note || "",
              discount_amount: data.discount_amount || 0, tax_amount: data.tax_amount || 0, shipping_cost: data.shipping_cost || 0,
          }))

          const mappedItems = data.items.map((item: any) => {
              const unique_id = item.variant_id ? `v_${item.variant_id}` : `p_${item.product_id}`
              const refItem = sellableItems.find(si => si.unique_id === unique_id)
              return {
                  unique_id: unique_id, product_id: item.product_id, variant_id: item.variant_id,
                  name: refItem ? refItem.name : item.product_name, quantity: Number(item.quantity),
                  unit_price: Number(item.unit_price), cost_price: refItem ? refItem.cost_price : 0,
                  discount: Number(item.discount) || 0, tax_amount: 0, stock: refItem ? refItem.stock_qty : 0
              }
          })
          setCartItems(mappedItems)
          toast.success("Invoice populated from Estimate!")
          window.history.replaceState({}, document.title)
      }

    } catch (error) {
      toast.error("Failed to load dependencies. Please check your connection.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDependencies()
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  useEffect(() => {
      setRedeemPoints(0);
  }, [formData.customer_id]);

  const handleAddProduct = () => {
    if (!selectedProduct) return toast.error("Please select a product first.")
    const product = products.find(p => p.unique_id === selectedProduct)
    if (!product) return

    if (product.stock_qty <= 0 && !product.allow_negative_stock) toast.warning("This item is out of stock!")

    const existingItem = cartItems.find(item => item.unique_id === product.unique_id)
    
    if (existingItem) {
      toast.info("Item already in invoice. Increased quantity.")
      const newCart = [...cartItems]
      const index = newCart.indexOf(existingItem)
      newCart[index].quantity += 1
      setCartItems(newCart)
      setSelectedProduct(""); setProductSearchTerm("")
      return
    }

    setCartItems([...cartItems, {
      unique_id: product.unique_id,
      product_id: product.product_id,
      variant_id: product.variant_id,
      name: product.name,
      quantity: 1,
      unit_price: product.selling_price,
      cost_price: product.cost_price,
      discount: 0,
      tax_amount: 0,
      stock: product.stock_qty
    }])
    
    setSelectedProduct(""); setProductSearchTerm("")
  }

  const handleItemChange = (index: number, field: string, value: string) => {
    const newCart = [...cartItems]
    newCart[index][field] = Number(value)
    setCartItems(newCart)
  }

  const removeItem = (index: number) => {
    const newCart = [...cartItems]
    newCart.splice(index, 1)
    setCartItems(newCart)
  }

  const selectedCustomerObj = customers.find(c => c.id.toString() === formData.customer_id);

  const calculateSubtotal = () => cartItems.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)
  const calculateItemDiscounts = () => cartItems.reduce((sum, item) => sum + Number(item.discount), 0)

  const grossSubtotal = calculateSubtotal()
  const itemDiscounts = calculateItemDiscounts()
  const netSubtotal = grossSubtotal - itemDiscounts
  
  const groupDiscountPercent = selectedCustomerObj?.group?.discount || 0
  const autoGroupDiscountAmount = (netSubtotal * groupDiscountPercent) / 100

  const taxableAmount = netSubtotal - Number(formData.discount_amount) - autoGroupDiscountAmount
  const grandTotal = taxableAmount + Number(formData.tax_amount) + Number(formData.shipping_cost)
  
  const finalPayable = Math.max(0, grandTotal - redeemPoints)
  const dueAmount = finalPayable - Number(formData.paid_amount)

  useEffect(() => {
      let status = "unpaid"
      let paid = Number(formData.paid_amount)
      
      if (paid >= finalPayable && finalPayable > 0) status = "paid"
      else if (paid > 0 && paid < finalPayable) status = "partial"
      
      setFormData(prev => ({ ...prev, payment_status: status }))
  }, [formData.paid_amount, finalPayable])

  const handleSaveSale = async (e: React.FormEvent) => {
    e.preventDefault()
    if (cartItems.length === 0) return toast.error("Please add at least one product to the invoice.")

    setIsSaving(true)
    const payload = { 
        ...formData, 
        subtotal: netSubtotal,
        discount_amount: Number(formData.discount_amount) + autoGroupDiscountAmount, 
        total_amount: finalPayable, 
        redeemed_points: redeemPoints, 
        due_amount: Math.max(0, dueAmount),
        items: cartItems 
    }

    try {
      const res = await axios.post(`/sales`, payload, getAuthHeaders())
      if (res.data.success) {
        toast.success("Invoice created successfully!")
        navigate('/sales/all') 
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create invoice")
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) return <div className="flex justify-center items-center h-[80vh]"><Loader2 className="animate-spin text-indigo-600 h-10 w-10" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/*  CSS Hack to hide browser default Number Input Spinners */}
      <style>
        {`
          .no-spinner::-webkit-outer-spin-button,
          .no-spinner::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
          .no-spinner { -moz-appearance: textfield; }
        `}
      </style>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <TrendingUp className="text-indigo-600" /> Create Manual Invoice
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Generate a new sales invoice and update customer ledger.</p>
        </div>
      </div>

      <form onSubmit={handleSaveSale} className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        <div className="xl:col-span-2 space-y-6">
          <div className="relative z-50 bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-100">
            <Label className="text-slate-800 font-bold mb-3 block text-base">Scan or Search Products</Label>
            
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              <div className="relative flex-1 flex flex-col gap-2 w-full" ref={dropdownRef}>
                <div 
                    className="relative flex items-center w-full h-12 px-4 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-indigo-400 transition-colors shadow-sm"
                    onClick={() => setIsProductDropdownOpen(!isProductDropdownOpen)}
                >
                    <PackageSearch className="text-indigo-500 h-5 w-5 mr-3 shrink-0" />
                    <span className={`flex-1 truncate font-semibold text-sm ${selectedProduct ? 'text-slate-800' : 'text-slate-400'}`}>
                        {selectedProduct 
                            ? products.find(p => p.unique_id === selectedProduct)?.name 
                            : "Type product name, SKU or scan barcode..."}
                    </span>
                    <ChevronDown className="text-slate-400 h-4 w-4 ml-2 shrink-0" />
                </div>

                {isProductDropdownOpen && (
                    <div className="absolute z-50 top-[56px] left-0 w-full bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                        <div className="p-2 border-b border-slate-100 bg-slate-50/50 sticky top-0 z-10">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input 
                                    type="text" 
                                    autoFocus
                                    placeholder="Search products..." 
                                    className="w-full h-10 pl-9 pr-4 rounded-lg border border-slate-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={productSearchTerm}
                                    onChange={(e) => setProductSearchTerm(e.target.value)}
                                    onClick={(e) => e.stopPropagation()} 
                                />
                            </div>
                        </div>

                        <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
                            {filteredProducts.length === 0 ? (
                                <div className="p-4 text-center text-sm text-slate-500">No products found matching "{productSearchTerm}"</div>
                            ) : (
                                filteredProducts.map((p) => (
                                    <div 
                                        key={p.unique_id}
                                        onClick={() => {
                                            setSelectedProduct(p.unique_id)
                                            setIsProductDropdownOpen(false)
                                            setProductSearchTerm("")
                                        }}
                                        className={`flex items-center justify-between p-3 cursor-pointer rounded-lg text-sm transition-colors ${selectedProduct === p.unique_id ? 'bg-indigo-50 text-indigo-700 font-bold' : 'hover:bg-slate-50 text-slate-700 font-medium'}`}
                                    >
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-800">{p.name}</span>
                                            <div className="flex items-center gap-3 mt-1">
                                                {p.sku && <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">SKU: {p.sku}</span>}
                                                <span className={`text-[10px] font-bold ${Number(p.stock_qty) > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>Stock: {p.stock_qty}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-black text-indigo-600">৳ {Number(p.selling_price).toLocaleString('en-IN')}</span>
                                            {selectedProduct === p.unique_id && <Check className="h-5 w-5 text-indigo-600" />}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
              </div>

              <Button type="button" onClick={handleAddProduct} className="h-12 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0 shadow-md">
                <Plus className="h-5 w-5 mr-1" /> Add
              </Button>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[350px]">
            <Table>
              <TableHeader className="bg-slate-800">
                <TableRow className="hover:bg-slate-800">
                  <TableHead className="font-bold text-white py-3 pl-6">Item Details</TableHead>
                  <TableHead className="font-bold text-white text-center w-24">Qty</TableHead>
                  <TableHead className="font-bold text-white text-right w-28">Price (৳)</TableHead>
                  <TableHead className="font-bold text-white text-right w-24">Disc (৳)</TableHead>
                  <TableHead className="font-bold text-white text-right w-32 pr-6">Total (৳)</TableHead>
                  <TableHead className="w-12 text-center"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cartItems?.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center h-64 text-slate-400 font-medium">Invoice is empty. Add products to begin.</TableCell></TableRow>
                ) : (
                  cartItems?.map((item, index) => (
                    <TableRow key={index} className="bg-white border-b border-slate-100">
                      <TableCell className="pl-6 py-4">
                          <p className="font-bold text-slate-800">{item.name}</p>
                          <p className={`text-[10px] font-bold mt-0.5 ${item.stock < item.quantity ? 'text-rose-500' : 'text-slate-400'}`}>Current Stock: {item.stock}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Input type="number" min="1" step="1" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} className={`h-9 w-full text-center font-bold no-spinner ${item.stock < item.quantity ? 'border-rose-300 bg-rose-50 text-rose-700' : 'bg-slate-50'}`} />
                      </TableCell>
                      <TableCell>
                        <Input type="number" min="0" step="0.01" value={item.unit_price} onChange={(e) => handleItemChange(index, 'unit_price', e.target.value)} className="h-9 w-full text-right font-medium bg-slate-50 no-spinner" />
                      </TableCell>
                      <TableCell>
                        <Input type="number" min="0" step="0.01" value={item.discount} onChange={(e) => handleItemChange(index, 'discount', e.target.value)} className="h-9 w-full text-right bg-slate-50 no-spinner" />
                      </TableCell>
                      <TableCell className="text-right pr-6 font-black text-indigo-700 text-base">
                         {((item.quantity * item.unit_price) - item.discount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell className="text-center pr-2">
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)} className="h-8 w-8 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-100 space-y-5">
            <h3 className="font-extrabold text-lg text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                <UserCircle className="text-indigo-500" size={20}/> Customer Info
            </h3>
            
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Select Customer</Label>
              <select name="customer_id" value={formData.customer_id} onChange={handleInputChange} className="h-11 px-3 rounded-xl bg-white border border-slate-200 focus:ring-indigo-500 shadow-sm font-medium w-full max-w-full overflow-hidden text-ellipsis whitespace-nowrap">
                <option value="">Walk-in Customer (Guest)</option>
                {customers?.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name} - {c.phone} {c.group ? `[${c.group.name}]` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="font-bold text-slate-700">Invoice Date *</Label>
                <Input type="date" name="sale_date" value={formData.sale_date} onChange={handleInputChange} required className="h-11 rounded-xl bg-white shadow-sm font-medium" />
              </div>
              <div className="grid gap-2">
                <Label className="font-bold text-slate-700">Status *</Label>
                <select name="status" value={formData.status} onChange={handleInputChange} className="h-11 px-3 rounded-xl bg-white border border-slate-200 focus:ring-indigo-500 shadow-sm font-medium w-full max-w-full overflow-hidden text-ellipsis whitespace-nowrap">
                  <option value="completed">Completed / Delivered</option>
                  <option value="held">Hold / Draft</option>
                </select>
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Order Note / Remarks</Label>
              <Input type="text" name="note" value={formData.note} onChange={handleInputChange} placeholder="Any instructions for customer..." className="h-11 rounded-xl bg-white shadow-sm" />
            </div>
          </div>

          {/* LOYALTY POINTS REDEEM SECTION */}
          {selectedCustomerObj && Number(selectedCustomerObj.loyalty_points) > 0 && (
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-5 shadow-sm">
                <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-black text-amber-700 uppercase tracking-wider flex items-center gap-1.5"><Award size={16}/> Loyalty Points</span>
                    <span className="text-sm font-bold text-amber-600 bg-white px-2 py-0.5 rounded-md border border-amber-100">Balance: {selectedCustomerObj.loyalty_points}</span>
                </div>
                <div className="flex items-center gap-3">
                    <Input 
                        type="number" 
                        min="0" 
                        max={Math.min(selectedCustomerObj.loyalty_points, grandTotal)} 
                        value={redeemPoints || ""} 
                        onChange={(e) => {
                            const val = Number(e.target.value);
                            setRedeemPoints(Math.min(val, selectedCustomerObj.loyalty_points, grandTotal));
                        }} 
                        placeholder="Points to use"
                        className="h-11 bg-white border-amber-200 focus-visible:ring-amber-500 font-bold text-amber-800 rounded-xl no-spinner"
                    />
                    <span className="text-sm font-bold text-amber-700 whitespace-nowrap flex-1">= ৳ Discount</span>
                </div>
            </div>
          )}

          <div className="bg-gradient-to-b from-indigo-50/50 to-white backdrop-blur-xl p-6 rounded-3xl shadow-lg border border-indigo-100 space-y-5">
            <h3 className="font-extrabold text-lg text-indigo-900 border-b border-indigo-100 pb-3 flex items-center gap-2">
                <Calculator className="text-indigo-500" size={20}/> Calculation
            </h3>
            
            {/*  FIXED: Subtotal alignment and spacing */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm font-bold text-slate-600">
                <span>Gross Subtotal:</span>
                <span>৳ {grossSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-slate-600">
                <span>Item Discounts:</span>
                <span className="text-rose-500">- ৳ {itemDiscounts.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              {autoGroupDiscountAmount > 0 && (
                <div className="flex justify-between items-center text-sm font-bold text-emerald-600">
                    <span>Group Discount ({groupDiscountPercent}%):</span>
                    <span>- ৳ {autoGroupDiscountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div className="grid gap-1.5">
                <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider">Extra Discount</Label>
                <Input type="number" min="0" step="0.01" name="discount_amount" value={formData.discount_amount} onChange={handleInputChange} className="h-10 bg-white border-slate-200 shadow-inner no-spinner" />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider">Tax / VAT</Label>
                <Input type="number" min="0" step="0.01" name="tax_amount" value={formData.tax_amount} onChange={handleInputChange} className="h-10 bg-white border-slate-200 shadow-inner no-spinner" />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider">Shipping/Pack</Label>
                <Input type="number" min="0" step="0.01" name="shipping_cost" value={formData.shipping_cost} onChange={handleInputChange} className="h-10 bg-white border-slate-200 shadow-inner no-spinner" />
              </div>
              
              {/*  Dynamic Dropdown Here */}
              <div className="grid gap-1.5">
                <Label className="text-xs text-slate-500 font-bold uppercase tracking-wider">Pay Method</Label>
                <select name="payment_method" value={formData.payment_method} onChange={handleInputChange} className="h-10 px-3 rounded-lg bg-white border border-slate-200 shadow-inner text-sm">
                  {paymentMethods.length === 0 && <option value="">No Active Methods...</option>}
                  {paymentMethods.map(pm => (
                      <option key={pm.id} value={pm.id}>{pm.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center text-2xl font-black text-indigo-900 py-4 border-y-2 border-indigo-100 my-4 bg-indigo-50/30 px-4 rounded-xl">
              <span>Total Payable:</span>
              <span>৳ {finalPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>

            <div className="grid gap-2">
              <Label className="font-extrabold text-emerald-700 uppercase tracking-widest text-xs">Amount Received (৳)</Label>
              <Input 
                type="number" 
                min="0" 
                step="0.01" 
                name="paid_amount" 
                value={formData.paid_amount} 
                onChange={handleInputChange} 
                className="h-14 bg-emerald-50 border-2 border-emerald-400 text-2xl font-black text-emerald-700 focus:ring-emerald-500 text-center rounded-xl shadow-inner no-spinner" 
              />
            </div>

            <div className="flex justify-between items-center text-sm font-black text-rose-600 px-2 pt-2">
              <span>Customer Due:</span>
              <span>৳ {Math.max(dueAmount, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            {dueAmount < 0 && (
                <div className="flex justify-between items-center text-sm font-black text-amber-600 px-2 pt-1">
                  <span>Return Change:</span>
                  <span>৳ {Math.abs(dueAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
            )}

            <Button type="submit" disabled={isSaving || cartItems.length === 0} className="w-full h-14 text-lg rounded-xl bg-slate-900 hover:bg-black text-white shadow-2xl mt-6 transition-all hover:scale-[1.02]">
              {isSaving ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <><Save className="mr-2 h-6 w-6" /> Complete Sale</>}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}