import { useState } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Loader2, RotateCcw, Save, CheckCircle2 } from "lucide-react"

export default function SalesReturns() {
  const [invoiceNo, setInvoiceNo] = useState("")
  const [sale, setSale] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<any[]>([])
  const [isSaving, setIsSaving] = useState(false)

  const findInvoice = async () => {
    if (!invoiceNo) return toast.error("Please enter an Invoice No")
    
    setLoading(true)
    setSale(null)
    setItems([])
    
    try {
      // 1. Search by invoice number
      const res = await axios.get(`/sales?search=${invoiceNo}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }
      })
      
      if (res.data.sales.data.length > 0) {
          const s = res.data.sales.data[0]
          
          // 2. Get full details with return calculation
          const detail = await axios.get(`/sales/${s.id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }
          })
          
          setSale(detail.data.data)
          
          // Filter items that are still available for return
          const returnableItems = detail.data.data.items
            .filter((i: any) => i.available_for_return > 0)
            .map((i: any) => ({ ...i, return_qty: 0 }))
            
          setItems(returnableItems)
          
      } else { 
          toast.error("Invoice not found. Please check the number.") 
      }
    } catch (error) { 
        toast.error("Error loading invoice") 
    } finally { 
        setLoading(false) 
    }
  }

  const handleReturnQty = (index: number, val: string) => {
      const qty = Number(val)
      
      if (qty < 0) return toast.warning("Quantity cannot be negative")
      
      if (qty > items[index].available_for_return) {
          return toast.warning(`Cannot return more than available (${items[index].available_for_return})`)
      }
      
      const newItems = [...items]
      newItems[index].return_qty = qty
      setItems(newItems)
  }

  // Calculate total ONLY for items that have return_qty > 0
  const totalReturn = items.reduce((sum, i) => sum + (i.return_qty * i.unit_price), 0)

  const processReturn = async () => {
      if (totalReturn <= 0) return toast.error("Please set at least one item quantity to return")
      
      setIsSaving(true)
      try {
          await axios.post(`/sale-returns`, {
              sale_id: sale.id,
              items: items.map(i => ({ ...i, sale_item_id: i.id })),
              total_return_amount: totalReturn,
              return_date: new Date().toISOString().split('T')[0],
              refund_method: "cash"
          }, { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }})
          
          toast.success("Return processed successfully!")
          setSale(null)
          setItems([])
          setInvoiceNo("")
      } catch (error: any) { 
          toast.error(error.response?.data?.message || "Failed to process return") 
      } finally { 
          setIsSaving(false) 
      }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Search Header */}
      <div className="bg-white/40 backdrop-blur-xl p-6 rounded-3xl border border-white/50 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
            <RotateCcw className="text-rose-500" /> Sales Return
        </h2>
        <div className="flex gap-2 w-full sm:w-auto">
            <Input 
                placeholder="Enter Invoice No (e.g. INV-2024-0001)..." 
                value={invoiceNo} 
                onChange={(e) => setInvoiceNo(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && findInvoice()}
                className="h-11 rounded-xl w-64 bg-white" 
            />
            <Button onClick={findInvoice} disabled={loading} className="bg-slate-900 hover:bg-black h-11 px-6 rounded-xl shadow-md">
                {loading ? <Loader2 className="animate-spin" /> : <Search className="h-5 w-5" />}
            </Button>
        </div>
      </div>

      {/* Result Area */}
      {sale && (
          <div className="bg-white rounded-3xl p-8 shadow-sm space-y-6 border border-slate-100">
              <div className="flex justify-between border-b border-slate-100 pb-4">
                  <div>
                      <p className="font-bold text-slate-800">Customer: <span className="font-medium text-slate-600">{sale.customer?.name || "Walk-in Guest"}</span></p>
                      <p className="text-sm font-bold text-slate-800 mt-1">Invoice: <span className="font-medium text-slate-600">{sale.invoice_no}</span></p>
                  </div>
                  <div className="text-right">
                      <p className="font-black text-rose-600 text-2xl">Total Return: ৳ {totalReturn.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                  </div>
              </div>

              {items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                      <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
                          <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                      </div>
                      <p className="text-lg font-bold text-slate-800">Fully Returned</p>
                      <p className="text-sm text-slate-500 mt-1">All items from this invoice have already been returned.</p>
                  </div>
              ) : (
                  <>
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                          <Table>
                              <TableHeader className="bg-slate-50">
                                  <TableRow>
                                      <TableHead className="font-bold text-slate-700">Product</TableHead>
                                      <TableHead className="text-center font-bold text-slate-700">Sold</TableHead>
                                      <TableHead className="text-center font-bold text-slate-700">Already Returned</TableHead>
                                      <TableHead className="text-center font-bold text-indigo-700 bg-indigo-50/50">Return Qty</TableHead>
                                      <TableHead className="text-right font-bold text-slate-700">Price</TableHead>
                                      <TableHead className="text-right font-bold text-slate-700 pr-4">Subtotal</TableHead>
                                  </TableRow>
                              </TableHeader>
                              <TableBody>
                                  {items.map((item, idx) => (
                                      <TableRow key={idx}>
                                          <TableCell className="font-bold text-slate-800">{item.product_name}</TableCell>
                                          <TableCell className="text-center font-semibold text-slate-600">{Number(item.quantity)}</TableCell>
                                          <TableCell className="text-center font-bold text-rose-500">{Number(item.already_returned)}</TableCell>
                                          <TableCell className="text-center bg-indigo-50/20">
                                              <div className="flex flex-col items-center gap-1">
                                                  <Input 
                                                      type="number" 
                                                      min="0" 
                                                      max={item.available_for_return}
                                                      value={item.return_qty === 0 ? "" : item.return_qty} 
                                                      onChange={(e) => handleReturnQty(idx, e.target.value)} 
                                                      placeholder="0"
                                                      className="w-20 mx-auto text-center font-black text-indigo-700 border-indigo-200 focus:ring-indigo-500" 
                                                  />
                                                  <span className="text-[10px] font-semibold text-slate-400">Max: {item.available_for_return}</span>
                                              </div>
                                          </TableCell>
                                          <TableCell className="text-right font-medium text-slate-600">৳ {Number(item.unit_price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                                          <TableCell className="text-right font-black text-rose-600 pr-4">৳ {(item.return_qty * item.unit_price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</TableCell>
                                      </TableRow>
                                  ))}
                              </TableBody>
                          </Table>
                      </div>
                      <Button onClick={processReturn} disabled={isSaving || totalReturn <= 0} className="w-full h-14 bg-rose-600 hover:bg-rose-700 text-white text-lg font-bold rounded-2xl shadow-lg mt-4 transition-transform hover:scale-[1.01]">
                          {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2" />} Confirm Return & Restock
                      </Button>
                  </>
              )}
          </div>
      )}
    </div>
  )
}