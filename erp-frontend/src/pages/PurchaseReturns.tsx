import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Undo2, Plus, Loader2, Calendar, PackageMinus } from "lucide-react"

export default function PurchaseReturns() {
  const [returns, setReturns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Add Return State
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [purchases, setPurchases] = useState<any[]>([])
  const [selectedPurchase, setSelectedPurchase] = useState<any>(null)
  const [returnDate, setReturnDate] = useState(new Date().toISOString().split('T')[0])
  const [note, setNote] = useState("")
  const [returnItems, setReturnItems] = useState<any[]>([])
  const [isSaving, setIsSaving] = useState(false)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchReturns = async () => {
    try {
      const res = await axios.get(`/purchase-returns`, getAuthHeaders())
      setReturns(res.data.data?.data || [])
    } catch (error) {
      toast.error("Failed to load returns")
    } finally {
      setLoading(false)
    }
  }

  const fetchPurchases = async () => {
    try {
      const res = await axios.get(`/purchases?all=true`, getAuthHeaders())
      setPurchases(res.data.data || res.data.purchases?.data || [])
    } catch (error) {
      toast.error("Failed to load purchases")
    }
  }

  useEffect(() => {
    fetchReturns()
    fetchPurchases()
  }, [])

  const handlePurchaseSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const purchaseId = e.target.value
    if (!purchaseId) {
        setSelectedPurchase(null)
        setReturnItems([])
        return
    }

    const purchase = purchases.find(p => p.id.toString() === purchaseId)
    setSelectedPurchase(purchase)
    
    if (purchase && purchase.items) {
        // Initialize return items array with 0 return_qty
        const items = purchase.items.map((item: any) => ({
            product_id: item.product_id,
            name: item.product?.name,
            purchased_qty: Number(item.quantity),
            unit_cost: Number(item.unit_cost),
            return_qty: 0 // default 0
        }))
        setReturnItems(items)
    }
  }

  const handleReturnQtyChange = (index: number, value: string) => {
    const newItems = [...returnItems]
    let qty = Number(value)
    // Validate max return qty
    if (qty > newItems[index].purchased_qty) qty = newItems[index].purchased_qty
    if (qty < 0) qty = 0

    newItems[index].return_qty = qty
    setReturnItems(newItems)
  }

  const calculateTotalReturn = () => {
    return returnItems.reduce((sum, item) => sum + (item.return_qty * item.unit_cost), 0)
  }

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPurchase) return toast.error("Select a purchase order")
    
    const total = calculateTotalReturn()
    if (total <= 0) return toast.error("Please enter return quantity for at least one item")

    setIsSaving(true)
    const payload = {
        purchase_id: selectedPurchase.id,
        return_date: returnDate,
        note: note,
        items: returnItems.filter(item => item.return_qty > 0)
    }

    try {
        const res = await axios.post(`/purchase-returns`, payload, getAuthHeaders())
        if (res.data.success) {
            toast.success(res.data.message)
            setIsAddOpen(false)
            fetchReturns()
        }
    } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to process return")
    } finally {
        setIsSaving(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2">
            <Undo2 className="text-rose-600" /> Purchase Returns
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Manage returned items and supplier refunds.</p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="h-11 px-6 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold">
          <Plus className="mr-2 h-5 w-5" /> Process Return
        </Button>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <Table>
          <TableHeader className="bg-rose-50/50">
            <TableRow>
              <TableHead className="font-bold text-rose-800 py-4 pl-6">RETURN REF</TableHead>
              <TableHead className="font-bold text-rose-800">ORIGINAL PO</TableHead>
              <TableHead className="font-bold text-rose-800">SUPPLIER</TableHead>
              <TableHead className="font-bold text-rose-800 text-right pr-6">RETURNED VALUE</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-64"><Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-600" /></TableCell></TableRow>
            ) : returns.length === 0 ? ( <TableRow><TableCell colSpan={4} className="text-center h-64 text-slate-500 font-medium">No returns processed yet.</TableCell></TableRow>
            ) : (
              returns.map((ret) => (
                <TableRow key={ret.id} className="hover:bg-rose-50/30">
                  <TableCell className="pl-6 py-4">
                    <span className="font-bold text-slate-800 block">{ret.reference_no}</span>
                    <span className="text-xs text-slate-500 flex items-center gap-1"><Calendar size={12}/> {new Date(ret.return_date).toLocaleDateString()}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded text-xs">{ret.purchase?.reference_no}</span>
                  </TableCell>
                  <TableCell className="font-bold text-slate-700">{ret.supplier?.name}</TableCell>
                  <TableCell className="text-right pr-6">
                    <span className="font-black text-rose-600 text-lg">৳ {Number(ret.total_amount).toFixed(2)}</span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add Return Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[700px] bg-white/95 backdrop-blur-2xl rounded-3xl p-8 max-h-[90vh] overflow-y-auto">
            <DialogHeader className="mb-4">
                <DialogTitle className="text-2xl font-black text-slate-800 flex items-center gap-2"><PackageMinus /> Process New Return</DialogTitle>
                <p className="text-sm text-slate-500">Select a purchase order to return items to the supplier.</p>
            </DialogHeader>

            <form onSubmit={handleSubmitReturn} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label className="font-bold">Select Original Purchase (PO) *</Label>
                        <select onChange={handlePurchaseSelect} required className="h-11 px-3 rounded-xl bg-white border border-slate-200">
                            <option value="">-- Choose PO --</option>
                            {purchases.map(p => (
                                <option key={p.id} value={p.id}>{p.reference_no} ({p.supplier?.name})</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid gap-2">
                        <Label className="font-bold">Return Date *</Label>
                        <Input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} required className="h-11 rounded-xl bg-white" />
                    </div>
                </div>

                {selectedPurchase && (
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <Table>
                            <TableHeader className="bg-slate-50">
                                <TableRow>
                                    <TableHead className="font-bold">Product</TableHead>
                                    <TableHead className="font-bold text-center">Purchased Qty</TableHead>
                                    <TableHead className="font-bold text-right">Unit Cost</TableHead>
                                    <TableHead className="font-bold text-center w-32 text-rose-600">Return Qty</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {returnItems.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-bold text-slate-700">{item.name}</TableCell>
                                        <TableCell className="text-center font-bold text-slate-500">{item.purchased_qty}</TableCell>
                                        <TableCell className="text-right">৳ {item.unit_cost.toFixed(2)}</TableCell>
                                        <TableCell>
                                            <Input type="number" min="0" max={item.purchased_qty} step="0.01" value={item.return_qty} onChange={(e) => handleReturnQtyChange(index, e.target.value)} className="h-9 text-center font-bold text-rose-600 border-rose-200 focus:ring-rose-500" />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}

                <div className="grid gap-2">
                    <Label className="font-bold">Return Reason / Note</Label>
                    <Input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Damaged products" className="h-11 rounded-xl bg-white" />
                </div>

                <div className="flex items-center justify-between bg-rose-50 p-4 rounded-xl border border-rose-100">
                    <span className="font-bold text-rose-800">Total Return Value:</span>
                    <span className="font-black text-2xl text-rose-600">৳ {calculateTotalReturn().toFixed(2)}</span>
                </div>

                <Button type="submit" disabled={isSaving || !selectedPurchase} className="w-full h-14 text-lg rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-xl">
                    {isSaving ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : "Confirm Return & Deduct Stock"}
                </Button>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}