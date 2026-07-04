import { useState, useEffect, useMemo, useRef } from "react"
import { useSearchParams } from "react-router-dom"
import axios from "axios"
import { toast } from "sonner"
import { 
  Search, UserPlus, ShoppingCart, Trash2, Plus, Minus, 
  CreditCard, Banknote, Smartphone, PauseCircle, Loader2, Image as ImageIcon, PackageOpen, ChevronDown, Building, Wallet
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"

export default function POSTerminal() {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  //  Dynamic Payment Methods State
  const [activePaymentMethods, setActivePaymentMethods] = useState<any[]>([])

  // POS State
  const [cart, setCart] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState("")
  
  // Customer Searchable Dropdown State
  const [selectedCustomer, setSelectedCustomer] = useState<number | null>(null)
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false)
  const [customerSearchQuery, setCustomerSearchQuery] = useState("")
  
  // Calculation States
  const [discountType, setDiscountType] = useState<'fixed' | 'percent'>('fixed')
  const [discountValue, setDiscountValue] = useState<number>(0)
  const [taxRate, setTaxRate] = useState<number>(0)
  
  // Loyalty Points State
  const [redeemedPoints, setRedeemedPoints] = useState<number>(0)

  // Payment Modal State
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  //  Changed paymentMethod to string to accept dynamic IDs
  const [paymentMethod, setPaymentMethod] = useState<string>("")
  const [paidAmount, setPaidAmount] = useState<number | string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Hold Order States
  const [isHoldNoteOpen, setIsHoldNoteOpen] = useState(false)
  const [holdNote, setHoldNote] = useState("")
  const [isHolding, setIsHolding] = useState(false)

  const [searchParams, setSearchParams] = useSearchParams()
  const dropdownRef = useRef<HTMLDivElement>(null)
  const isRecallProcessed = useRef(false)
  
  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const getImageUrl = (imagePath: string) => {
    if (!imagePath) return null;

    if (imagePath.startsWith('http')) return imagePath;
    const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    
    // Base URL 
    const tenantId = localStorage.getItem('tenant_id');
    const baseUrl = tenantId 
        ? `http://${tenantId}.erp-backend.test`  // Tenant
        : 'http://erp-backend.test';             // SaaS Admin
    
    return `${baseUrl}${cleanPath}`;
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        //  Added Payment Methods API Call to Promise.all
        const [prodRes, catRes, custRes, varRes, pmRes] = await Promise.all([
            axios.get(`products?per_page=500`, getAuthHeaders()), 
            axios.get(`categories`, getAuthHeaders()),
            axios.get(`customers?per_page=500`, getAuthHeaders()),
            axios.get(`variants?per_page=1000`, getAuthHeaders()).catch(() => ({ data: { data: [] } })),
            axios.get(`/settings/payment-methods`, getAuthHeaders()).catch(() => ({ data: { data: [] } }))
          ])
        
        //  Process Payment Methods
        const pms = pmRes.data?.data || []
        const activePms = pms.filter((p: any) => p.is_active === 1 || p.is_active === true)
        setActivePaymentMethods(activePms)
        if (activePms.length > 0) setPaymentMethod(activePms[0].id)

        const rawProducts = prodRes.data.products?.data || prodRes.data.data?.data || prodRes.data.data || []
        const rawVariants = varRes.data.variants?.data || varRes.data.data?.data || varRes.data.data || varRes.data || []

        const sellableItems: any[] = []

        rawProducts.forEach((prod: any) => {
          const pVars = prod.variants || rawVariants.filter((v: any) => v.product_id === prod.id) || []
          
          if (pVars.length > 0) {
            pVars.forEach((v: any) => {
              sellableItems.push({
                ...prod, 
                unique_id: `v_${v.id}`, 
                product_id: prod.id,
                variant_id: v.id,
                name: `${prod.name} (${v.name || v.variant_name || 'Variant'})`,
                selling_price: Number(v.selling_price) || Number(prod.selling_price),
                cost_price: Number(v.cost_price) || Number(prod.cost_price),
                stock_qty: Number(v.stock_qty),
                barcode: v.barcode || prod.barcode,
                image: getImageUrl(v.image || prod.featured_image || prod.image)
              })
            })
          } else {
            sellableItems.push({
              ...prod,
              unique_id: `p_${prod.id}`,
              product_id: prod.id,
              variant_id: null,
              stock_qty: Number(prod.stock_qty),
              selling_price: Number(prod.selling_price),
              image: getImageUrl(prod.featured_image || prod.image)
            })
          }
        })

        setProducts(sellableItems)
        setCategories(catRes.data.data || [])
        setCustomers(custRes.data.customers?.data || custRes.data.data?.data || custRes.data.data || [])

        const recallId = searchParams.get('recall_id')
        
        if (recallId && !isRecallProcessed.current) {
            isRecallProcessed.current = true; 
            
            try {
                const draftRes = await axios.get(`held-orders/${recallId}`, getAuthHeaders())
                const draftData = draftRes.data.data
                
                const loadedCart = draftData.items.map((dItem: any) => {
                    const unique_id = dItem.variant_id ? `v_${dItem.variant_id}` : `p_${dItem.product_id}`
                    const refItem = sellableItems.find(si => si.unique_id === unique_id)

                    return {
                        unique_id: unique_id,
                        product_id: dItem.product_id,
                        variant_id: dItem.variant_id,
                        name: refItem ? refItem.name : `Product ID: ${dItem.product_id}`,
                        unit_price: Number(dItem.unit_price),
                        cost_price: refItem ? refItem.cost_price : 0,
                        quantity: Number(dItem.quantity),
                        stock_qty: refItem ? refItem.stock_qty : 999,
                        image: refItem ? refItem.image : null
                    }
                })

                setCart(loadedCart)
                if (draftData.customer_id) setSelectedCustomer(draftData.customer_id)

                await axios.delete(`held-orders/${recallId}`, getAuthHeaders())
                
                toast.success("Draft Order loaded into terminal!")
                
                searchParams.delete('recall_id')
                setSearchParams(searchParams, { replace: true })
            } catch (err: any) {
                if (err.response?.status !== 404) {
                    toast.error("Failed to load the draft order.")
                }
            }
        }

      } catch (error) {
        toast.error("Failed to load POS data")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [searchParams])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCustomerDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      (selectedCategory === 'all' || p.category_id === selectedCategory) &&
      (p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.barcode?.includes(searchQuery))
    )
  }, [products, selectedCategory, searchQuery])

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => 
      c.name.toLowerCase().includes(customerSearchQuery.toLowerCase()) || 
      (c.phone && c.phone.includes(customerSearchQuery))
    )
  }, [customers, customerSearchQuery])

  const selectedCustomerObj = customers.find(c => c.id === selectedCustomer)

  useEffect(() => {
    if (selectedCustomerObj) {
      if (selectedCustomerObj.group && Number(selectedCustomerObj.group.discount) > 0) {
        setDiscountType('percent');
        setDiscountValue(Number(selectedCustomerObj.group.discount));
        toast.success(`Applied ${selectedCustomerObj.group.name} discount (${selectedCustomerObj.group.discount}%)`);
      } else {
        setDiscountType('fixed');
        setDiscountValue(0);
      }
    } else {
      setDiscountType('fixed');
      setDiscountValue(0);
    }
    setRedeemedPoints(0);
  }, [selectedCustomer])

  const addToCart = (itemData: any) => {
    if (itemData.stock_qty <= 0) return toast.error("Product is out of stock!")
    
    const existing = cart.find(item => item.unique_id === itemData.unique_id)
    if (existing) {
      if (existing.quantity >= itemData.stock_qty) return toast.error("Maximum stock limit reached!")
      setCart(cart.map(item => item.unique_id === itemData.unique_id ? { ...item, quantity: item.quantity + 1 } : item))
    } else {
      setCart([...cart, { 
        unique_id: itemData.unique_id,
        product_id: itemData.product_id, 
        variant_id: itemData.variant_id,
        name: itemData.name, 
        unit_price: itemData.selling_price, 
        cost_price: itemData.cost_price, 
        quantity: 1,
        stock_qty: itemData.stock_qty,
        image: itemData.image
      }])
    }
  }

  const updateQty = (unique_id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.unique_id === unique_id) {
        const newQty = item.quantity + delta
        if (newQty > item.stock_qty) { toast.error("Stock limit reached"); return item; }
        return newQty > 0 ? { ...item, quantity: newQty } : item
      }
      return item
    }))
  }

  const removeFromCart = (unique_id: string) => setCart(cart.filter(item => item.unique_id !== unique_id))

  // UPDATED CALCULATION LOGIC
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0)
  const cartDiscountAmount = discountType === 'percent' ? (cartSubtotal * (discountValue / 100)) : discountValue
  const taxableAmount = cartSubtotal - cartDiscountAmount
  const taxAmount = taxableAmount * (taxRate / 100)
  
  const totalBeforePoints = taxableAmount + taxAmount
  const grandTotal = totalBeforePoints - (redeemedPoints || 0)
  
  const numericPaidAmount = Number(paidAmount) || 0
  const changeAmount = numericPaidAmount > grandTotal ? numericPaidAmount - grandTotal : 0
  const dueAmount = numericPaidAmount < grandTotal ? grandTotal - numericPaidAmount : 0

  // FIXED Point Redeem Handler
  const handlePointRedeem = (val: string) => {
    if (val === "") {
        if (Number(paidAmount) === grandTotal) setPaidAmount(totalBeforePoints);
        setRedeemedPoints(0);
        return;
    }
    
    const numericVal = Number(val);
    const maxPoints = selectedCustomerObj?.loyalty_points || 0;
    const maxApplicable = Math.floor(totalBeforePoints);
    const validPoints = Math.max(0, Math.min(numericVal, maxPoints, maxApplicable));

    if (Number(paidAmount) === grandTotal || paidAmount === "") {
        setPaidAmount(totalBeforePoints - validPoints);
    }

    setRedeemedPoints(validPoints);
  }

  const handleHoldOrder = async () => {
      if (cart.length === 0) return toast.error("Cart is empty!")
      
      setIsHolding(true)
      try {
          const payload = {
              customer_id: selectedCustomer,
              note: holdNote || `Parked Sale (${new Date().toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit'})})`,
              subtotal: cartSubtotal,
              items: cart.map(item => ({
                  product_id: item.product_id,
                  variant_id: item.variant_id,
                  quantity: item.quantity,
                  unit_price: item.unit_price,
                  discount: 0
              }))
          }

          await axios.post(`held-orders`, payload, getAuthHeaders())
          toast.success("Order parked successfully!")
          
          setCart([])
          setSelectedCustomer(null)
          setDiscountValue(0)
          setTaxRate(0)
          setIsHoldNoteOpen(false)
          setHoldNote("")
      } catch (error) {
          toast.error("Failed to hold the order.")
      } finally {
          setIsHolding(false)
      }
  }

  const handleCheckout = async () => {
    if (cart.length === 0) return toast.error("Cart is empty!")
    if (numericPaidAmount < grandTotal && !selectedCustomer) return toast.error("Select a customer for due sales!")

    setIsSubmitting(true)
    const payload = {
      customer_id: selectedCustomer,
      sale_date: new Date().toISOString().split('T')[0],
      items: cart.map(item => ({
          product_id: item.product_id,
          variant_id: item.variant_id, 
          name: item.name,
          quantity: item.quantity,
          unit_price: item.unit_price,
          cost_price: item.cost_price
      })),
      subtotal: cartSubtotal,
      discount_amount: cartDiscountAmount + (redeemedPoints || 0), 
      tax_amount: taxAmount,
      used_points: redeemedPoints || 0,
      total_amount: grandTotal,
      paid_amount: numericPaidAmount,
      due_amount: dueAmount,
      payment_method: paymentMethod, //  Now uses Dynamic Method ID
      status: 'completed',
      payment_status: dueAmount === 0 ? 'paid' : (numericPaidAmount > 0 ? 'partial' : 'unpaid'),
      note: "POS Sale"
    }

    try {
      const res = await axios.post(`/sales`, payload, getAuthHeaders())
      if (res.data.success) {
        toast.success("Sale completed successfully!")
        setCart([]); setPaidAmount(""); setDiscountValue(0); setIsPaymentOpen(false); setSelectedCustomer(null); setCustomerSearchQuery(""); setRedeemedPoints(0);
      }
    } catch (error: any) {
      if (!error.response || error.code === 'ERR_NETWORK') {
         const offlineSales = JSON.parse(localStorage.getItem('offline_sales') || '[]');
         const offlinePayload = { ...payload, offline_id: `OFF-${Date.now()}`, saved_at: new Date().toISOString() };
         
         offlineSales.push(offlinePayload);
         localStorage.setItem('offline_sales', JSON.stringify(offlineSales));
         
         toast.warning("Network Error! Sale saved offline. Please sync later.");
         setCart([]); setPaidAmount(""); setDiscountValue(0); setIsPaymentOpen(false); setSelectedCustomer(null); setRedeemedPoints(0);
      } else {
         toast.error(error.response?.data?.message || "Checkout failed! Ensure Cash Register is open.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  //  Dynamic Icons and Colors for Payment Buttons
  const getPaymentIcon = (type: string) => {
    switch(type) {
        case 'cash': return <Banknote size={24} strokeWidth={2.5} />
        case 'mobile': return <Smartphone size={24} strokeWidth={2.5} />
        case 'bank': return <Building size={24} strokeWidth={2.5} />
        case 'card': return <CreditCard size={24} strokeWidth={2.5} />
        default: return <Wallet size={24} strokeWidth={2.5} />
    }
  }

  const getPaymentColor = (type: string, isSelected: boolean) => {
    if (!isSelected) return 'text-slate-500 border-slate-200 hover:bg-slate-50 bg-white'
    switch(type) {
        case 'cash': return 'bg-emerald-500 hover:bg-emerald-600 text-white border-0 shadow-lg shadow-emerald-200 scale-105'
        case 'card': return 'bg-blue-500 hover:bg-blue-600 text-white border-0 shadow-lg shadow-blue-200 scale-105'
        case 'mobile': return 'bg-purple-500 hover:bg-purple-600 text-white border-0 shadow-lg shadow-purple-200 scale-105'
        case 'bank': return 'bg-amber-500 hover:bg-amber-600 text-white border-0 shadow-lg shadow-amber-200 scale-105'
        default: return 'bg-indigo-500 hover:bg-indigo-600 text-white border-0 shadow-lg shadow-indigo-200 scale-105'
    }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-indigo-600"/></div>

  return (
    <div className="h-[calc(100vh-2rem)] flex gap-4 -m-4 bg-[#f3f4f6]">
      
      {/* LEFT PANEL: Products & Categories */}
      <div className="flex-1 flex flex-col bg-white rounded-tr-[2rem] shadow-sm border-r border-slate-200 overflow-hidden">
        
        {/* Top Search Bar */}
        <div className="p-4 border-b border-slate-100 flex gap-3 bg-white z-10 shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
            <Input placeholder="Scan barcode or search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-12 h-14 rounded-2xl bg-slate-50 border-slate-200 text-lg shadow-inner focus-visible:ring-indigo-500 font-medium" autoFocus />
          </div>
        </div>

        {/* Category Pills */}
        <div className="px-4 py-3 border-b border-slate-100 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-hide bg-slate-50/80">
          <Button variant={selectedCategory === 'all' ? 'default' : 'outline'} onClick={() => setSelectedCategory('all')} className={`rounded-xl h-10 px-5 font-bold transition-all ${selectedCategory === 'all' ? 'bg-indigo-600 hover:bg-indigo-700 shadow-md text-white border-none' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}>All Items</Button>
          {categories.map(cat => (
            <Button key={cat.id} variant={selectedCategory === cat.id ? 'default' : 'outline'} onClick={() => setSelectedCategory(cat.id)} className={`rounded-xl h-10 px-5 font-bold transition-all ${selectedCategory === cat.id ? 'bg-indigo-600 hover:bg-indigo-700 shadow-md text-white border-none' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}>{cat.name}</Button>
          ))}
        </div>

        {/* Product Grid with Images */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map(prod => (
              <div 
                key={prod.unique_id} 
                onClick={() => addToCart(prod)} 
                className={`group bg-white rounded-[1.5rem] border overflow-hidden transition-all duration-200 cursor-pointer flex flex-col ${prod.stock_qty > 0 ? 'border-slate-200 hover:border-indigo-400 hover:shadow-xl hover:-translate-y-1 active:scale-95' : 'border-rose-100 opacity-60 grayscale'}`}
              >
                <div className="h-32 w-full bg-slate-100 flex items-center justify-center overflow-hidden relative">
                  {prod.image ? (
                    <img 
                      src={prod.image} 
                      alt={prod.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
                      onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} 
                    />
                  ) : null}
                  
                  <div className={`flex flex-col items-center text-slate-300 ${prod.image ? 'hidden' : ''}`}>
                    <ImageIcon size={40} className="mb-1 opacity-50" />
                  </div>
                  
                  <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider backdrop-blur-md shadow-sm ${prod.stock_qty > 0 ? 'bg-white/90 text-emerald-700' : 'bg-rose-500/90 text-white'}`}>
                    {prod.stock_qty > 0 ? `${Number(prod.stock_qty)} In Stock` : 'Out of Stock'}
                  </div>
                </div>
                
                <div className="p-4 flex flex-col justify-between flex-1">
                  <h3 className="font-bold text-slate-800 line-clamp-2 text-sm leading-snug group-hover:text-indigo-700 transition-colors">{prod.name}</h3>
                  <div className="font-black text-lg text-indigo-600 mt-3 flex items-center justify-between">
                    <span>৳ {Number(prod.selling_price).toLocaleString('en-IN')}</span>
                    <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Plus size={16} strokeWidth={3} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filteredProducts.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <PackageOpen size={64} className="mb-4 opacity-20" />
              <p className="font-bold text-xl text-slate-500">No products found</p>
              <p className="text-sm">Try scanning a different barcode</p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Dynamic Cart & Checkout */}
      <div className="w-[420px] xl:w-[480px] bg-white rounded-tl-[2rem] shadow-[-10px_0_20px_-5px_rgba(0,0,0,0.05)] flex flex-col border-l border-slate-200 shrink-0 z-20">
        
        {/* Customer Search + Select Dropdown */}
        <div className="p-5 border-b border-slate-100 bg-white rounded-tl-[2rem] z-30" ref={dropdownRef}>
          <div className="flex items-center gap-3 relative">
            <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                <UserPlus size={20} />
            </div>
            
            <div className="relative flex-1">
                <div 
                    onClick={() => setIsCustomerDropdownOpen(!isCustomerDropdownOpen)}
                    className="h-12 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 flex items-center justify-between cursor-pointer hover:bg-slate-100 transition-colors shadow-sm"
                >
                    <div className="flex flex-col justify-center">
                        <span className="font-bold text-slate-700 text-sm">
                            {selectedCustomerObj ? selectedCustomerObj.name : 'Walk-in Customer (Guest)'}
                        </span>
                        {selectedCustomerObj?.phone && <span className="text-xs text-slate-500">{selectedCustomerObj.phone}</span>}
                    </div>
                    <ChevronDown size={18} className={`text-slate-400 transition-transform ${isCustomerDropdownOpen ? 'rotate-180' : ''}`} />
                </div>

                {isCustomerDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden z-50">
                        <div className="p-3 border-b border-slate-100 bg-slate-50/50">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input 
                                    autoFocus
                                    placeholder="Search name or phone..." 
                                    value={customerSearchQuery}
                                    onChange={(e) => setCustomerSearchQuery(e.target.value)}
                                    className="h-10 pl-9 bg-white border-slate-200 rounded-xl"
                                />
                            </div>
                        </div>
                        <div className="max-h-[250px] overflow-y-auto p-2 space-y-1">
                            <div 
                                className={`p-3 rounded-xl cursor-pointer flex items-center transition-colors ${selectedCustomer === null ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-100 text-slate-700'}`}
                                onClick={() => { setSelectedCustomer(null); setIsCustomerDropdownOpen(false); setCustomerSearchQuery(""); }}
                            >
                                <span className="font-bold">Walk-in Customer (Guest)</span>
                            </div>
                            {filteredCustomers.length === 0 ? (
                                <div className="p-4 text-center text-sm text-slate-400">No customers found</div>
                            ) : (
                                filteredCustomers.map(c => (
                                    <div 
                                        key={c.id} 
                                        className={`p-3 rounded-xl cursor-pointer transition-colors ${selectedCustomer === c.id ? 'bg-indigo-50' : 'hover:bg-slate-100'}`}
                                        onClick={() => { setSelectedCustomer(c.id); setIsCustomerDropdownOpen(false); setCustomerSearchQuery(""); }}
                                    >
                                        <p className={`font-bold ${selectedCustomer === c.id ? 'text-indigo-700' : 'text-slate-800'}`}>{c.name}</p>
                                        <div className="flex gap-2 mt-0.5">
                                            {c.phone && <p className="text-xs text-slate-500">{c.phone}</p>}
                                            {c.group && <span className="text-[10px] bg-indigo-100 text-indigo-600 px-1.5 rounded">{c.group.name}</span>}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
          </div>
        </div>

        {/* Cart Items Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50 z-0">
          {cart.length === 0 ? (
             <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4">
                <div className="p-6 bg-slate-100 rounded-full"><ShoppingCart size={48} className="text-slate-400" /></div>
                <p className="font-bold text-lg text-slate-500">Your cart is empty</p>
             </div>
          ) : (
            <div className="space-y-3">
              {cart.map(item => (
                <div key={item.unique_id} className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex gap-3 relative group transition-all hover:border-indigo-200">
                  <div className="h-16 w-16 bg-slate-100 rounded-xl overflow-hidden shrink-0 flex items-center justify-center">
                    {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }}/> : null}
                    <ImageIcon size={20} className={`text-slate-400 ${item.image ? 'hidden' : ''}`} />
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <div className="flex justify-between items-start pr-6">
                        <span className="font-bold text-slate-800 text-sm leading-tight line-clamp-2">{item.name}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                        <span className="font-black text-indigo-600 text-base">৳ {(item.unit_price * item.quantity).toLocaleString('en-IN')}</span>
                        
                        <div className="flex items-center bg-slate-100 rounded-lg p-0.5 shadow-inner">
                        <button onClick={() => updateQty(item.unique_id, -1)} className="w-7 h-7 flex justify-center items-center rounded-md bg-white text-slate-600 shadow-sm hover:bg-slate-50 active:scale-95 transition-all"><Minus size={14} strokeWidth={3}/></button>
                        <span className="w-8 text-center font-bold text-sm text-slate-800">{item.quantity}</span>
                        <button onClick={() => updateQty(item.unique_id, 1)} className="w-7 h-7 flex justify-center items-center rounded-md bg-white text-slate-600 shadow-sm hover:bg-slate-50 active:scale-95 transition-all"><Plus size={14} strokeWidth={3}/></button>
                        </div>
                    </div>
                  </div>
                  <button onClick={() => removeFromCart(item.unique_id)} className="absolute top-3 right-3 text-rose-400 bg-rose-50 p-1.5 rounded-md hover:bg-rose-100 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} strokeWidth={3}/></button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Calculation & Action Area */}
        <div className="bg-white border-t border-slate-200 p-5 space-y-4 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.03)] z-10">
          
          <div className="flex justify-between items-center text-slate-600 font-bold text-sm">
            <span>Subtotal <span className="bg-slate-100 px-2 py-0.5 rounded-md text-xs ml-1">{cart.reduce((a,b)=>a+b.quantity,0)} items</span></span>
            <span className="text-base text-slate-800">৳ {cartSubtotal.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
          </div>
          
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-600 font-bold text-sm">Discount</span>
            <div className="flex gap-1 w-36 bg-slate-50 p-1 rounded-xl border border-slate-200 focus-within:border-indigo-500 focus-within:ring-2 ring-indigo-100 transition-all">
              <Input type="number" min="0" value={discountValue || ""} onChange={(e) => setDiscountValue(Number(e.target.value))} className="h-8 border-none bg-transparent text-right font-black text-slate-800 focus-visible:ring-0 px-2" placeholder="0" />
              <select value={discountType} onChange={(e: any) => setDiscountType(e.target.value)} className="h-8 bg-white border border-slate-200 rounded-lg text-xs font-black px-1.5 outline-none text-slate-600 cursor-pointer shadow-sm">
                <option value="fixed">৳</option><option value="percent">%</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-600 font-bold text-sm">Tax / VAT (%)</span>
            <Input type="number" min="0" max="100" value={taxRate || ""} onChange={(e) => setTaxRate(Number(e.target.value))} className="h-10 w-24 text-center font-black text-slate-800 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-indigo-500" placeholder="0" />
          </div>

          <div className="pt-4 border-t border-slate-200 border-dashed flex justify-between items-end">
            <span className="text-lg font-black text-slate-800 uppercase tracking-widest">Total</span>
            <span className="text-4xl font-black text-indigo-600 tracking-tighter">৳ {grandTotal.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
          </div>

          <div className="grid grid-cols-5 gap-3 pt-3">
            <Button disabled={cart.length === 0} onClick={() => setIsHoldNoteOpen(true)} variant="outline" className="col-span-2 h-14 rounded-2xl font-black text-amber-600 border-amber-200 hover:bg-amber-50 hover:text-amber-700 shadow-sm transition-all active:scale-95 bg-white">
                <PauseCircle className="mr-2 h-5 w-5"/> Hold Order
            </Button>
            <Button onClick={() => { setPaidAmount(grandTotal); setIsPaymentOpen(true); }} disabled={cart.length === 0} className="col-span-3 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-black text-lg text-white shadow-xl shadow-indigo-200 transition-all active:scale-95">
                Pay Now
            </Button>
          </div>
        </div>

      </div>

      {/* Hold Order Modal */}
      <Dialog open={isHoldNoteOpen} onOpenChange={setIsHoldNoteOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-[2rem] p-6 border-0 shadow-2xl bg-white">
            <DialogHeader>
                <DialogTitle className="text-2xl font-black text-slate-800">Park Sale / Hold</DialogTitle>
                <DialogDescription className="font-semibold text-slate-500">
                    Add a note to easily identify this order later.
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <Input 
                    autoFocus 
                    placeholder="e.g., Table 5, Customer at ATM..." 
                    value={holdNote} 
                    onChange={(e) => setHoldNote(e.target.value)} 
                    className="h-14 text-lg font-bold rounded-2xl bg-slate-50 border-slate-200 focus-visible:ring-indigo-500" 
                />
            </div>
            <Button disabled={isHolding} onClick={handleHoldOrder} className="w-full h-14 rounded-2xl bg-amber-500 hover:bg-amber-600 font-black text-lg text-white shadow-xl shadow-amber-200 transition-all active:scale-95">
                {isHolding ? <Loader2 className="animate-spin h-6 w-6"/> : "Save & Hold Order"}
            </Button>
        </DialogContent>
      </Dialog>

      {/* Payment Modal */}
      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-[2rem] p-0 overflow-hidden border-0 shadow-2xl bg-white">
          <div className="bg-slate-800 p-8 text-center text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 z-0"></div>
            
            {/* Shows old price slashed if points are redeemed! */}
            {redeemedPoints > 0 && (
                <div className="relative z-10 text-emerald-400 font-bold mb-1 line-through opacity-70">
                    ৳ {totalBeforePoints.toLocaleString('en-IN', {minimumFractionDigits: 2})}
                </div>
            )}
            <span className="relative z-10 text-slate-300 font-bold uppercase tracking-widest text-xs block mb-2">Amount to Pay</span>
            <span className="relative z-10 text-5xl font-black tracking-tighter">৳ {grandTotal.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
          </div>
          
          <div className="p-6 space-y-6">
            
            {/* Loyalty Points Redeem Section */}
            {selectedCustomerObj && Number(selectedCustomerObj.loyalty_points) > 0 && (
               <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
                  <div className="flex justify-between items-center mb-3">
                     <span className="text-sm font-black text-amber-800">Loyalty Points: {selectedCustomerObj.loyalty_points}</span>
                     <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-1 rounded-md">1 Point = ৳1</span>
                  </div>
                  <div className="flex gap-2 items-center">
                     <Input
                        type="number"
                        min="0"
                        value={redeemedPoints || ""}
                        onChange={(e) => handlePointRedeem(e.target.value)}
                        placeholder="Enter points"
                        className="h-10 bg-white border-amber-300 focus-visible:ring-amber-500 font-bold text-amber-900"
                     />
                     <Button type="button" onClick={() => handlePointRedeem(String(selectedCustomerObj.loyalty_points))} className="bg-amber-500 hover:bg-amber-600 text-white font-bold h-10 px-4 rounded-xl">Max</Button>
                  </div>
                  {redeemedPoints > 0 && <p className="text-xs font-bold text-emerald-600 mt-2">- ৳{redeemedPoints.toLocaleString('en-IN')} discount applied to total bill.</p>}
               </div>
            )}

            {/*  Dynamic Payment Methods Injection */}
            <div>
              <label className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3 block text-center">Select Payment Method</label>
              <div className={`grid grid-cols-3 gap-3`}>
                {activePaymentMethods.map(pm => (
                  <Button 
                    key={pm.id} 
                    type="button" 
                    variant={paymentMethod === pm.id ? 'default' : 'outline'} 
                    onClick={() => setPaymentMethod(pm.id)} 
                    className={`h-20 flex-col gap-1.5 rounded-2xl transition-all ${getPaymentColor(pm.type, paymentMethod === pm.id)}`}
                  >
                    {getPaymentIcon(pm.type)} 
                    <span className="font-bold text-xs truncate w-full px-1">{pm.name}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2 block text-center">Amount Received from Customer</label>
              <Input type="number" autoFocus value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} className="h-16 text-center text-3xl font-black rounded-2xl bg-slate-50 border-2 border-slate-200 focus-visible:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-100 transition-all text-slate-800" />
            </div>

            <div className={`p-4 rounded-2xl border-2 flex justify-between items-center transition-colors ${changeAmount > 0 ? 'bg-emerald-50 border-emerald-200' : (dueAmount > 0 ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-100')}`}>
              <span className={`font-bold uppercase tracking-wider text-xs ${changeAmount > 0 ? 'text-emerald-700' : (dueAmount > 0 ? 'text-rose-700' : 'text-slate-500')}`}>
                {changeAmount > 0 ? 'Return Change' : 'Due Balance'}
              </span>
              <span className={`text-2xl font-black ${changeAmount > 0 ? 'text-emerald-600' : (dueAmount > 0 ? 'text-rose-600' : 'text-slate-800')}`}>
                ৳ {Math.max(changeAmount, dueAmount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
              </span>
            </div>

            <div className="pt-2">
                <Button disabled={isSubmitting || (numericPaidAmount < grandTotal && !selectedCustomer) || !paymentMethod} onClick={handleCheckout} className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 font-black text-lg text-white shadow-xl shadow-indigo-200 transition-all active:scale-95">
                {isSubmitting ? <Loader2 className="animate-spin h-6 w-6"/> : "Confirm Payment"}
                </Button>
                {numericPaidAmount < grandTotal && !selectedCustomer && <p className="text-center text-xs font-bold text-rose-500 mt-3 bg-rose-50 p-2 rounded-lg">Warning: Please select a customer for due/partial payment!</p>}
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  )
}