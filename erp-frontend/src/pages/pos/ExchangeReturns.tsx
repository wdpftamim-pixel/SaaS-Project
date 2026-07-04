import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Search, RefreshCcw, SearchX, CheckCircle2, Banknote, UserPlus, PackageMinus, Loader2, Smartphone, CreditCard, Building, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function ExchangeReturns() {
  const [invoiceQuery, setInvoiceQuery] = useState("")
  const [saleData, setSaleData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  //  Dynamic Payment Methods State
  const [paymentMethods, setPaymentMethods] = useState<any[]>([])

  // item_id -> { return_qty, restock }
  const [returnItems, setReturnItems] = useState<Record<number, { qty: number, restock: boolean }>>({})
  const [refundMethod, setRefundMethod] = useState<string>('') // Changed to string for dynamic IDs

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  //  Fetch Settings
  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        const res = await axios.get('/settings/payment-methods', getAuthHeaders())
        if (res.data.success) {
          const active = res.data.data.filter((m: any) => m.is_active === 1 || m.is_active === true)
          setPaymentMethods(active)
          if (active.length > 0) setRefundMethod(active[0].id)
        }
      } catch (e) {
         console.error("Failed to load payment settings")
      }
    }
    fetchPaymentMethods()
  }, [])

  // 1. Search Invoice
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!invoiceQuery) return toast.error("Enter an invoice number")

    setIsLoading(true)
    setSaleData(null)
    setReturnItems({})

    try {
      // Search sale by invoice_no
      const searchRes = await axios.get(`/sales?search=${invoiceQuery}`, getAuthHeaders())
      const foundSales = searchRes.data.sales?.data || searchRes.data.data?.data || []
      
      const exactMatch = foundSales.find((s: any) => s.invoice_no.toLowerCase() === invoiceQuery.toLowerCase())
      
      if (!exactMatch) {
          toast.error("Invoice not found!")
          setIsLoading(false)
          return
      }

      // Fetch full details of the matched sale
      const detailRes = await axios.get(`/sales/${exactMatch.id}`, getAuthHeaders())
      setSaleData(detailRes.data.data)

    } catch (error) {
      toast.error("Failed to search invoice")
    } finally {
      setIsLoading(false)
    }
  }

  // 2. Handle Quantity Input
  const handleQtyChange = (itemId: number, value: number, maxQty: number) => {
    const validQty = Math.max(0, Math.min(value, maxQty))
    
    setReturnItems(prev => {
        const current = prev[itemId] || { restock: true }
        if (validQty === 0) {
            const copy = { ...prev }
            delete copy[itemId]
            return copy
        }
        return { ...prev, [itemId]: { qty: validQty, restock: current.restock } }
    })
  }

  // 3. Handle Restock Checkbox
  const handleRestockToggle = (itemId: number, checked: boolean) => {
      setReturnItems(prev => {
          if (!prev[itemId]) return prev;
          return { ...prev, [itemId]: { ...prev[itemId], restock: checked } }
      })
  }

  // 4. Calculate Total Refund
  const totalRefundAmount = saleData?.items?.reduce((sum: number, item: any) => {
      const returnInfo = returnItems[item.id]
      if (returnInfo) {
          return sum + (returnInfo.qty * Number(item.unit_price))
      }
      return sum
  }, 0) || 0

  // 5. Submit Return to Backend
  const handleSubmitReturn = async () => {
      const keys = Object.keys(returnItems)
      if (keys.length === 0) return toast.error("Please select at least one item to return.")

      // Formatting data exactly as backend validation expects
      const formattedItems = keys.map(key => {
          return {
              sale_item_id: Number(key),
              return_qty: returnItems[Number(key)].qty,
              restock: returnItems[Number(key)].restock ? 1 : 0
          }
      })

      setIsSubmitting(true)
      try {
          const payload = {
              sale_id: saleData.id,
              refund_method: refundMethod,
              total_return_amount: totalRefundAmount,
              items: formattedItems,
              reason: "POS Exchange/Return"
          }

          const res = await axios.post(`/sale-returns`, payload, getAuthHeaders())
          
          if (res.data.success) {
              toast.success("Return processed successfully!")
              setSaleData(null)
              setReturnItems({})
              setInvoiceQuery("")
          }
      } catch (error: any) {
          toast.error(error.response?.data?.message || "Failed to process return. Is Cash Register open?")
      } finally {
          setIsSubmitting(false)
      }
  }

  //  Helper function for dynamic icons
  const getPaymentIcon = (type: string) => {
    switch(type) {
        case 'cash': return <Banknote size={20} />
        case 'mobile': return <Smartphone size={20} />
        case 'bank': return <Building size={20} />
        case 'card': return <CreditCard size={20} />
        default: return <Wallet size={20} />
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Header & Search Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <RefreshCcw size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">Exchange & Returns</h2>
            <p className="text-sm font-semibold text-slate-500">Process refunds and restock returned items.</p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                <Input 
                    placeholder="Enter Invoice No (e.g. INV-2024-0001)" 
                    value={invoiceQuery} 
                    onChange={e => setInvoiceQuery(e.target.value)} 
                    className="pl-10 h-12 rounded-xl bg-slate-50 border-slate-200 font-bold uppercase tracking-wider focus-visible:ring-indigo-500" 
                />
            </div>
            <Button type="submit" disabled={isLoading} className="h-12 px-6 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-md">
                {isLoading ? <Loader2 className="animate-spin h-5 w-5" /> : "Search"}
            </Button>
        </form>
      </div>

      {/* Empty State */}
      {!saleData && !isLoading && (
          <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-16 flex flex-col items-center justify-center text-center">
              <SearchX size={64} className="text-slate-200 mb-4" strokeWidth={1.5} />
              <h3 className="text-xl font-bold text-slate-400 mb-1">No Invoice Selected</h3>
              <p className="text-slate-400 text-sm">Search for an invoice to process returns.</p>
          </div>
      )}

      {/* Return Processing Area */}
      {saleData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Side: Invoice Details & Items Table */}
              <div className="lg:col-span-2 space-y-6">
                  
                  {/* Invoice Basic Info */}
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 flex justify-between items-center">
                      <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Invoice Info</p>
                          <h3 className="text-2xl font-black text-indigo-700">{saleData.invoice_no}</h3>
                          <p className="text-sm font-semibold text-slate-500 mt-1">Date: {new Date(saleData.sale_date).toLocaleDateString('en-GB')}</p>
                      </div>
                      <div className="text-right">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Customer</p>
                          <h3 className="text-xl font-bold text-slate-800">{saleData.customer?.name || "Walk-in Guest"}</h3>
                          {saleData.customer?.phone && <p className="text-sm font-semibold text-slate-500 mt-1">{saleData.customer.phone}</p>}
                      </div>
                  </div>

                  {/* Returnable Items Table */}
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                      <div className="p-4 bg-slate-50 border-b border-slate-100 font-bold text-slate-700 flex items-center gap-2">
                          <PackageMinus size={18} className="text-slate-400"/> Select Items to Return
                      </div>
                      <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="font-bold text-slate-600 pl-4">Product</TableHead>
                                    <TableHead className="font-bold text-slate-600 text-center">Unit Price</TableHead>
                                    <TableHead className="font-bold text-slate-600 text-center">Sold Qty</TableHead>
                                    <TableHead className="font-bold text-center text-rose-500">Return Qty</TableHead>
                                    <TableHead className="font-bold text-center text-emerald-600">Restock?</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {saleData.items.map((item: any) => {
                                    // available_for_return calculation comes from SaleController@show
                                    const availableQty = Number(item.available_for_return) || (Number(item.quantity) - (Number(item.already_returned) || 0));
                                    
                                    return (
                                        <TableRow key={item.id} className="hover:bg-slate-50">
                                            <TableCell className="pl-4">
                                                <p className="font-bold text-slate-800">{item.product_name}</p>
                                                {Number(item.already_returned) > 0 && <p className="text-xs text-rose-500 font-bold mt-1">Already returned: {Number(item.already_returned)}</p>}
                                            </TableCell>
                                            <TableCell className="text-center font-bold text-slate-600">৳ {Number(item.unit_price)}</TableCell>
                                            <TableCell className="text-center font-bold text-slate-600">{Number(item.quantity)}</TableCell>
                                            <TableCell className="text-center">
                                                <Input 
                                                    type="number" 
                                                    min="0" 
                                                    max={availableQty}
                                                    disabled={availableQty <= 0}
                                                    value={returnItems[item.id]?.qty || ""}
                                                    onChange={(e) => handleQtyChange(item.id, Number(e.target.value), availableQty)}
                                                    className={`w-20 mx-auto text-center font-black ${availableQty <= 0 ? 'bg-slate-100 opacity-50' : 'bg-rose-50 border-rose-200 text-rose-700 focus-visible:ring-rose-500'}`}
                                                    placeholder="0"
                                                />
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <input 
                                                    type="checkbox"
                                                    disabled={!returnItems[item.id]}
                                                    checked={returnItems[item.id]?.restock !== false}
                                                    onChange={(e) => handleRestockToggle(item.id, e.target.checked)}
                                                    className="w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 disabled:opacity-30 cursor-pointer"
                                                />
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                      </div>
                  </div>
              </div>

              {/* Right Side: Refund Processing Panel */}
              <div className="bg-slate-900 rounded-3xl shadow-xl flex flex-col overflow-hidden">
                  <div className="p-8 text-center bg-slate-800/50 border-b border-slate-700">
                      <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-2">Total Refund Amount</p>
                      <h2 className="text-5xl font-black text-white tracking-tighter">৳ {totalRefundAmount.toLocaleString('en-IN', {minimumFractionDigits: 2})}</h2>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 block">Refund Method</label>
                      
                      {/*  Dynamic Methods rendering */}
                      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
                          {paymentMethods.map(pm => (
                             <Button 
                                key={pm.id}
                                variant={refundMethod === pm.id ? 'default' : 'outline'} 
                                onClick={() => setRefundMethod(pm.id)} 
                                className={`h-16 flex-col gap-1 rounded-2xl border-0 transition-all ${refundMethod === pm.id ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg scale-105' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                             >
                                {getPaymentIcon(pm.type)} <span className="text-xs font-bold truncate w-full px-1">{pm.name}</span>
                             </Button>
                          ))}
                          
                          {/* Built-in Wallet Credit specific for Returns */}
                          <Button 
                              variant={refundMethod === 'credit' ? 'default' : 'outline'} 
                              onClick={() => setRefundMethod('credit')} 
                              disabled={!saleData.customer_id}
                              className={`h-16 flex-col gap-1 rounded-2xl border-0 transition-all ${refundMethod === 'credit' ? 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg scale-105' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'} disabled:opacity-20`}
                          >
                              <UserPlus size={20}/> <span className="text-xs font-bold">Store Credit</span>
                          </Button>
                      </div>

                      {!saleData.customer_id && refundMethod === 'credit' && (
                          <p className="text-xs font-bold text-rose-400 mb-4 bg-rose-500/10 p-3 rounded-xl border border-rose-500/20 text-center">
                              Cannot add to wallet. This was a Walk-in Guest sale.
                          </p>
                      )}

                      <div className="mt-auto">
                          <Button 
                              onClick={handleSubmitReturn} 
                              disabled={isSubmitting || totalRefundAmount === 0 || !refundMethod} 
                              className="w-full h-14 rounded-2xl bg-white hover:bg-slate-100 font-black text-lg text-slate-900 shadow-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                              {isSubmitting ? <Loader2 className="animate-spin h-6 w-6"/> : <><CheckCircle2 className="mr-2"/> Confirm Return</>}
                          </Button>
                      </div>
                  </div>
              </div>
          </div>
      )}

    </div>
  )
}