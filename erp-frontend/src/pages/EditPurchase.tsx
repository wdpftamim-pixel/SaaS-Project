import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ShoppingCart, Plus, Trash2, Save, Loader2, PackageSearch, Tag, Image as ImageIcon, UploadCloud, Layers, Settings2, ArrowLeft,ChevronDown, Check, Search} from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"

export default function EditPurchase() {
  const { id } = useParams() 
  const navigate = useNavigate()
  
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [initialLoading, setInitialLoading] = useState(true) // Page load loading
  const [isSaving, setIsSaving] = useState(false) // Form submit loading
  
  // Quick Add Product Dependencies
  const [categories, setCategories] = useState<any[]>([])
  const [units, setUnits] = useState<any[]>([])
  const [brands, setBrands] = useState<any[]>([])

  // Quick Add Product State
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false)
  const [isSavingProduct, setIsSavingProduct] = useState(false)
  const [newProductData, setNewProductData] = useState({
    name: "", category_id: "", brand_id: "", unit_id: "", 
    cost_price: "", selling_price: "", wholesale_price: "", stock_qty: "", 
    alert_qty: "10", expiry_date: "", sku: "", barcode: "", 
    description: "", note: "",
    has_variants: false, allow_negative_stock: false, track_serial: false, is_service: false
  })

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Form State
  const [formData, setFormData] = useState({
    supplier_id: "",
    purchase_date: "",
    reference_no: "",
    status: "received",
    note: "",
    discount_amount: 0,
    tax_amount: 0,
    shipping_cost: 0,
    other_charges: 0,
    paid_amount: 0,
  })

 // --- SMART SEARCH & SELECT STATE ---
  const [cartItems, setCartItems] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState("")
  const [selectedVariantId, setSelectedVariantId] = useState("") 
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [productSearchTerm, setProductSearchTerm] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)

 // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Filter products based on search term
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productSearchTerm.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(productSearchTerm.toLowerCase()))
  )

  const getAuthHeaders = (isMultipart = false) => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json", ...(isMultipart ? { "Content-Type": "multipart/form-data" } : {}) }
  })

  // --- Fetch Initial Data (Dependencies + Purchase Details) ---
  const loadData = async () => {
    try {
      const [suppRes, prodRes, catRes, unitRes, brandRes, purchaseRes] = await Promise.all([
        axios.get(`/suppliers?all=true`, getAuthHeaders()).catch(() => ({ data: {} })),
        axios.get(`/products?all=true`, getAuthHeaders()).catch(() => ({ data: {} })),
        axios.get(`/categories?all=true`, getAuthHeaders()).catch(() => ({ data: {} })),
        axios.get(`/units?all=true`, getAuthHeaders()).catch(() => ({ data: {} })),
        axios.get(`/brands?all=true`, getAuthHeaders()).catch(() => ({ data: {} })),
        axios.get(`/purchases/${id}`, getAuthHeaders()).catch(() => ({ data: {} }))
      ])
      
      const loadedProducts = prodRes.data?.data || prodRes.data?.products?.data || [];
      setSuppliers(suppRes.data?.data || suppRes.data?.suppliers?.data || [])
      setProducts(loadedProducts)
      setCategories(catRes.data?.data || catRes.data?.categories?.data || [])
      setUnits(unitRes.data?.data || [])
      setBrands(brandRes.data?.data || brandRes.data?.brands?.data || [])

      // Populate Form & Cart with Existing Purchase Data
      const purchase = purchaseRes.data?.data || purchaseRes.data;
      if (purchase) {
          setFormData({
              supplier_id: purchase.supplier_id?.toString() || "",
              purchase_date: purchase.purchase_date ? new Date(purchase.purchase_date).toISOString().split('T')[0] : "",
              reference_no: purchase.reference_no || "",
              status: purchase.status || "received",
              note: purchase.note || "",
              discount_amount: Number(purchase.discount_amount) || 0,
              tax_amount: Number(purchase.tax_amount) || 0,
              shipping_cost: Number(purchase.shipping_cost) || 0,
              other_charges: Number(purchase.other_charges) || 0,
              paid_amount: Number(purchase.paid_amount) || 0,
          });

          if (purchase.items && purchase.items.length > 0) {
              const mappedItems = purchase.items.map((item: any) => {
                  return {
                      product_id: item.product_id,
                      variant_id: item.variant_id,
                      name: item.product?.name || loadedProducts.find((p:any) => p.id === item.product_id)?.name || "Unknown Product",
                      quantity: Number(item.quantity),
                      unit_cost: Number(item.unit_cost),
                      discount: Number(item.discount || 0)
                  }
              });
              setCartItems(mappedItems);
          }
      } else {
          toast.error("Purchase order not found!");
          navigate('/purchase/orders');
      }

    } catch (error) {
      toast.error("Failed to load initial data.")
    } finally {
      setInitialLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id])

  // --- Quick Add Product Logic ---
  const handleProductInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;
    if (type === 'checkbox') {
        setNewProductData({ ...newProductData, [name]: checked });
    } else {
        setNewProductData({ ...newProductData, [name]: value });
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleQuickSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSavingProduct(true)
    
    const payload = new FormData()
    const dataToSubmit = { ...newProductData };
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

    try {
      const res = await axios.post(`/products`, payload, getAuthHeaders(true))
      if (res.data.success || res.data.message) {
        toast.success("Product created successfully!")
        setIsProductDialogOpen(false)
        
        // Reset state
        setNewProductData({
            name: "", category_id: "", brand_id: "", unit_id: "", cost_price: "", selling_price: "", wholesale_price: "", stock_qty: "", 
            alert_qty: "10", expiry_date: "", sku: "", barcode: "", description: "", note: "",
            has_variants: false, allow_negative_stock: false, track_serial: false, is_service: false
        })
        setImageFile(null)
        setPreviewUrl(null)
        if(fileInputRef.current) fileInputRef.current.value = ""
        
        // Refresh products list
        const prodRes = await axios.get(`/products?all=true`, getAuthHeaders())
        const latestProducts = prodRes.data?.data || prodRes.data?.products?.data || []
        setProducts(latestProducts)
        
        // Auto-select
        const newProduct = latestProducts.find((p: any) => p.name === newProductData.name)
        if(newProduct) setSelectedProduct(newProduct.id.toString())
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create product")
    } finally {
      setIsSavingProduct(false)
    }
  }

  // --- Purchase Update Logic ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAddProduct = () => {
    if (!selectedProduct) return
    const product = products.find(p => p.id.toString() === selectedProduct)
    if (!product) return

    let finalName = product.name
    let finalCost = Number(product.cost_price) || 0
    let variantId = null

    // Variant Logic
    if (product.has_variants) {
        if (!selectedVariantId) {
            toast.error("Please select a variant for this product.")
            return
        }
        const variant = product.variants?.find((v: any) => v.id.toString() === selectedVariantId)
        if (variant) {
            finalName = `${product.name} - ${variant.name}`
            finalCost = Number(variant.cost_price) || 0
            variantId = variant.id
        }
    }

    const existingItem = cartItems.find(item => item.product_id === product.id && item.variant_id === variantId)
    
    if (existingItem) {
      toast.warning("This item is already added! Adjust the quantity below.")
      return
    }

    setCartItems([...cartItems, {
      product_id: product.id,
      variant_id: variantId, 
      name: finalName,
      quantity: 1,
      unit_cost: finalCost,
      discount: 0
    }])
    
    setSelectedProduct("") 
    setSelectedVariantId("")
    setProductSearchTerm("")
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

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + ((item.quantity * item.unit_cost) - item.discount), 0)
  }

  const subtotal = calculateSubtotal()
  const totalAmount = (subtotal - Number(formData.discount_amount)) + Number(formData.tax_amount) + Number(formData.shipping_cost) + Number(formData.other_charges)
  const dueAmount = totalAmount - Number(formData.paid_amount)

  const handleUpdatePurchase = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.supplier_id) return toast.error("Please select a supplier")
    if (cartItems.length === 0) return toast.error("Please add at least one product")

    setIsSaving(true)
    const payload = { ...formData, items: cartItems }

    try {
      // NOTE: Using PUT request for update
      const res = await axios.put(`/purchases/${id}`, payload, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message || "Purchase updated successfully")
        navigate('/purchase/orders') 
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update purchase")
    } finally {
      setIsSaving(false)
    }
  }

  if (initialLoading) return <div className="flex justify-center items-center h-[80vh]"><Loader2 className="animate-spin text-indigo-600 h-10 w-10" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <ShoppingCart className="text-indigo-600" /> Edit Purchase Order
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Update products and details for PO: <span className="font-bold">{formData.reference_no}</span></p>
        </div>
        <Button variant="outline" onClick={() => navigate('/purchase/orders')} className="h-11 px-6 rounded-xl font-bold bg-white">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>
      </div>

      <form onSubmit={handleUpdatePurchase} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Product Selection & Cart */}
        <div className="lg:col-span-2 space-y-6">
          <div className=" relative z-50 bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-100">
            <Label className="text-slate-800 font-bold mb-3 block">Search & Add Products</Label>
            <div className="flex gap-3 items-start">
              
              {/* --- SMART SEARCH & SELECT IMPLEMENTATION --- */}
              <div className="relative flex-1 flex flex-col gap-2" ref={dropdownRef}>
                
                <div 
                    className="relative flex items-center w-full min-h-[48px] px-4 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-indigo-400 transition-colors"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                    <PackageSearch className="text-slate-400 h-5 w-5 mr-3 shrink-0" />
                    <span className={`flex-1 truncate font-medium ${selectedProduct ? 'text-slate-800' : 'text-slate-400'}`}>
                        {selectedProduct 
                            ? products.find(p => p.id.toString() === selectedProduct)?.name 
                            : "Search or select a product..."}
                    </span>
                    <ChevronDown className="text-slate-400 h-4 w-4 ml-2 shrink-0" />
                </div>

                {isDropdownOpen && (
                    <div className="absolute z-50 top-[52px] left-0 w-full bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                        {/* Search Input Box */}
                        <div className="p-2 border-b border-slate-100 bg-slate-50/50 sticky top-0">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input 
                                    type="text" 
                                    autoFocus
                                    placeholder="Type to search products..." 
                                    className="w-full h-10 pl-9 pr-4 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={productSearchTerm}
                                    onChange={(e) => setProductSearchTerm(e.target.value)}
                                    onClick={(e) => e.stopPropagation()} // Prevent closing when typing
                                />
                            </div>
                        </div>

                        {/* Options List */}
                        <div className="max-h-60 overflow-y-auto custom-scrollbar p-1">
                            {filteredProducts.length === 0 ? (
                                <div className="p-4 text-center text-sm text-slate-500">No products found matching "{productSearchTerm}"</div>
                            ) : (
                                filteredProducts.map((p) => (
                                    <div 
                                        key={p.id}
                                        onClick={() => {
                                            setSelectedProduct(p.id.toString())
                                            setSelectedVariantId("")
                                            setIsDropdownOpen(false)
                                            setProductSearchTerm("")
                                        }}
                                        className={`flex items-center justify-between p-3 cursor-pointer rounded-lg text-sm transition-colors ${selectedProduct === p.id.toString() ? 'bg-indigo-50 text-indigo-700 font-bold' : 'hover:bg-slate-100 text-slate-700 font-medium'}`}
                                    >
                                        <div className="flex flex-col">
                                            <span>{p.name}</span>
                                            {p.sku && <span className="text-[10px] text-slate-400 font-normal">SKU: {p.sku}</span>}
                                        </div>
                                        {selectedProduct === p.id.toString() && <Check className="h-4 w-4 text-indigo-600" />}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Dynamic Variant Dropdown (Only shows if selected product has variants) */}
                {products?.find(p => p.id.toString() === selectedProduct)?.has_variants && (
                  <div className="relative w-full sm:w-1/2 mt-2 animate-in fade-in slide-in-from-top-2">
                    <select 
                      value={selectedVariantId} 
                      onChange={(e) => setSelectedVariantId(e.target.value)} 
                      className="w-full h-11 px-4 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold focus:ring-indigo-600"
                    >
                      <option value="">-- Select Variant Required --</option>
                      {products?.find(p => p.id.toString() === selectedProduct)?.variants?.map((v: any) => (
                        <option key={v.id} value={v.id}>{v.name} (Cost: ৳{v.cost_price})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              {/* --- END SMART SEARCH & SELECT --- */}

              <Button type="button" onClick={handleAddProduct} className="h-12 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0 shadow-md">
                <Plus className="h-5 w-5 mr-1" /> Add Item
              </Button>
              
              {/* Quick Add Product Dialog */}
              <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
                <DialogTrigger asChild>
                    <Button type="button" variant="outline" className="h-12 px-4 rounded-xl border-indigo-200 text-indigo-600 hover:bg-indigo-50 shrink-0" title="Add New Product">
                        <Tag className="h-5 w-5" />
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-4xl bg-white/95 backdrop-blur-2xl rounded-3xl p-8 max-h-[90vh] overflow-y-auto custom-scrollbar">
                    <DialogHeader className="mb-4">
                        <DialogTitle className="text-2xl font-bold text-slate-800">Add New Product</DialogTitle>
                    </DialogHeader>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="space-y-5">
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

                            <div className="space-y-2">
                                <Label className="text-slate-700 font-bold">SKU (Optional)</Label>
                                <Input name="sku" value={newProductData.sku} onChange={handleProductInputChange} disabled={newProductData.has_variants} placeholder={newProductData.has_variants ? "Managed in Variants" : "Auto-generated if blank"} className="h-11 rounded-xl disabled:opacity-50" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-bold">Barcode</Label>
                                <Input name="barcode" value={newProductData.barcode} onChange={handleProductInputChange} disabled={newProductData.has_variants} placeholder={newProductData.has_variants ? "Managed in Variants" : "Scan or type..."} className="h-11 rounded-xl disabled:opacity-50" />
                            </div>
                        </div>

                        <div className="md:col-span-2 space-y-5">
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-bold">Product Name *</Label>
                                <Input name="name" value={newProductData.name} onChange={handleProductInputChange} required className="h-11 rounded-xl" placeholder="Enter product name" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-700 font-bold">Category *</Label>
                                    <select name="category_id" value={newProductData.category_id} onChange={handleProductInputChange} required className="h-11 px-3 w-full rounded-xl bg-white border border-slate-200">
                                        <option value="">-- Select Category --</option>
                                        {categories?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-700 font-bold">Brand</Label>
                                    <select name="brand_id" value={newProductData.brand_id} onChange={handleProductInputChange} className="h-11 px-3 w-full rounded-xl bg-white border border-slate-200">
                                        <option value="">-- Select Brand --</option>
                                        {brands?.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-700 font-bold">Unit *</Label>
                                <select name="unit_id" value={newProductData.unit_id} onChange={handleProductInputChange} required className="h-11 px-3 w-full rounded-xl bg-white border border-slate-200">
                                    <option value="">-- Select Unit --</option>
                                    {units?.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
                                </select>
                            </div>

                            <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-xl flex items-center gap-3">
                                <input type="checkbox" id="has_variants" name="has_variants" checked={newProductData.has_variants} onChange={handleProductInputChange} className="w-5 h-5 rounded border-slate-300 text-indigo-600" />
                                <div>
                                    <Label htmlFor="has_variants" className="text-slate-800 font-bold cursor-pointer">This product has variants</Label>
                                    <p className="text-xs text-slate-500">Check this if the product comes in different sizes, colors, etc.</p>
                                </div>
                            </div>

                            {newProductData.has_variants ? (
                                <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center">
                                    <Layers className="text-slate-400 mb-2" size={32} />
                                    <p className="text-sm font-bold text-slate-600">Pricing and Stock are managed via Variants</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-slate-700 font-bold">Cost Price *</Label>
                                        <Input type="number" step="0.01" name="cost_price" value={newProductData.cost_price} onChange={handleProductInputChange} required className="h-11 rounded-xl" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-700 font-bold">Selling Price *</Label>
                                        <Input type="number" step="0.01" name="selling_price" value={newProductData.selling_price} onChange={handleProductInputChange} required className="h-11 rounded-xl" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-700 font-bold">Wholesale Price (Opt)</Label>
                                        <Input type="number" step="0.01" name="wholesale_price" value={newProductData.wholesale_price} onChange={handleProductInputChange} className="h-11 rounded-xl" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-700 font-bold">Opening Stock *</Label>
                                        <Input type="number" step="0.01" name="stock_qty" value={newProductData.stock_qty} onChange={handleProductInputChange} required className="h-11 rounded-xl" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-700 font-bold">Alert Quantity</Label>
                                        <Input type="number" step="0.01" name="alert_qty" value={newProductData.alert_qty} onChange={handleProductInputChange} className="h-11 rounded-xl" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-slate-700 font-bold">Expiry Date (Opt)</Label>
                                        <Input type="date" name="expiry_date" value={newProductData.expiry_date} onChange={handleProductInputChange} className="h-11 rounded-xl" />
                                    </div>
                                </div>
                            )}

                            <div className="border border-slate-200 p-5 rounded-xl space-y-4">
                                <h4 className="flex items-center gap-2 text-sm font-bold text-slate-700"><Settings2 size={16}/> Advanced Settings</h4>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <input type="checkbox" id="allow_negative_stock" name="allow_negative_stock" checked={newProductData.allow_negative_stock} onChange={handleProductInputChange} className="w-4 h-4 rounded text-indigo-600" />
                                        <Label htmlFor="allow_negative_stock" className="text-sm cursor-pointer">Allow selling when out of stock</Label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input type="checkbox" id="track_serial" name="track_serial" checked={newProductData.track_serial} onChange={handleProductInputChange} className="w-4 h-4 rounded text-indigo-600" />
                                        <Label htmlFor="track_serial" className="text-sm cursor-pointer">Track Serial / IMEI Numbers</Label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input type="checkbox" id="is_service" name="is_service" checked={newProductData.is_service} onChange={handleProductInputChange} className="w-4 h-4 rounded text-indigo-600" />
                                        <Label htmlFor="is_service" className="text-sm cursor-pointer">This is a Service</Label>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-700 font-bold">Product Description</Label>
                                <textarea name="description" value={newProductData.description} onChange={handleProductInputChange} className="w-full min-h-[100px] p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-600 outline-none" placeholder="Write details here..."></textarea>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-700 font-bold">Internal Note</Label>
                                <Input name="note" value={newProductData.note} onChange={handleProductInputChange} className="h-11 rounded-xl" placeholder="e.g. Keep in cool place" />
                            </div>

                            <Button type="button" onClick={handleQuickSaveProduct} disabled={isSavingProduct || !newProductData.name || !newProductData.category_id || !newProductData.unit_id} className="w-full h-14 mt-4 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-lg shadow-lg">
                                {isSavingProduct ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : "Save Product"}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[300px]">
            <Table>
              <TableHeader className="bg-slate-100/50">
                <TableRow>
                  <TableHead className="font-bold">Product</TableHead>
                  <TableHead className="font-bold w-24">Cost (৳)</TableHead>
                  <TableHead className="font-bold w-24">Qty</TableHead>
                  <TableHead className="font-bold w-24">Disc (৳)</TableHead>
                  <TableHead className="font-bold text-right">Subtotal</TableHead>
                  <TableHead className="w-12 text-center"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cartItems?.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center h-48 text-slate-400 font-medium">Cart is empty. Search and add products above.</TableCell></TableRow>
                ) : (
                  cartItems?.map((item, index) => (
                    <TableRow key={index} className="bg-white">
                      <TableCell className="font-bold text-slate-800">{item.name}</TableCell>
                      <TableCell>
                        <Input type="number" min="0" step="0.01" value={item.unit_cost} onChange={(e) => handleItemChange(index, 'unit_cost', e.target.value)} className="h-9 w-full bg-slate-50" />
                      </TableCell>
                      <TableCell>
                        <Input type="number" min="0.01" step="0.01" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} className="h-9 w-full bg-slate-50" />
                      </TableCell>
                      <TableCell>
                        <Input type="number" min="0" step="0.01" value={item.discount} onChange={(e) => handleItemChange(index, 'discount', e.target.value)} className="h-9 w-full bg-slate-50" />
                      </TableCell>
                      <TableCell className="text-right font-extrabold text-indigo-600">
                        ৳ {((item.quantity * item.unit_cost) - item.discount).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)} className="h-8 w-8 text-rose-500 hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Right Side: Order Summary & Checkout */}
        <div className="space-y-6">
          <div className="bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-extrabold text-lg text-slate-800 border-b pb-3">Purchase Details</h3>
            
            <div className="grid gap-2">
              <Label>Supplier *</Label>
              <select name="supplier_id" value={formData.supplier_id} onChange={handleInputChange} required className="h-11 px-3 rounded-xl bg-white border border-slate-200">
                <option value="">-- Select Supplier --</option>
                {suppliers?.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Date *</Label>
                <Input type="date" name="purchase_date" value={formData.purchase_date} onChange={handleInputChange} required className="h-11 rounded-xl bg-white" />
              </div>
              <div className="grid gap-2">
                <Label>Status *</Label>
                <select name="status" value={formData.status} onChange={handleInputChange} className="h-11 px-3 rounded-xl bg-white border border-slate-200">
                  <option value="received">Received</option>
                  <option value="pending">Pending</option>
                  <option value="ordered">Ordered</option>
                </select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Reference No (Optional)</Label>
              <Input type="text" name="reference_no" value={formData.reference_no} onChange={handleInputChange} placeholder="PO-XXXX" className="h-11 rounded-xl bg-white" />
            </div>
            
            <div className="grid gap-2">
              <Label>Note</Label>
              <Input type="text" name="note" value={formData.note} onChange={handleInputChange} placeholder="Any specific notes..." className="h-11 rounded-xl bg-white" />
            </div>
          </div>

          <div className="bg-indigo-50/50 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-indigo-100 space-y-4">
            <h3 className="font-extrabold text-lg text-indigo-900 border-b border-indigo-100 pb-3">Payment Summary</h3>
            
            <div className="flex justify-between items-center text-sm font-bold text-slate-600">
              <span>Items Subtotal:</span>
              <span>৳ {subtotal.toFixed(2)}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label className="text-xs text-slate-500">Order Discount</Label>
                <Input type="number" min="0" step="0.01" name="discount_amount" value={formData.discount_amount} onChange={handleInputChange} className="h-9 bg-white" />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs text-slate-500">Tax Amount</Label>
                <Input type="number" min="0" step="0.01" name="tax_amount" value={formData.tax_amount} onChange={handleInputChange} className="h-9 bg-white" />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs text-slate-500">Shipping Cost</Label>
                <Input type="number" min="0" step="0.01" name="shipping_cost" value={formData.shipping_cost} onChange={handleInputChange} className="h-9 bg-white" />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs text-slate-500">Other Charges</Label>
                <Input type="number" min="0" step="0.01" name="other_charges" value={formData.other_charges} onChange={handleInputChange} className="h-9 bg-white" />
              </div>
            </div>

            <div className="flex justify-between items-center text-lg font-black text-indigo-700 py-3 border-y border-indigo-100">
              <span>Grand Total:</span>
              <span>৳ {totalAmount.toFixed(2)}</span>
            </div>

            <div className="grid gap-2">
              <Label className="font-bold text-emerald-700">Paid Amount (৳)</Label>
              <Input type="number" min="0" step="0.01" name="paid_amount" value={formData.paid_amount} onChange={handleInputChange} className="h-12 bg-white text-lg font-bold text-emerald-600 focus:ring-emerald-500" />
            </div>

            <div className="flex justify-between items-center text-sm font-bold text-rose-600">
              <span>Due Balance (Payable):</span>
              <span>৳ {Math.max(dueAmount, 0).toFixed(2)}</span>
            </div>

            <Button type="submit" disabled={isSaving || cartItems.length === 0} className="w-full h-14 text-lg rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl mt-4">
              {isSaving ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <><Save className="mr-2 h-5 w-5" /> Update Purchase</>}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}