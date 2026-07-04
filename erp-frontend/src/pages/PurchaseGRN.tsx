import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import myLogo from '@/assets/logo_(2).png';
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Search, Loader2, ChevronLeft, ChevronRight, PackageCheck, ClipboardCheck, Truck, Printer } from "lucide-react"

export default function PurchaseGRN() {
  const [purchases, setPurchases] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isViewOpen, setIsViewOpen] = useState(false)
  const [selectedGRN, setSelectedGRN] = useState<any>(null)
  const [isReceiving, setIsReceiving] = useState(false)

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
      toast.error("Failed to load GRN data")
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

  const openGRNDialog = (purchase: any) => {
    setSelectedGRN(purchase)
    setIsViewOpen(true)
  }

  const handleReceiveGoods = async () => {
    if (!selectedGRN) return
    if (!window.confirm("Are you sure you want to receive these goods? This will increase your inventory stock.")) return

    setIsReceiving(true)
    try {
        const res = await axios.put(`/purchases/${selectedGRN.id}/receive`, {}, getAuthHeaders())
        if (res.data.success) {
            toast.success(res.data.message)
            setIsViewOpen(false)
            fetchPurchases(currentPage, search) // Refresh
        }
    } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to receive goods")
    } finally {
        setIsReceiving(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <PackageCheck className="text-emerald-600" /> Goods Receipt Note (GRN)
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Verify and receive ordered items into inventory stock.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input type="text" placeholder="Search PO number..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-emerald-50/50">
              <TableRow>
                <TableHead className="font-bold text-emerald-800 py-4 pl-6">PO REFERENCE</TableHead>
                <TableHead className="font-bold text-emerald-800">SUPPLIER</TableHead>
                <TableHead className="font-bold text-emerald-800">ORDER DATE</TableHead>
                <TableHead className="font-bold text-emerald-800 text-center">GRN STATUS</TableHead>
                <TableHead className="font-bold text-emerald-800 text-right pr-6">ACTION</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-emerald-600" /> Loading orders...</TableCell></TableRow>
              ) : purchases.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-500 font-medium">No purchase orders found.</TableCell></TableRow>
              ) : (
                purchases.map((po) => (
                  <TableRow key={po.id} className="hover:bg-emerald-50/30 transition-colors border-b border-slate-50">
                    <TableCell className="pl-6 py-4 font-bold text-slate-800 text-sm">
                        {po.reference_no}
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                            <Truck size={14} className="text-slate-400" />
                            <span className="font-bold text-slate-700 text-sm">{po.supplier?.name || "Unknown"}</span>
                        </div>
                    </TableCell>
                    <TableCell className="text-slate-600 font-medium text-sm">
                        {new Date(po.purchase_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-center">
                        {po.status === 'received' ? (
                            <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 w-max mx-auto">
                                <ClipboardCheck size={12} /> Received
                            </span>
                        ) : (
                            <span className="bg-amber-100 text-amber-700 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider w-max mx-auto block">
                                Pending Receipt
                            </span>
                        )}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                        {po.status === 'received' ? (
                            <Button variant="outline" size="sm" onClick={() => openGRNDialog(po)} className="h-9 px-3 rounded-lg border-emerald-200 text-emerald-700 hover:bg-emerald-50 font-bold">
                                <Printer className="h-4 w-4 mr-1.5" /> View GRN
                            </Button>
                        ) : (
                            <Button size="sm" onClick={() => openGRNDialog(po)} className="h-9 px-3 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold">
                                <PackageCheck className="h-4 w-4 mr-1.5" /> Receive
                            </Button>
                        )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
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

     {/* GRN Details/Action Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="sm:max-w-[800px] bg-slate-50 p-0 overflow-hidden border-0 shadow-2xl rounded-xl">
            {selectedGRN && (
                <div className="flex flex-col max-h-[85vh]">
                    
                    {/* THE ULTIMATE PRINT CSS */}
                    <style>
                        {`
                            @media print {
                                body * { visibility: hidden; }
                                #root { display: none !important; }
                                [data-radix-portal], [data-state="open"][class*="fixed"] { position: static !important; display: block !important; background: transparent !important; }
                                div[role="dialog"] { position: absolute !important; left: 0 !important; top: 0 !important; margin: 0 !important; padding: 0 !important; transform: none !important; width: 100vw !important; max-width: 100vw !important; box-shadow: none !important; border: none !important; background: white !important; }
                                #grn-print-area, #grn-print-area * { visibility: visible; }
                                #grn-print-area { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; padding: 20px !important; height: auto !important; overflow: visible !important; background: white !important; color: black !important; }
                                table { border-collapse: collapse !important; width: 100% !important; }
                                th, td { border: 1px solid #1e293b !important; padding: 8px !important; color: black !important;}
                                th { background-color: #f1f5f9 !important; -webkit-print-color-adjust: exact; }
                                .print-hidden { display: none !important; }
                            }
                        `}
                    </style>

                    {/* UI Header (Hidden on Print) */}
                    <div className="bg-slate-900 p-4 flex justify-between items-center text-white shrink-0 print-hidden">
                        <DialogTitle className="text-lg font-bold tracking-wide">GRN Document</DialogTitle>
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsViewOpen(false)} className="h-9 border-slate-600 text-slate-300 hover:text-white hover:bg-slate-800">Close</Button>
                            
                            {selectedGRN.status === 'received' ? (
                                <Button onClick={() => window.print()} className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-bold border-0">
                                    <Printer className="h-4 w-4 mr-2" /> Print GRN
                                </Button>
                            ) : (
                                <Button onClick={handleReceiveGoods} disabled={isReceiving} className="h-9 bg-slate-700 hover:bg-slate-600 text-white font-bold border-0">
                                    {isReceiving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <><PackageCheck className="h-4 w-4 mr-2" /> Confirm Receipt</>}
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* ACTUAL REPORT AREA - THIS WILL PRINT */}
                    <div id="grn-print-area" className="flex-1 overflow-y-auto bg-white p-8 sm:p-12 custom-scrollbar text-slate-800">
                        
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
                                <h2 className="text-.5xl font-bold uppercase tracking-widest">(GRN)</h2>
                            </div>
                        </div>
                        {/* Document Info */}
                        <div className="flex justify-between items-start mb-8 text-sm">
                            <div className="space-y-1 w-1/2 pr-4">
                                <p className="font-bold text-slate-500 uppercase tracking-wider text-xs mb-2">Received From:</p>
                                <p className="font-black text-lg text-slate-900">{selectedGRN.supplier?.name}</p>
                                <p className="font-medium">Phone: {selectedGRN.supplier?.phone || 'N/A'}</p>
                            </div>
                            <div className="space-y-1 w-1/2 pl-4 text-right">
                                <p className="font-medium"><span className="font-bold">PO Ref No:</span> {selectedGRN.reference_no}</p>
                                <p className="font-medium"><span className="font-bold">Order Date:</span> {new Date(selectedGRN.purchase_date).toLocaleDateString()}</p>
                                <p className="font-medium"><span className="font-bold">Receipt Date:</span> {selectedGRN.status === 'received' ? new Date().toLocaleDateString() : 'Pending'}</p>
                            </div>
                        </div>

                        {/* Items Table */}
                        <div className="mb-12">
                            <table className="w-full text-sm border-collapse border border-slate-800">
                                <thead>
                                    <tr className="bg-slate-100">
                                        <th className="border border-slate-800 p-2.5 text-center font-bold w-12">Sl.</th>
                                        <th className="border border-slate-800 p-2.5 text-left font-bold">Product Name / Description</th>
                                        <th className="border border-slate-800 p-2.5 text-center font-bold w-32">Ordered Qty</th>
                                        <th className="border border-slate-800 p-2.5 text-center font-bold w-32">Received Qty</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedGRN.items?.map((item: any, idx: number) => (
                                        <tr key={idx}>
                                            <td className="border border-slate-300 p-2.5 text-center">{idx + 1}</td>
                                            <td className="border border-slate-300 p-2.5 font-semibold">{item.product?.name || 'N/A'}</td>
                                            <td className="border border-slate-300 p-2.5 text-center">{Number(item.quantity)}</td>
                                            <td className="border border-slate-300 p-2.5 text-center font-bold">
                                                {selectedGRN.status === 'received' ? Number(item.quantity) : "0"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Signatures */}
                        <div className="mt-20 pt-8 flex justify-between items-end">
                            <div className="w-48 border-t border-slate-800 pt-2 text-center">
                                <p className="font-bold text-sm">Delivered By</p>
                                <p className="text-xs text-slate-500">(Supplier/Driver)</p>
                            </div>
                            <div className="w-48 border-t border-slate-800 pt-2 text-center">
                                <p className="font-bold text-sm">Received By</p>
                                <p className="text-xs text-slate-500">(Store Manager)</p>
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