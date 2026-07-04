import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Wallet, Search, Loader2, ChevronLeft, ChevronRight, Banknote, Building2 } from "lucide-react"

export default function DuePayments() {
  const [purchases, setPurchases] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  //  Dynamic Payment Methods State
  const [paymentMethods, setPaymentMethods] = useState<any[]>([])

  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Payment Dialog State
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [selectedPurchase, setSelectedPurchase] = useState<any>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [paymentData, setPaymentData] = useState({
      amount: "", payment_method: "", payment_date: new Date().toISOString().split('T')[0], reference: "", note: ""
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
        if (active.length > 0) {
            setPaymentData(prev => ({ ...prev, payment_method: active[0].id }))
        }
      }
    } catch (e) {
       console.error("Failed to load payment settings")
    }
  }

  // Notice the ?due_only=true parameter
  const fetchDuePurchases = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/purchases?page=${page}&search=${searchQuery}&due_only=true`, getAuthHeaders())
      const data = res.data.purchases || res.data;
      setPurchases(data.data || [])
      setCurrentPage(data.current_page || 1)
      setLastPage(data.last_page || 1)
      setTotalCount(data.total || 0)
    } catch (error) {
      toast.error("Failed to load due payments")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDuePurchases(1, "")
    fetchPaymentMethods() //  Load settings when page loads
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchDuePurchases(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const openPaymentDialog = (purchase: any) => {
    setSelectedPurchase(purchase)
    setPaymentData({
        amount: purchase.due_amount, // Auto-fill with due amount
        payment_method: paymentMethods.length > 0 ? paymentMethods[0].id : "", //  Use first dynamic method
        payment_date: new Date().toISOString().split('T')[0], 
        reference: "", 
        note: ""
    })
    setIsPaymentOpen(true)
  }

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setPaymentData({ ...paymentData, [e.target.name]: e.target.value })
  }

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!paymentData.amount || Number(paymentData.amount) <= 0) return toast.error("Enter a valid amount")
    if (Number(paymentData.amount) > Number(selectedPurchase.due_amount)) return toast.error("Cannot pay more than due amount")

    setIsSaving(true)
    try {
      const res = await axios.post(`/purchases/${selectedPurchase.id}/payments`, paymentData, getAuthHeaders())
      if (res.data.success) {
        toast.success("Payment recorded successfully!")
        setIsPaymentOpen(false)
        fetchDuePurchases(currentPage, search) // Refresh list
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to record payment")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-rose-700 tracking-tight flex items-center gap-2">
            <Wallet className="text-rose-600" /> Due Payments (Payables)
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Record payments for purchases with outstanding balances.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input type="text" placeholder="Search PO number..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-rose-50/50">
              <TableRow>
                <TableHead className="font-bold text-rose-800 py-4 pl-6">ORDER INFO</TableHead>
                <TableHead className="font-bold text-rose-800">SUPPLIER</TableHead>
                <TableHead className="font-bold text-rose-800 text-right">TOTAL BILL</TableHead>
                <TableHead className="font-bold text-rose-800 text-right">DUE AMOUNT</TableHead>
                <TableHead className="font-bold text-rose-800 text-right pr-6">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-rose-600" /> Loading dues...</TableCell></TableRow>
              ) : purchases.length === 0 ? ( 
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-64">
                        <div className="flex flex-col items-center justify-center text-slate-500">
                            <div className="h-12 w-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">🎉</div>
                            <p className="font-bold text-lg text-slate-700">All Clear!</p>
                            <p className="text-sm">You have no outstanding purchase dues.</p>
                        </div>
                    </TableCell>
                </TableRow>
              ) : (
                purchases.map((po) => (
                  <TableRow key={po.id} className="hover:bg-rose-50/30 transition-colors border-b border-slate-50">
                    <TableCell className="pl-6 py-4">
                        <span className="font-bold text-slate-800 text-sm block">{po.reference_no}</span>
                        <span className="text-xs text-slate-500">{new Date(po.purchase_date).toLocaleDateString()}</span>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                <Building2 size={14} />
                            </div>
                            <span className="font-bold text-slate-800 text-sm">{po.supplier?.name}</span>
                        </div>
                    </TableCell>
                    <TableCell className="text-right">
                        <span className="font-semibold text-slate-600">৳ {Number(po.total_amount).toFixed(2)}</span>
                    </TableCell>
                    <TableCell className="text-right">
                        <span className="font-black text-rose-600 text-lg block">৳ {Number(po.due_amount).toFixed(2)}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Awaiting Payment</span>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button size="sm" onClick={() => openPaymentDialog(po)} className="h-9 px-4 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-md">
                        <Banknote className="h-4 w-4 mr-1.5" /> Pay Now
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
            <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span></span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchDuePurchases(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchDuePurchases(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        )}
      </div>

      {/* Payment Dialog */}
      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent className="sm:max-w-[450px] bg-white/95 backdrop-blur-2xl rounded-3xl p-8">
            {selectedPurchase && (
                <>
                    <DialogHeader className="mb-4">
                        <DialogTitle className="text-2xl font-black text-slate-800">Record Payment</DialogTitle>
                        <p className="text-sm text-slate-500 font-medium">For {selectedPurchase.reference_no} • {selectedPurchase.supplier?.name}</p>
                    </DialogHeader>

                    <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 flex justify-between items-center mb-6">
                        <span className="font-bold text-rose-800">Current Due:</span>
                        <span className="font-black text-2xl text-rose-600">৳ {Number(selectedPurchase.due_amount).toFixed(2)}</span>
                    </div>

                    <form onSubmit={handleSavePayment} className="grid gap-5">
                        <div className="grid gap-2">
                            <Label className="font-bold text-emerald-700">Paying Amount (৳) *</Label>
                            <Input type="number" step="0.01" max={selectedPurchase.due_amount} name="amount" value={paymentData.amount} onChange={handlePaymentChange} required className="h-12 bg-white text-lg font-bold text-emerald-600 focus:ring-emerald-500 rounded-xl" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label className="font-bold text-slate-700">Payment Date *</Label>
                                <Input type="date" name="payment_date" value={paymentData.payment_date} onChange={handlePaymentChange} required className="h-11 bg-white rounded-xl" />
                            </div>
                            
                            {/*  Dynamic Dropdown Here */}
                            <div className="grid gap-2">
                                <Label className="font-bold text-slate-700">Method *</Label>
                                <select name="payment_method" value={paymentData.payment_method} onChange={handlePaymentChange} required className="h-11 px-3 bg-white border border-slate-200 rounded-xl">
                                    {paymentMethods.length === 0 && <option value="">No Active Methods...</option>}
                                    {paymentMethods.map(pm => (
                                        <option key={pm.id} value={pm.id}>{pm.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label className="font-bold text-slate-700">Reference No (Optional)</Label>
                            <Input type="text" name="reference" value={paymentData.reference} onChange={handlePaymentChange} placeholder="e.g. Cheque No / TrxID" className="h-11 bg-white rounded-xl" />
                        </div>

                        <Button type="submit" disabled={isSaving || !paymentData.payment_method} className="w-full h-14 mt-2 text-lg rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-xl">
                            {isSaving ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : "Confirm Payment"}
                        </Button>
                    </form>
                </>
            )}
        </DialogContent>
      </Dialog>
    </div>
  )
}