import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import myLogo from '@/assets/logo_(2).png';
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { FileText, Search, Loader2, ChevronLeft, ChevronRight, Printer, Download, Building2, Calendar } from "lucide-react"

export default function PurchaseInvoices() {
  const [purchases, setPurchases] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Invoice View State
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  
  const invoiceRef = useRef<HTMLDivElement>(null)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchPurchases = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/purchases?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success || res.data.purchases) {
        const data = res.data.purchases || res.data;
        setPurchases(data.data || [])
        setCurrentPage(data.current_page || 1)
        setLastPage(data.last_page || 1)
        setTotalCount(data.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load invoices")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPurchases(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchPurchases(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const openInvoiceDialog = (purchase: any) => {
    setSelectedInvoice(purchase)
    setIsInvoiceOpen(true)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 print:m-0 print:p-0">
      
      {/* Hide Header and List in Print Mode */}
      <div className="print:hidden space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                <FileText className="text-indigo-600" /> Purchase Invoices
              </h2>
              <p className="text-sm text-slate-500 mt-1 font-medium">View and print invoices for your purchase orders.</p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input type="text" placeholder="Search Invoice or Supplier..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-100/50">
                  <TableRow>
                    <TableHead className="font-bold text-slate-600 py-4 pl-6">INVOICE NO.</TableHead>
                    <TableHead className="font-bold text-slate-600">SUPPLIER</TableHead>
                    <TableHead className="font-bold text-slate-600">DATE</TableHead>
                    <TableHead className="font-bold text-slate-600 text-right">TOTAL AMOUNT</TableHead>
                    <TableHead className="font-bold text-slate-600 text-right pr-6">ACTION</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-indigo-600" /> Loading invoices...</TableCell></TableRow>
                  ) : purchases.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500 font-medium">No invoices found.</TableCell></TableRow>
                  ) : (
                    purchases.map((po) => (
                      <TableRow key={po.id} className="hover:bg-white transition-colors border-b border-slate-50">
                        <TableCell className="pl-6 py-4">
                            <span className="font-bold text-indigo-700 block text-sm">INV-{po.reference_no}</span>
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-2">
                                <Building2 size={16} className="text-slate-400" />
                                <span className="font-bold text-slate-800 text-sm">{po.supplier?.name || "Unknown Supplier"}</span>
                            </div>
                        </TableCell>
                        <TableCell>
                            <span className="text-sm font-medium text-slate-600 flex items-center gap-1.5">
                                <Calendar size={14}/> {new Date(po.purchase_date).toLocaleDateString()}
                            </span>
                        </TableCell>
                        <TableCell className="text-right">
                            <span className="font-black text-slate-800 text-lg">৳ {Number(po.total_amount).toFixed(2)}</span>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <Button variant="outline" size="sm" onClick={() => openInvoiceDialog(po)} className="h-9 px-4 rounded-lg border-indigo-200 text-indigo-700 hover:bg-indigo-50 font-bold">
                            <FileText className="h-4 w-4 mr-1.5" /> View Invoice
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
                  <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchPurchases(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
                  <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchPurchases(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
                </div>
              </div>
            )}
          </div>
      </div>

      {/* Invoice Modal */}
      <Dialog open={isInvoiceOpen} onOpenChange={setIsInvoiceOpen}>
        <DialogContent className="sm:max-w-[800px] bg-slate-50 rounded-xl p-0 overflow-hidden border-0 shadow-2xl">
            {selectedInvoice && (
                <div className="flex flex-col h-[85vh]">
                    {/* Header Controls (Hidden on Print) */}
                    <div className="bg-slate-800 p-4 flex justify-between items-center text-white print:hidden">
                        <div>
                            <DialogTitle className="text-lg font-bold">Invoice: INV-{selectedInvoice.reference_no}</DialogTitle>
                        </div>
                        <div className="flex gap-3">
                            <Button variant="outline" size="sm" onClick={handlePrint} className="bg-white/10 border-white/20 hover:bg-white/20 text-white">
                                <Printer className="h-4 w-4 mr-2"/> Print
                            </Button>
                            {/* Note: Real PDF download requires html2pdf.js or backend generator. For now using print prompt */}
                            <Button size="sm" onClick={handlePrint} className="bg-indigo-600 hover:bg-indigo-700 text-white border-0">
                                <Download className="h-4 w-4 mr-2"/> Save as PDF
                            </Button>
                        </div>
                    </div>

                    {/* Actual Invoice Body - This gets printed */}
                    <div className="flex-1 overflow-y-auto p-8 bg-white" ref={invoiceRef} id="invoice-print-area">
                        <style>
                            {`
                                @media print {
                                    body * { visibility: hidden; }
                                    #invoice-print-area, #invoice-print-area * { visibility: visible; }
                                    #invoice-print-area { position: absolute; left: 0; top: 0; width: 100%; padding: 20px; }
                                    .print-border { border-color: #e2e8f0 !important; }
                                }
                            `}
                        </style>

                        {/* Invoice Header */}
                        <div className="flex justify-between items-start border-b-2 border-slate-200 pb-8 mb-8 print-border">
                            <div>
                                <h1 className="text-4xl font-black text-indigo-900 tracking-tighter uppercase">INVOICE</h1>
                                <p className="text-slate-500 font-medium mt-1 tracking-widest">INV-{selectedInvoice.reference_no}</p>
                            </div>
                            {/* Corporate Header */}
                            <div className="flex justify-between items-center pb-4 mb-6">
                                <div className="flex items-center gap-5">
                                    <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                                    
                                    <div>
                                        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Multi-tenant SaaS ERP</h1>
                                        <p className="text-sm text-slate-500 mt-1">123 Business Avenue, Chittagong, Bangladesh</p>
                                        <p className="text-sm text-slate-500">Email: tamim@multitenant-erp.com | Phone: +880 1234 567890</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Invoice Details */}
                        <div className="grid grid-cols-2 gap-12 mb-8">
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Billed To (Supplier)</p>
                                <h3 className="text-lg font-black text-slate-800">{selectedInvoice.supplier?.name}</h3>
                                <p className="text-sm text-slate-600 mt-1">{selectedInvoice.supplier?.address || 'No address provided'}</p>
                                <p className="text-sm text-slate-600 mt-1">{selectedInvoice.supplier?.phone}</p>
                            </div>
                            <div className="text-right">
                                <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
                                    <span className="font-bold">Invoice Date:</span>
                                    <span>{new Date(selectedInvoice.purchase_date).toLocaleDateString()}</span>
                                    <span className="font-bold">Payment Status:</span>
                                    <span className="uppercase font-bold text-indigo-600">{selectedInvoice.payment_status}</span>
                                    <span className="font-bold">Delivery Status:</span>
                                    <span className="uppercase font-bold text-emerald-600">{selectedInvoice.status}</span>
                                </div>
                            </div>
                        </div>

                        {/* Invoice Items Table */}
                        <div className="border border-slate-200 rounded-lg overflow-hidden mb-8 print-border">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 border-b border-slate-200 print-border">
                                    <tr>
                                        <th className="p-4 font-bold text-slate-700">Description</th>
                                        <th className="p-4 font-bold text-slate-700 text-center">Qty</th>
                                        <th className="p-4 font-bold text-slate-700 text-right">Unit Price</th>
                                        <th className="p-4 font-bold text-slate-700 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedInvoice.items?.map((item: any, index: number) => (
                                        <tr key={item.id} className={index !== selectedInvoice.items.length - 1 ? 'border-b border-slate-100 print-border' : ''}>
                                            <td className="p-4 text-slate-800 font-semibold">{item.product?.name}</td>
                                            <td className="p-4 text-center text-slate-600">{Number(item.quantity)}</td>
                                            <td className="p-4 text-right text-slate-600">৳{Number(item.unit_cost).toFixed(2)}</td>
                                            <td className="p-4 text-right text-slate-800 font-bold">৳{Number(item.subtotal).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Invoice Totals */}
                        <div className="flex justify-end mb-12">
                            <div className="w-1/2 space-y-3 text-sm">
                                <div className="flex justify-between text-slate-600">
                                    <span>Subtotal:</span>
                                    <span>৳{Number(selectedInvoice.subtotal).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <span>Discount:</span>
                                    <span>- ৳{Number(selectedInvoice.discount_amount).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-slate-600 border-b border-slate-200 pb-3 print-border">
                                    <span>Tax & Charges:</span>
                                    <span>+ ৳{(Number(selectedInvoice.tax_amount) + Number(selectedInvoice.shipping_cost) + Number(selectedInvoice.other_charges)).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xl font-black text-indigo-900 pt-1">
                                    <span>Grand Total:</span>
                                    <span>৳{Number(selectedInvoice.total_amount).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-emerald-600 pt-2">
                                    <span>Amount Paid:</span>
                                    <span>৳{Number(selectedInvoice.paid_amount).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-rose-600">
                                    <span>Balance Due:</span>
                                    <span>৳{Number(selectedInvoice.due_amount).toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="border-t-2 border-slate-200 pt-6 mt-8 print-border text-center">
                            <h4 className="font-bold text-slate-800 mb-1">Thank you for your business!</h4>
                            <p className="text-xs text-slate-500">Note: {selectedInvoice.note || 'If you have any questions concerning this invoice, please contact us.'}</p>
                        </div>
                    </div>
                </div>
            )}
        </DialogContent>
      </Dialog>
    </div>
  )
}