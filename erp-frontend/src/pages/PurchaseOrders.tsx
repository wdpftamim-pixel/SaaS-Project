import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import myLogo from '@/assets/logo_(2).png';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Plus, Search, Loader2, ChevronLeft, ChevronRight, Eye, FileText, Calendar, Building2, MoreVertical, Edit, Trash2 } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

export default function PurchaseOrders() {
  const navigate = useNavigate()
  const [purchases, setPurchases] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // View Details State
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [selectedPurchase, setSelectedPurchase] = useState<any>(null)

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
      toast.error("Failed to load purchase orders")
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

  const openViewDialog = (purchase: any) => {
    setSelectedPurchase(purchase)
    setIsViewOpen(true)
  }

  const handleDelete = async (id: number) => {
      if(window.confirm("Are you sure you want to delete this Purchase Order? This action cannot be undone.")) {
          try {
              // NOTE: Create this endpoint in your backend to handle deletion properly (including stock reversal if needed)
              const res = await axios.delete(`/purchases/${id}`, getAuthHeaders())
              if(res.data.success) {
                  toast.success("Purchase order deleted successfully");
                  fetchPurchases(currentPage, search);
              }
          } catch(error) {
              toast.error("Failed to delete purchase order. It might have linked payments.");
          }
      }
  }

  // Helper functions for badges
  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
        case 'received': return <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider">Received</span>
        case 'pending': return <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider">Pending</span>
        case 'ordered': return <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider">Ordered</span>
        case 'cancelled': return <span className="bg-rose-100 text-rose-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider">Cancelled</span>
        default: return <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider">{status}</span>
    }
  }

  const getPaymentBadge = (status: string) => {
    switch (status?.toLowerCase()) {
        case 'paid': return <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider">Paid</span>
        case 'partial': return <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider">Partial</span>
        case 'unpaid': return <span className="bg-rose-100 text-rose-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider">Unpaid</span>
        default: return <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider">{status}</span>
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <FileText className="text-indigo-600" /> Purchase Orders
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="text-indigo-600 font-bold">{totalCount}</span> purchase orders found.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search PO number or supplier..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm transition-all" />
          </div>

          <Link to="/purchase/create">
            <Button className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shrink-0 shadow-md">
              <Plus className="mr-2 h-5 w-5" /> New Purchase
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-100/50">
              <TableRow>
                <TableHead className="font-bold text-slate-600 py-4 pl-6">ORDER INFO</TableHead>
                <TableHead className="font-bold text-slate-600">SUPPLIER</TableHead>
                <TableHead className="font-bold text-slate-600 text-center">STATUS</TableHead>
                <TableHead className="font-bold text-slate-600 text-right">PAYMENT</TableHead>
                <TableHead className="font-bold text-slate-600 text-center pr-6 w-24">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-indigo-600" /> Loading orders...</TableCell></TableRow>
              ) : purchases.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500 font-medium">No purchase orders found.</TableCell></TableRow>
              ) : (
                purchases.map((po) => (
                  <TableRow key={po.id} className="hover:bg-white transition-colors border-b border-slate-50">
                    <TableCell className="pl-6 py-4">
                        <div className="flex flex-col gap-1">
                            <span className="font-bold text-indigo-700 text-sm cursor-pointer hover:underline" onClick={() => openViewDialog(po)}>{po.reference_no}</span>
                            <span className="text-xs text-slate-500 font-semibold flex items-center gap-1"><Calendar size={12}/> {new Date(po.purchase_date).toLocaleDateString()}</span>
                        </div>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                <Building2 size={14} />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-bold text-slate-800 text-sm">{po.supplier?.name || "Unknown Supplier"}</span>
                                {po.supplier?.phone && <span className="text-[10px] text-slate-500">{po.supplier.phone}</span>}
                            </div>
                        </div>
                    </TableCell>
                    <TableCell className="text-center">
                        <div className="flex flex-col gap-2 items-center">
                            {getStatusBadge(po.status)}
                            {getPaymentBadge(po.payment_status)}
                        </div>
                    </TableCell>
                    <TableCell className="text-right">
                        <div className="flex flex-col gap-0.5">
                            <span className="font-black text-slate-800">৳ {Number(po.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            <span className="text-xs font-bold text-emerald-600">Paid: ৳ {Number(po.paid_amount).toLocaleString('en-IN')}</span>
                            {Number(po.due_amount) > 0 && <span className="text-[10px] font-bold text-rose-600">Due: ৳ {Number(po.due_amount).toLocaleString('en-IN')}</span>}
                        </div>
                    </TableCell>
                    <TableCell className="text-center pr-6">
                        
                        {/* REAL WORLD ERP ACTION MENU */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg">
                                    <span className="sr-only">Open menu</span>
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40 rounded-xl shadow-xl border-slate-100 bg-white">
                                <DropdownMenuItem onClick={() => openViewDialog(po)} className="cursor-pointer font-medium text-slate-700 focus:bg-indigo-50 focus:text-indigo-700">
                                    <Eye className="mr-2 h-4 w-4" /> View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                    onClick={() => navigate(`/purchase/edit/${po.id}`)} 
                                    className="cursor-pointer font-medium text-slate-700 focus:bg-amber-50 focus:text-amber-700"
                                >
                                    <Edit className="mr-2 h-4 w-4" /> Edit Order
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                    onClick={() => handleDelete(po.id)}
                                    className="cursor-pointer font-medium text-rose-600 focus:bg-rose-50 focus:text-rose-700"
                                >
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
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
        
        {/* Pagination */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchPurchases(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchPurchases(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* View Details Dialog  */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="sm:max-w-[850px] bg-slate-50 p-0 overflow-hidden border-0 shadow-2xl rounded-xl">
            {selectedPurchase && (
                <div className="flex flex-col max-h-[85vh]">
                    
                    {/* THE ULTIMATE PRINT CSS */}
                    <style>
                        {`
                            @media print {
                                body * { visibility: hidden; }
                                #root { display: none !important; }
                                [data-radix-portal], [data-state="open"][class*="fixed"] { position: static !important; display: block !important; background: transparent !important; }
                                div[role="dialog"] { position: absolute !important; left: 0 !important; top: 0 !important; margin: 0 !important; padding: 0 !important; transform: none !important; width: 100vw !important; max-width: 100vw !important; box-shadow: none !important; border: none !important; background: white !important; }
                                #po-print-area, #po-print-area * { visibility: visible; }
                                #po-print-area { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; padding: 20px !important; height: auto !important; overflow: visible !important; background: white !important; color: black !important; }
                                table { border-collapse: collapse !important; width: 100% !important; }
                                th, td { border: 1px solid #1e293b !important; padding: 8px !important; color: black !important;}
                                th { background-color: #f1f5f9 !important; -webkit-print-color-adjust: exact; }
                                .print-hidden { display: none !important; }
                            }
                        `}
                    </style>

                    {/* UI Header (Hidden on Print) */}
                    <div className="bg-slate-900 p-4 flex justify-between items-center text-white shrink-0 print-hidden">
                        <DialogTitle className="text-lg font-bold tracking-wide">Purchase Order Document</DialogTitle>
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsViewOpen(false)} className="h-9 border-slate-600 text-slate-300 hover:text-white hover:bg-slate-800">Close</Button>
                            <Button onClick={() => window.print()} className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-bold border-0">
                                <FileText className="h-4 w-4 mr-2" /> Print PO
                            </Button>
                        </div>
                    </div>

                    {/* ACTUAL REPORT AREA - THIS WILL PRINT */}
                    <div id="po-print-area" className="flex-1 overflow-y-auto bg-white p-8 sm:p-12 custom-scrollbar text-slate-800">
                            {/* Corporate Header */}
                            <div className="flex justify-between items-center border-b-2 border-slate-800 pb-4 mb-6">
                                <div className="flex items-center gap-5">
                                    <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                                    
                                    <div>
                                        <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">Multi-tenant SaaS ERP</h1>
                                        <p className="text-sm text-slate-500 mt-1">123 Business Avenue, Chittagong, Bangladesh</p>
                                        <p className="text-sm text-slate-500">Email: tamim@multitenant-erp.com | Phone: +880 1234 567890</p>
                                    </div>
                                </div>
                                <div className="mt-6 inline-block bg-slate-100 px-6 py-2 border border-slate-300">
                                    <h2 className="text-.5xl font-bold uppercase tracking-widest">Purchase Order</h2>
                                </div>
                            </div>

                        {/* PO Info */}
                        <div className="flex justify-between items-start mb-8 text-sm">
                            <div className="space-y-1 w-1/2 pr-4 border-r border-slate-300">
                                <p className="font-bold text-slate-500 uppercase tracking-wider text-xs mb-2">Supplier (To):</p>
                                <p className="font-black text-lg text-slate-900">{selectedPurchase.supplier?.name}</p>
                                <p className="font-medium">Address: {selectedPurchase.supplier?.address || 'N/A'}</p>
                                <p className="font-medium">Phone: {selectedPurchase.supplier?.phone || 'N/A'}</p>
                            </div>
                            <div className="space-y-1 w-1/2 pl-4 text-right">
                                <p className="font-medium"><span className="font-bold">PO Number:</span> {selectedPurchase.reference_no}</p>
                                <p className="font-medium"><span className="font-bold">Date:</span> {new Date(selectedPurchase.purchase_date).toLocaleDateString()}</p>
                                <p className="font-medium"><span className="font-bold">Delivery Location:</span> Main Warehouse</p>
                                <p className="font-medium"><span className="font-bold">Status:</span> <span className="uppercase">{selectedPurchase.status}</span></p>
                            </div>
                        </div>

                        {/* Order Items Table */}
                        <div className="mb-8">
                            <table className="w-full text-sm border-collapse border border-slate-800">
                                <thead>
                                    <tr className="bg-slate-100">
                                        <th className="border border-slate-800 p-2.5 text-center font-bold w-12">Sl.</th>
                                        <th className="border border-slate-800 p-2.5 text-left font-bold">Item Description</th>
                                        <th className="border border-slate-800 p-2.5 text-center font-bold w-24">Qty</th>
                                        <th className="border border-slate-800 p-2.5 text-right font-bold w-32">Unit Price (৳)</th>
                                        <th className="border border-slate-800 p-2.5 text-right font-bold w-32">Amount (৳)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedPurchase.items?.map((item: any, idx: number) => (
                                        <tr key={idx}>
                                            <td className="border border-slate-300 p-2.5 text-center">{idx + 1}</td>
                                            <td className="border border-slate-300 p-2.5 font-semibold">{item.product?.name || 'N/A'}</td>
                                            <td className="border border-slate-300 p-2.5 text-center">{Number(item.quantity)}</td>
                                            <td className="border border-slate-300 p-2.5 text-right">{Number(item.unit_cost).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                            <td className="border border-slate-300 p-2.5 text-right font-bold">{Number(item.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Calculation Area */}
                        <div className="flex justify-between items-start mb-12 text-sm">
                            <div className="w-1/2 pr-8">
                                <p className="font-bold text-slate-500 uppercase tracking-wider text-xs mb-1">Terms & Conditions:</p>
                                <p className="p-3 border border-slate-300 bg-slate-50 italic text-slate-600 min-h-[80px]">
                                    {selectedPurchase.note || "1. Please deliver goods within the agreed timeframe.\n2. Defective items will be returned at supplier's cost."}
                                </p>
                            </div>
                            <div className="w-1/2">
                                <table className="w-full text-sm border-collapse border border-slate-800">
                                    <tbody>
                                        <tr>
                                            <td className="border border-slate-300 p-2 font-bold bg-slate-50">Subtotal</td>
                                            <td className="border border-slate-300 p-2 text-right">৳ {Number(selectedPurchase.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                        </tr>
                                        <tr>
                                            <td className="border border-slate-300 p-2 font-bold bg-slate-50">Discount</td>
                                            <td className="border border-slate-300 p-2 text-right">- ৳ {Number(selectedPurchase.discount_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                        </tr>
                                        <tr>
                                            <td className="border border-slate-300 p-2 font-bold bg-slate-50">Tax & Charges</td>
                                            <td className="border border-slate-300 p-2 text-right">+ ৳ {(Number(selectedPurchase.tax_amount) + Number(selectedPurchase.shipping_cost) + Number(selectedPurchase.other_charges)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                        </tr>
                                        <tr>
                                            <td className="border border-slate-800 p-2 font-black bg-slate-200 uppercase">Grand Total</td>
                                            <td className="border border-slate-800 p-2 text-right font-black text-lg">৳ {Number(selectedPurchase.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Signatures */}
                        <div className="mt-16 pt-8 flex justify-between items-end">
                            <div className="w-48 border-t border-slate-800 pt-2 text-center">
                                <p className="font-bold text-sm">Prepared By</p>
                                 <p className="text-xs text-slate-500 italic mt-1">Tamim Hasan</p>
                            </div>
                            <div className="w-48 border-t border-slate-800 pt-2 text-center">
                                <p className="font-bold text-sm">Authorized Signature</p>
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