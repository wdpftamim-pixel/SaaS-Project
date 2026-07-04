import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import myLogo from '@/assets/logo_(2).png';
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, Loader2, ChevronLeft, ChevronRight, Eye, Printer, Calendar, UserCircle, MoreVertical, FileText, CheckCircle2, AlertCircle, Edit, Trash2, Truck } from "lucide-react"
import { Link, useNavigate } from "react-router-dom" 

export default function AllSales() {
  const [sales, setSales] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // View Invoice States
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [selectedSale, setSelectedSale] = useState<any>(null)
  const [isInvoiceLoading, setIsInvoiceLoading] = useState(false)
  const [autoPrint, setAutoPrint] = useState(false) // Auto print trigger

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchSales = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/sales?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        const data = res.data.sales;
        setSales(data.data || [])
        setCurrentPage(data.current_page || 1)
        setLastPage(data.last_page || 1)
        setTotalCount(data.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load sales")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSales(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchSales(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const openInvoiceDialog = async (id: number, triggerPrint = false) => {
    setIsViewOpen(true)
    setIsInvoiceLoading(true)
    setAutoPrint(triggerPrint) // Set intent to print
    
    try {
        const res = await axios.get(`/sales/${id}`, getAuthHeaders())
        if (res.data.success) {
            setSelectedSale(res.data.data)
        }
    } catch (error) {
        toast.error("Failed to load invoice details")
        setIsViewOpen(false)
    } finally {
        setIsInvoiceLoading(false)
    }
  }

  useEffect(() => {
      if (!isInvoiceLoading && selectedSale && autoPrint) {
          const timer = setTimeout(() => {
              window.print()
              setAutoPrint(false) // Reset after printing
          }, 300)
          return () => clearTimeout(timer)
      }
  }, [isInvoiceLoading, selectedSale, autoPrint])

  // --- GENERATE CHALLAN LOGIC ---
  const handleGenerateChallan = async (id: number) => {
      const loadingToast = toast.loading("Preparing delivery challan...");
      try {
          const res = await axios.get(`/sales/${id}`, getAuthHeaders());
          if (res.data.success) {
              toast.dismiss(loadingToast);
   
              navigate('/sales/delivery-notes/create', { state: { convertData: res.data.data } });
          }
      } catch(e) {
          toast.dismiss(loadingToast);
          toast.error("Failed to load details for challan generation");
      }
  }

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
        case 'completed': return <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit"><CheckCircle2 size={12}/> Completed</span>
        case 'held': return <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit"><AlertCircle size={12}/> Held/Draft</span>
        case 'cancelled': return <span className="bg-rose-100 text-rose-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit"><AlertCircle size={12}/> Cancelled</span>
        default: return <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">{status}</span>
    }
  }

  const getPaymentBadge = (status: string) => {
    switch (status?.toLowerCase()) {
        case 'paid': return <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">Paid</span>
        case 'partial': return <span className="bg-orange-50 border border-orange-200 text-orange-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">Partial</span>
        case 'unpaid': return <span className="bg-rose-50 border border-rose-200 text-rose-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">Unpaid</span>
        default: return <span className="bg-slate-50 border border-slate-200 text-slate-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">{status}</span>
    }
  }
  
  const handleDelete = async (id: number) => {
      if (!window.confirm("Are you sure you want to delete/void this invoice? This will restore the stock and reverse customer balances.")) return;
      
      try {
          const res = await axios.delete(`/sales/${id}`, getAuthHeaders());
          if (res.data.success) {
              toast.success("Invoice deleted successfully");
              fetchSales(currentPage, search);
          }
      } catch (error: any) {
          toast.error(error.response?.data?.message || "Failed to delete invoice");
      }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <FileText className="text-indigo-600" /> Sales & Invoices
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="text-indigo-600 font-bold">{totalCount}</span> invoices found.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search Invoice No or Customer..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm transition-all" />
          </div>

          <Link to="/sales/create">
            <Button className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0 shadow-md">
              Create Invoice
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-100/50">
              <TableRow>
                <TableHead className="font-bold text-slate-600 py-4 pl-6">INVOICE INFO</TableHead>
                <TableHead className="font-bold text-slate-600">CUSTOMER</TableHead>
                <TableHead className="font-bold text-slate-600">STATUS</TableHead>
                <TableHead className="font-bold text-slate-600 text-right">AMOUNT & PAYMENT</TableHead>
                <TableHead className="font-bold text-slate-600 text-center pr-6 w-24">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-indigo-600" /> Loading invoices...</TableCell></TableRow>
              ) : sales.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500 font-medium">No sales found.</TableCell></TableRow>
              ) : (
                sales.map((sale) => (
                  <TableRow key={sale.id} className="hover:bg-white transition-colors border-b border-slate-50">
                    <TableCell className="pl-6 py-4">
                        <div className="flex flex-col gap-1">
                            <span onClick={() => openInvoiceDialog(sale.id, false)} className="font-bold text-indigo-700 text-sm cursor-pointer hover:underline">{sale.invoice_no}</span>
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
                    <TableCell>
                        <div className="flex flex-col gap-2 items-start">
                            {getStatusBadge(sale.status)}
                        </div>
                    </TableCell>
                    <TableCell className="text-right">
                        <div className="flex flex-col gap-1 items-end">
                            <span className="font-black text-slate-800 text-base">৳ {Number(sale.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            <div className="flex items-center gap-2">
                                {getPaymentBadge(sale.payment_status)}
                                {Number(sale.due_amount) > 0 && <span className="text-[10px] font-bold text-rose-600">Due: ৳ {Number(sale.due_amount).toLocaleString('en-IN')}</span>}
                            </div>
                        </div>
                    </TableCell>
                    <TableCell className="text-center pr-6">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg">
                                    <span className="sr-only">Open menu</span>
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-xl border-slate-100 bg-white">
                                <DropdownMenuItem onClick={() => openInvoiceDialog(sale.id, false)} className="cursor-pointer font-medium text-slate-700 focus:bg-indigo-50 focus:text-indigo-700">
                                    <Eye className="mr-2 h-4 w-4" /> View Invoice
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => openInvoiceDialog(sale.id, true)} className="cursor-pointer font-medium text-slate-700 focus:bg-emerald-50 focus:text-emerald-700">
                                    <Printer className="mr-2 h-4 w-4" /> Print / PDF
                                </DropdownMenuItem>
                                
                                <div className="h-px bg-slate-100 my-1 mx-2"></div>
                                
                                {/* --- NEW: GENERATE CHALLAN BUTTON --- */}
                                <DropdownMenuItem onClick={() => handleGenerateChallan(sale.id)} className="cursor-pointer font-bold text-orange-600 bg-orange-50/50 hover:bg-orange-100 focus:bg-orange-100 focus:text-orange-700">
                                    <Truck className="mr-2 h-4 w-4" /> Generate Challan
                                </DropdownMenuItem>

                                <div className="h-px bg-slate-100 my-1 mx-2"></div>
                                
                                {/* Edit & Delete Options */}
                                {sale.has_returns ? (
                                    <DropdownMenuItem disabled className="opacity-50 cursor-not-allowed font-medium text-slate-400" title="Cannot edit an invoice that has returned items.">
                                        <Edit className="mr-2 h-4 w-4" /> Edit Locked (Returned)
                                    </DropdownMenuItem>
                                ) : (
                                    <Link to={`/sales/edit/${sale.id}`}>
                                        <DropdownMenuItem className="cursor-pointer font-medium text-blue-600 focus:bg-blue-50 focus:text-blue-700">
                                            <Edit className="mr-2 h-4 w-4" /> Edit Invoice
                                        </DropdownMenuItem>
                                    </Link>
                                )}
                                
                                <DropdownMenuItem onClick={() => handleDelete(sale.id)} className="cursor-pointer font-medium text-rose-600 focus:bg-rose-50 focus:text-rose-700">
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete / Void
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchSales(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchSales(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

     {/* VIEW INVOICE DIALOG - PURE BLACK & WHITE CORPORATE FORMAT */}
      <Dialog open={isViewOpen} onOpenChange={(open) => { setIsViewOpen(open); if(!open) setAutoPrint(false); }}>
        <DialogContent className="sm:max-w-[900px] bg-white p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
            
            {isInvoiceLoading ? (
                <div className="flex flex-col justify-center items-center h-96">
                    <Loader2 className="h-10 w-10 animate-spin text-slate-800 mb-4" />
                    <p className="text-slate-500 font-medium">Loading Invoice Data...</p>
                </div>
            ) : selectedSale && (
                <div className="flex flex-col max-h-[85vh] print:h-auto print:max-h-none print:overflow-visible">
                    
                    <style>
                        {`
                            @media print {
                                @page { margin: 5mm; size: A4 portrait; }
                                body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; background: white !important; margin: 0; padding: 0;}
                                
                                body * { visibility: hidden; }
                                #root, .print-hidden { display: none !important; }
                                
                                [data-radix-portal] { position: static !important; display: block !important; }
                                div[role="dialog"] { position: absolute !important; left: 0 !important; top: 0 !important; margin: 0 !important; padding: 0 !important; width: 100vw !important; max-width: 100vw !important; box-shadow: none !important; border: none !important; background: white !important; transform: none !important; overflow: visible !important; height: auto !important; max-height: none !important;}
                                
                                #invoice-print-area { visibility: visible !important; position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; padding: 0px !important; margin: 0 !important; background: white !important; height: auto !important; overflow: visible !important;}
                                #invoice-print-area * { visibility: visible !important; color: black !important; }
                                
                                .print-exact { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                                .print-border { border-color: black !important; }
                                .print-bg-gray { background-color: #f3f4f6 !important; }
                            }
                        `}
                    </style>

                    <div className="bg-slate-900 p-4 flex justify-between items-center text-white shrink-0 print-hidden">
                        <DialogTitle className="text-lg font-bold tracking-wide">Tax Invoice: {selectedSale.invoice_no}</DialogTitle>
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsViewOpen(false)} className="h-9 border-slate-600 text-slate-300 hover:text-white hover:bg-slate-800">Close</Button>
                            <Button onClick={() => window.print()} className="h-9 bg-slate-800 hover:bg-black text-white font-bold border-0 shadow-lg">
                                <Printer className="h-4 w-4 mr-2" /> Print PDF
                            </Button>
                        </div>
                    </div>

                    <div id="invoice-print-area" className="flex-1 overflow-y-auto bg-white p-8 sm:p-12 print:p-6 custom-scrollbar text-black print:overflow-visible">
                        
                        <div className="max-w-4xl mx-auto">
                            {/* Header Section */}
                            <div className="flex justify-between items-start border-b-[3px] border-black pb-6 mb-6 print:pb-3 print:mb-4 print-border">
                               {/* Corporate Header */}
                                <div className="flex justify-between items-center pb-4 mb-6">
                                    <div className="flex items-center gap-5">
                                        <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                                        
                                        <div>
                                            <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Multi-tenant SaaS ERP</h1>
                                            <p className="text-sm text-slate-500 mt-1">123 Business Avenue, Chittagong, Bangladesh</p>
                                            <p className="text-sm text-slate-500">Email: tamim@multitenant-erp.com <br /> Phone: +880 1234 567890</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right space-y-2">
                                    <h2 className="text-4xl font-light tracking-widest text-black uppercase mb-2">Invoice</h2>
                                    <table className="ml-auto text-sm">
                                        <tbody>
                                            <tr>
                                                <td className="pr-4 font-bold text-black uppercase text-xs tracking-wider text-right py-1">Invoice No:</td>
                                                <td className="font-bold text-black text-right">{selectedSale.invoice_no}</td>
                                            </tr>
                                            <tr>
                                                <td className="pr-4 font-bold text-black uppercase text-xs tracking-wider text-right py-1">Date:</td>
                                                <td className="font-bold text-black text-right">{new Date(selectedSale.sale_date).toLocaleDateString('en-GB')}</td>
                                            </tr>
                                            <tr>
                                                <td className="pr-4 font-bold text-black uppercase text-xs tracking-wider text-right py-1">Status:</td>
                                                <td className="font-black uppercase text-right text-black">{selectedSale.payment_status}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Billing Info Section */}
                            <div className="mb-6 print:mb-4 flex justify-between">
                                <div className="w-1/2">
                                    <h3 className="text-xs font-bold text-black uppercase tracking-widest mb-2 border-b border-black inline-block pb-1">Billed To</h3>
                                    {selectedSale.customer ? (
                                        <div className="space-y-1 mt-2">
                                            <p className="font-black text-xl text-black">{selectedSale.customer.name}</p>
                                            {selectedSale.customer.phone && <p className="text-sm font-medium text-black">Phone: {selectedSale.customer.phone}</p>}
                                            {selectedSale.customer.email && <p className="text-sm font-medium text-black">Email: {selectedSale.customer.email}</p>}
                                            {selectedSale.customer.address && <p className="text-sm font-medium text-black max-w-xs mt-1">{selectedSale.customer.address}</p>}
                                        </div>
                                    ) : (
                                        <p className="font-black text-xl text-black mt-2">Walk-in Customer</p>
                                    )}
                                </div>
                                <div className="w-1/2 text-right">
                                    <h3 className="text-xs font-bold text-black uppercase tracking-widest mb-2 border-b border-black inline-block pb-1">Payment Info</h3>
                                    <p className="text-sm font-medium text-black mt-2">Method: <span className="font-bold text-black capitalize">{selectedSale.payments && selectedSale.payments.length > 0 ? (selectedSale.payments[0].method === 'mobile_banking' ? 'Mobile' : selectedSale.payments[0].method) : 'Unpaid'}</span></p>
                                    <p className="text-sm font-medium text-black mt-1">Currency: <span className="font-bold text-black">BDT (৳)</span></p>
                                </div>
                            </div>

                            {/* Items Table */}
                            <div className="mb-8 print:mb-4 border border-black rounded-lg overflow-hidden print-border print-exact">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-100 text-black print-bg-gray">
                                        <tr>
                                            <th className="py-2 px-4 print:py-1 print:px-2 font-bold border-b border-black w-12 text-center">#</th>
                                            <th className="py-2 px-4 print:py-1 print:px-2 font-bold border-b border-black">Item Description</th>
                                            <th className="py-2 px-4 print:py-1 print:px-2 font-bold border-b border-black text-center w-24">Qty</th>
                                            <th className="py-2 px-4 print:py-1 print:px-2 font-bold border-b border-black text-right w-28">Rate</th>
                                            <th className="py-2 px-4 print:py-1 print:px-2 font-bold border-b border-black text-right w-24">Disc.</th>
                                            <th className="py-2 px-4 print:py-1 print:px-2 font-bold border-b border-black text-right w-28">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 print-border">
                                        {selectedSale.items?.map((item: any, idx: number) => (
                                            <tr key={idx} className="bg-white">
                                                <td className="py-2 px-4 print:py-1 print:px-2 text-center font-medium text-black border-b border-slate-200">{idx + 1}</td>
                                                <td className="py-2 px-4 print:py-1 print:px-2 border-b border-slate-200">
                                                    <p className="font-bold text-black">{item.product_name}</p>
                                                </td>
                                                <td className="py-2 px-4 print:py-1 print:px-2 text-center font-bold text-black border-b border-slate-200">{Number(item.quantity)}</td>
                                                <td className="py-2 px-4 print:py-1 print:px-2 text-right font-medium text-black border-b border-slate-200">{Number(item.unit_price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                                <td className="py-2 px-4 print:py-1 print:px-2 text-right font-medium text-black border-b border-slate-200">{Number(item.discount) > 0 ? Number(item.discount).toFixed(2) : '-'}</td>
                                                <td className="py-2 px-4 print:py-1 print:px-2 text-right font-bold text-black border-b border-slate-200">{Number(item.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-start mb-8 print:mb-2 break-inside-avoid">
                                <div className="w-1/2 pr-12">
                                    <h3 className="text-xs font-bold text-black uppercase tracking-widest mb-2 border-b border-black inline-block pb-1">Terms & Notes</h3>
                                    <p className="text-xs text-black leading-relaxed p-3 print:p-2 border border-black print-border mt-2">
                                        {selectedSale.note || "1. Goods once sold cannot be returned without a valid receipt.\n2. Please make all cheques payable to 'Multi-Tenant SaaS ERP'.\n3. Thank you for your business!"}
                                    </p>
                                </div>
                                <div className="w-1/2">
                                    <div className="p-4 border border-black print-border print-exact">
                                        <table className="w-full text-sm">
                                            <tbody>
                                                <tr>
                                                    <td className="py-1.5 print:py-0.5 text-black font-bold">Subtotal</td>
                                                    <td className="py-1.5 print:py-0.5 text-right font-bold text-black">৳ {Number(selectedSale.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                                </tr>
                                                {Number(selectedSale.cart_discount) > 0 && (
                                                    <tr>
                                                        <td className="py-1.5 print:py-0.5 text-black font-bold">Order Discount</td>
                                                        <td className="py-1.5 print:py-0.5 text-right font-bold text-black">- ৳ {Number(selectedSale.cart_discount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                                    </tr>
                                                )}
                                                {Number(selectedSale.tax_amount) > 0 && (
                                                    <tr>
                                                        <td className="py-1.5 print:py-0.5 text-black font-bold">Tax / VAT</td>
                                                        <td className="py-1.5 print:py-0.5 text-right font-bold text-black">+ ৳ {Number(selectedSale.tax_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                                    </tr>
                                                )}
                                                <tr>
                                                    <td colSpan={2} className="py-1.5 print:py-0.5">
                                                        <div className="border-t-2 border-black print-border"></div>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td className="py-2 text-black font-black uppercase tracking-wider text-base">Grand Total</td>
                                                    <td className="py-2 text-right font-black text-xl text-black">৳ {Number(selectedSale.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                                </tr>
                                                <tr>
                                                    <td className="py-1.5 pt-2 text-black font-bold border-t border-black print-border">Amount Paid</td>
                                                    <td className="py-1.5 pt-2 text-right font-bold text-black border-t border-black print-border">৳ {Number(selectedSale.paid_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                                </tr>
                                                {Number(selectedSale.due_amount) > 0 && (
                                                    <tr>
                                                        <td className="py-1.5 text-black font-black uppercase tracking-wider">Due Balance</td>
                                                        <td className="py-1.5 text-right font-black text-black text-lg">৳ {Number(selectedSale.due_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            {/* SIGNATURE SECTION ALIGNED */}
                            <div className="flex justify-between items-end pt-12 mt-12 print:pt-8 print:mt-8 break-inside-avoid h-24">
                                <div className="w-48 self-end">
                                    <div className="border-t border-black pt-2 text-center">
                                        <p className="font-bold text-sm text-black">Customer Signature</p>
                                    </div>
                                </div>
                                <div className="w-48 self-end">
                                    <div className="border-t border-black pt-2 text-center">
                                        <p className="font-bold text-sm text-black">Authorized Signatory</p>
                                    </div>
                                </div>
                            </div>

                            <div className="text-center mt-8 print:mt-4 text-xs text-black italic break-inside-avoid">
                                This is a computer generated invoice and requires no physical signature.
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </DialogContent>
      </Dialog>
    </div>
  )
}