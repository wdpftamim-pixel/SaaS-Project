import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import myLogo from '@/assets/logo_(2).png';
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, Loader2, ChevronLeft, ChevronRight, Eye, Printer, Calendar, UserCircle, MoreVertical, CheckCircle2, Clock, XCircle, Trash2, Truck } from "lucide-react"
import { Link } from "react-router-dom"

export default function DeliveryNotes() {
  const [deliveryNotes, setDeliveryNotes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // View Modal States
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [selectedNote, setSelectedNote] = useState<any>(null)
  const [isNoteLoading, setIsNoteLoading] = useState(false)
  const [autoPrint, setAutoPrint] = useState(false)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchDeliveryNotes = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/delivery-notes?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        const data = res.data.delivery_notes;
        setDeliveryNotes(data.data || [])
        setCurrentPage(data.current_page || 1)
        setLastPage(data.last_page || 1)
        setTotalCount(data.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load delivery notes")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDeliveryNotes(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchDeliveryNotes(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const openNoteDialog = async (id: number, triggerPrint = false) => {
    setIsViewOpen(true)
    setIsNoteLoading(true)
    setAutoPrint(triggerPrint)
    
    try {
        const res = await axios.get(`/delivery-notes/${id}`, getAuthHeaders())
        if (res.data.success) {
            setSelectedNote(res.data.data)
        }
    } catch (error) {
        toast.error("Failed to load details")
        setIsViewOpen(false)
    } finally {
        setIsNoteLoading(false)
    }
  }

  useEffect(() => {
      if (!isNoteLoading && selectedNote && autoPrint) {
          const timer = setTimeout(() => {
              window.print()
              setAutoPrint(false)
          }, 300)
          return () => clearTimeout(timer)
      }
  }, [isNoteLoading, selectedNote, autoPrint])

  const handleDelete = async (id: number) => {
      if (!window.confirm("Are you sure you want to delete this delivery note?")) return;
      try {
          const res = await axios.delete(`/delivery-notes/${id}`, getAuthHeaders());
          if (res.data.success) {
              toast.success("Deleted successfully");
              fetchDeliveryNotes(currentPage, search);
          }
      } catch (error: any) {
          toast.error("Failed to delete");
      }
  }

  const handleStatusChange = async (id: number, newStatus: string) => {
      try {
          const res = await axios.put(`/delivery-notes/${id}/status`, { status: newStatus }, getAuthHeaders());
          if (res.data.success) {
              toast.success(res.data.message);
              fetchDeliveryNotes(currentPage, search); 
          }
      } catch (error: any) {
          toast.error("Failed to update status");
      }
  }

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
        case 'delivered': return <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit"><CheckCircle2 size={12}/> Delivered</span>
        case 'pending': return <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit"><Clock size={12}/> Pending</span>
        case 'cancelled': return <span className="bg-rose-100 text-rose-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 w-fit"><XCircle size={12}/> Cancelled</span>
        default: return <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider">{status}</span>
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <Truck className="text-orange-600" /> Delivery Notes / Challans
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="text-orange-600 font-bold">{totalCount}</span> delivery notes found.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search Delivery No or Customer..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm transition-all" />
          </div>

          <Link to="/sales/delivery-notes/create">
            <Button className="h-11 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold shrink-0 shadow-md">
              Create Challan
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-100/50">
              <TableRow>
                <TableHead className="font-bold text-slate-600 py-4 pl-6">CHALLAN INFO</TableHead>
                <TableHead className="font-bold text-slate-600">CUSTOMER</TableHead>
                <TableHead className="font-bold text-slate-600">STATUS</TableHead>
                <TableHead className="font-bold text-slate-600 text-center pr-6 w-24">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-64 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-orange-600" /> Loading...</TableCell></TableRow>
              ) : deliveryNotes.length === 0 ? ( <TableRow><TableCell colSpan={4} className="text-center h-64 text-slate-500 font-medium">No delivery notes found.</TableCell></TableRow>
              ) : (
                deliveryNotes.map((note) => (
                  <TableRow key={note.id} className="hover:bg-white transition-colors border-b border-slate-50">
                    <TableCell className="pl-6 py-4">
                        <div className="flex flex-col gap-1">
                            <span onClick={() => openNoteDialog(note.id, false)} className="font-bold text-orange-700 text-sm cursor-pointer hover:underline">{note.delivery_no}</span>
                            <span className="text-xs text-slate-500 font-semibold flex items-center gap-1"><Calendar size={12}/> {new Date(note.delivery_date).toLocaleDateString('en-GB')}</span>
                        </div>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                <UserCircle size={16} />
                            </div>
                            <div className="flex flex-col">
                                <span className="font-bold text-slate-800 text-sm">{note.customer?.name || "Unknown"}</span>
                                {note.customer?.phone && <span className="text-[10px] text-slate-500">{note.customer.phone}</span>}
                            </div>
                        </div>
                    </TableCell>
                    <TableCell>
                        <div className="flex flex-col gap-2 items-start">
                            {getStatusBadge(note.status)}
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
                            <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl border-slate-100 bg-white">
                                <DropdownMenuItem onClick={() => openNoteDialog(note.id, false)} className="cursor-pointer font-medium text-slate-700 focus:bg-orange-50 focus:text-orange-700">
                                    <Eye className="mr-2 h-4 w-4" /> View Challan
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => openNoteDialog(note.id, true)} className="cursor-pointer font-medium text-slate-700 focus:bg-emerald-50 focus:text-emerald-700">
                                    <Printer className="mr-2 h-4 w-4" /> Print PDF
                                </DropdownMenuItem>
                                
                                <div className="h-px bg-slate-100 my-1 mx-2"></div>
                                
                                {note.status === 'pending' && (
                                    <DropdownMenuItem onClick={() => handleStatusChange(note.id, 'delivered')} className="cursor-pointer font-medium text-emerald-600 focus:bg-emerald-50 focus:text-emerald-700">
                                        <CheckCircle2 className="mr-2 h-4 w-4" /> Mark Delivered
                                    </DropdownMenuItem>
                                )}
                                
                                {note.status === 'pending' && (
                                    <DropdownMenuItem onClick={() => handleStatusChange(note.id, 'cancelled')} className="cursor-pointer font-medium text-rose-600 focus:bg-rose-50 focus:text-rose-700">
                                        <XCircle className="mr-2 h-4 w-4" /> Cancel
                                    </DropdownMenuItem>
                                )}

                                <div className="h-px bg-slate-100 my-1 mx-2"></div>

                                <DropdownMenuItem onClick={() => handleDelete(note.id)} className="cursor-pointer font-medium text-rose-600 focus:bg-rose-50 focus:text-rose-700">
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
        
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchDeliveryNotes(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchDeliveryNotes(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold shadow-sm border-slate-200">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* VIEW DIALOG - CHALLAN FORMAT (NO PRICES) */}
      <Dialog open={isViewOpen} onOpenChange={(open) => { setIsViewOpen(open); if(!open) setAutoPrint(false); }}>
        <DialogContent className="sm:max-w-[900px] bg-white p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
            
            {isNoteLoading ? (
                <div className="flex flex-col justify-center items-center h-96">
                    <Loader2 className="h-10 w-10 animate-spin text-slate-800 mb-4" />
                    <p className="text-slate-500 font-medium">Loading Challan Data...</p>
                </div>
            ) : selectedNote && (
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
                        <DialogTitle className="text-lg font-bold tracking-wide">Challan: {selectedNote.delivery_no}</DialogTitle>
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsViewOpen(false)} className="h-9 border-slate-600 text-slate-300 hover:text-white hover:bg-slate-800">Close</Button>
                            <Button onClick={() => window.print()} className="h-9 bg-slate-800 hover:bg-black text-white font-bold border-0 shadow-lg">
                                <Printer className="h-4 w-4 mr-2" /> Print Challan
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
                                    <h2 className="text-2xl font-light tracking-widest text-black uppercase mb-2">DELIVERY CHALLAN</h2>
                                    <table className="ml-auto text-sm">
                                        <tbody>
                                            <tr>
                                                <td className="pr-4 font-bold text-black uppercase text-xs tracking-wider text-right py-1">Challan No:</td>
                                                <td className="font-bold text-black text-right">{selectedNote.delivery_no}</td>
                                            </tr>
                                            <tr>
                                                <td className="pr-4 font-bold text-black uppercase text-xs tracking-wider text-right py-1">Date:</td>
                                                <td className="font-bold text-black text-right">{new Date(selectedNote.delivery_date).toLocaleDateString('en-GB')}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Delivery Info Section */}
                            <div className="mb-6 print:mb-4 flex justify-between">
                                <div className="w-1/2">
                                    <h3 className="text-xs font-bold text-black uppercase tracking-widest mb-2 border-b border-black inline-block pb-1">Deliver To</h3>
                                    {selectedNote.customer && (
                                        <div className="space-y-1 mt-2">
                                            <p className="font-black text-xl text-black">{selectedNote.customer.name}</p>
                                            {selectedNote.customer.phone && <p className="text-sm font-medium text-black">Phone: {selectedNote.customer.phone}</p>}
                                            {selectedNote.shipping_address ? (
                                                <p className="text-sm font-medium text-black max-w-xs mt-1 whitespace-pre-line">{selectedNote.shipping_address}</p>
                                            ) : selectedNote.customer.address ? (
                                                <p className="text-sm font-medium text-black max-w-xs mt-1 whitespace-pre-line">{selectedNote.customer.address}</p>
                                            ) : null}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Items Table - NO PRICES */}
                            <div className="mb-12 print:mb-8 border border-black rounded-lg overflow-hidden print-border print-exact">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-100 text-black print-bg-gray">
                                        <tr>
                                            <th className="py-3 px-4 print:py-2 print:px-2 font-bold border-b border-black w-16 text-center">SL</th>
                                            <th className="py-3 px-4 print:py-2 print:px-2 font-bold border-b border-black">Product Description</th>
                                            <th className="py-3 px-4 print:py-2 print:px-2 font-bold border-b border-black text-center w-32">Quantity</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 print-border">
                                        {selectedNote.items?.map((item: any, idx: number) => (
                                            <tr key={idx} className="bg-white">
                                                <td className="py-3 px-4 print:py-2 print:px-2 text-center font-bold text-black border-b border-slate-200">{idx + 1}</td>
                                                <td className="py-3 px-4 print:py-2 print:px-2 border-b border-slate-200">
                                                    <p className="font-bold text-black text-base">{item.product_name}</p>
                                                </td>
                                                <td className="py-3 px-4 print:py-2 print:px-2 text-center font-black text-lg text-black border-b border-slate-200">{Number(item.quantity)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {selectedNote.note && (
                                <div className="mb-12 print:mb-8 border border-black p-4 rounded-lg print-border">
                                    <h3 className="text-xs font-bold text-black uppercase tracking-widest mb-1">Driver / Delivery Note:</h3>
                                    <p className="text-sm text-black font-medium">{selectedNote.note}</p>
                                </div>
                            )}

                            {/* SIGNATURE SECTION */}
                            <div className="flex justify-between items-end pt-12 mt-12 print:pt-8 print:mt-8 break-inside-avoid h-24">
                                <div className="w-56 self-end">
                                    <div className="border-t border-black pt-2 text-center">
                                        <p className="font-bold text-sm text-black">Receiver's Signature & Date</p>
                                        <p className="text-[10px] text-slate-500 mt-1">Goods received in good condition</p>
                                    </div>
                                </div>
                                <div className="w-56 self-end">
                                    <div className="border-t border-black pt-2 text-center">
                                        <p className="font-bold text-sm text-black">Authorized Signature</p>
                                        <p className="text-[10px] text-slate-500 mt-1">{selectedNote.user?.name || "System"}</p>
                                    </div>
                                </div>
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