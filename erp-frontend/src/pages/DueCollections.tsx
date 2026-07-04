import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, Loader2, ChevronLeft, ChevronRight, UserCircle, Calendar, Banknote, CheckCircle2, HandCoins } from "lucide-react"

export default function DueCollections() {
  const [sales, setSales] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  //  Dynamic Payment Methods State
  const [paymentMethods, setPaymentMethods] = useState<any[]>([])

  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Payment Dialog States
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [selectedSale, setSelectedSale] = useState<any>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  
  const [paymentData, setPaymentData] = useState({
      amount: "",
      payment_method: "", //  Will be set dynamically
      reference: "",
      note: ""
  })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  //  Fetch Global Payment Settings
  const fetchPaymentMethods = async () => {
    try {
      const res = await axios.get('/settings/payment-methods', getAuthHeaders())
      if (res.data.success) {
        const active = res.data.data.filter((m: any) => m.is_active === 1 || m.is_active === true)
        setPaymentMethods(active)
      }
    } catch (e) {
       console.error("Failed to load payment settings")
    }
  }

  const fetchDueSales = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      // Fetching only sales with due_amount > 0
      const res = await axios.get(`/sales?page=${page}&search=${searchQuery}&due_only=true`, getAuthHeaders())
      if (res.data.success) {
        const data = res.data.sales;
        setSales(data.data || [])
        setCurrentPage(data.current_page || 1)
        setLastPage(data.last_page || 1)
        setTotalCount(data.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load due invoices")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDueSales(1, "")
    fetchPaymentMethods() //  Load settings when page loads
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchDueSales(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const openPaymentDialog = (sale: any) => {
      setSelectedSale(sale)
      setPaymentData({
          amount: sale.due_amount, // Default to full due amount
          payment_method: paymentMethods.length > 0 ? paymentMethods[0].id : "", //  Use first dynamic method
          reference: "",
          note: ""
      })
      setIsPaymentOpen(true)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setPaymentData({ ...paymentData, [e.target.name]: e.target.value })
  }

  const handleCollectPayment = async (e: React.FormEvent) => {
      e.preventDefault()
      
      const amountToPay = Number(paymentData.amount)
      if (amountToPay <= 0) return toast.error("Payment amount must be greater than zero.")
      if (amountToPay > Number(selectedSale.due_amount)) return toast.error("Amount exceeds total due.")

      setIsProcessing(true)

      try {
          const res = await axios.post(`/sales/${selectedSale.id}/payments`, paymentData, getAuthHeaders())
          if (res.data.success) {
              toast.success(res.data.message)
              setIsPaymentOpen(false)
              fetchDueSales(currentPage, search) // Refresh the list
          }
      } catch (error: any) {
          toast.error(error.response?.data?.message || "Failed to collect payment")
      } finally {
          setIsProcessing(false)
      }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <HandCoins className="text-rose-600" /> Due Collections
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Track and collect outstanding payments from customers.</p>
        </div>

        <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search Invoice No or Customer..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm transition-all" />
        </div>
      </div>

      {/* Due Sales Table */}
      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-100/50">
              <TableRow>
                <TableHead className="font-bold text-slate-600 py-4 pl-6">INVOICE INFO</TableHead>
                <TableHead className="font-bold text-slate-600">CUSTOMER</TableHead>
                <TableHead className="font-bold text-slate-600 text-right">TOTAL AMOUNT</TableHead>
                <TableHead className="font-bold text-slate-600 text-right">DUE BALANCE</TableHead>
                <TableHead className="font-bold text-slate-600 text-center pr-6 w-36">ACTION</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-rose-500" /> Checking dues...</TableCell></TableRow>
              ) : sales.length === 0 ? ( 
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-64">
                        <div className="flex flex-col items-center justify-center">
                            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-3">
                                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                            </div>
                            <p className="text-slate-800 font-bold text-lg">All Cleared!</p>
                            <p className="text-slate-500 text-sm mt-1">No outstanding due invoices found.</p>
                        </div>
                    </TableCell>
                </TableRow>
              ) : (
                sales.map((sale) => (
                  <TableRow key={sale.id} className="hover:bg-white transition-colors border-b border-slate-50">
                    <TableCell className="pl-6 py-4">
                        <div className="flex flex-col gap-1">
                            <span className="font-bold text-slate-800 text-sm">{sale.invoice_no}</span>
                            <span className="text-xs text-slate-500 font-semibold flex items-center gap-1"><Calendar size={12}/> {new Date(sale.sale_date).toLocaleDateString('en-GB')}</span>
                        </div>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                <UserCircle size={16} />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-bold text-slate-800 text-sm">{sale.customer?.name || "Walk-in Customer"}</span>
                                {sale.customer?.phone && <span className="text-[10px] text-slate-500">{sale.customer.phone}</span>}
                            </div>
                        </div>
                    </TableCell>
                    <TableCell className="text-right">
                        <div className="flex flex-col gap-0.5 items-end">
                            <span className="font-semibold text-slate-700">৳ {Number(sale.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">Paid: ৳ {Number(sale.paid_amount).toLocaleString('en-IN')}</span>
                        </div>
                    </TableCell>
                    <TableCell className="text-right">
                        <span className="font-black text-rose-600 text-lg bg-rose-50 px-3 py-1 rounded-lg border border-rose-100">
                            ৳ {Number(sale.due_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                    </TableCell>
                    <TableCell className="text-center pr-6">
                        <Button onClick={() => openPaymentDialog(sale)} size="sm" className="bg-rose-600 hover:bg-rose-700 text-white font-bold h-9 px-4 rounded-xl shadow-md">
                            <Banknote className="mr-1.5 h-4 w-4" /> Collect
                        </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {/* Pagination */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchDueSales(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchDueSales(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* COLLECT PAYMENT DIALOG */}
      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent className="sm:max-w-[500px] bg-white/95 backdrop-blur-2xl p-8 overflow-hidden border border-slate-200 shadow-2xl rounded-3xl">
            <DialogHeader className="mb-4">
                <DialogTitle className="text-2xl font-black text-slate-800 flex items-center gap-2">
                    <HandCoins className="text-emerald-500" /> Collect Payment
                </DialogTitle>
            </DialogHeader>

            {selectedSale && (
                <form onSubmit={handleCollectPayment} className="space-y-6">
                    
                    {/* Invoice Info Card */}
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex justify-between items-center">
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Invoice Info</p>
                            <p className="font-black text-slate-800">{selectedSale.invoice_no}</p>
                            <p className="text-sm font-medium text-slate-600">{selectedSale.customer?.name || "Walk-in Customer"}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-1">Total Due</p>
                            <p className="font-black text-2xl text-rose-600">৳ {Number(selectedSale.due_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label className="font-bold text-slate-700">Payment Amount (৳) *</Label>
                        <Input 
                            type="number" 
                            step="0.01" 
                            name="amount" 
                            value={paymentData.amount} 
                            onChange={handleInputChange} 
                            max={selectedSale.due_amount}
                            required 
                            className="h-14 bg-white border-2 border-emerald-200 focus:border-emerald-500 text-2xl font-black text-emerald-700 text-center rounded-xl shadow-sm" 
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/*  Dynamic Dropdown Here */}
                        <div className="grid gap-2">
                            <Label className="font-bold text-slate-700">Payment Method *</Label>
                            <select name="payment_method" value={paymentData.payment_method} onChange={handleInputChange} required className="h-12 px-3 rounded-xl bg-white border border-slate-200 focus:ring-emerald-500 shadow-sm font-medium">
                                {paymentMethods.length === 0 && <option value="">No Active Methods...</option>}
                                {paymentMethods.map(pm => (
                                    <option key={pm.id} value={pm.id}>{pm.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="grid gap-2">
                            <Label className="font-bold text-slate-700">Reference No.</Label>
                            <Input type="text" name="reference" value={paymentData.reference} onChange={handleInputChange} placeholder="Txn ID or Cheque No" className="h-12 rounded-xl bg-white shadow-sm" />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label className="font-bold text-slate-700">Payment Note</Label>
                        <Input type="text" name="note" value={paymentData.note} onChange={handleInputChange} placeholder="Any specific remarks..." className="h-11 rounded-xl bg-white shadow-sm" />
                    </div>

                    <Button type="submit" disabled={isProcessing || !paymentData.payment_method} className="w-full h-14 text-lg rounded-xl bg-slate-900 hover:bg-black text-white shadow-xl mt-4 transition-transform hover:scale-[1.02]">
                        {isProcessing ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : "Confirm Payment"}
                    </Button>
                </form>
            )}
        </DialogContent>
      </Dialog>
    </div>
  )
}