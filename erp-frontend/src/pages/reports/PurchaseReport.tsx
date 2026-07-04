import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, ShoppingCart, Printer, Calendar, Filter, ChevronLeft, ChevronRight, Wallet, AlertCircle, RotateCcw } from "lucide-react"
import myLogo from '@/assets/logo_(2).png';

export default function PurchaseReport() {
  const [purchases, setPurchases] = useState<any[]>([])
  const [summary, setSummary] = useState<any>({})
  const [loading, setLoading] = useState(true)
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getToday = () => new Date().toISOString().split('T')[0];
  const getFirstDayOfMonth = () => {
      const d = new Date();
      return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  };

  const [fromDate, setFromDate] = useState(getFirstDayOfMonth())
  const [toDate, setToDate] = useState(getToday())

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchReport = async (page = 1) => {
    setLoading(true)
    try {
      const res = await axios.get(`/reports/purchases?page=${page}&from_date=${fromDate}&to_date=${toDate}`, getAuthHeaders())
      if (res.data.success) {
        setPurchases(res.data.purchases.data || [])
        setSummary(res.data.summary)
        setCurrentPage(res.data.purchases.current_page || 1)
        setLastPage(res.data.purchases.last_page || 1)
        setTotalCount(res.data.purchases.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load purchase report")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReport(1)
  }, []) 

  const handlePrint = () => {
    window.print()
  }

  const resetFilters = () => {
      setFromDate(getFirstDayOfMonth());
      setToDate(getToday());
      setTimeout(() => fetchReport(1), 100);
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 print:m-0 print:p-0">
      
      {/* THE ULTIMATE A4 PRINT CSS (PERFECT FIT FOR PORTRAIT/LANDSCAPE) */}
      <style>
        {`
          @media print {
            .print-hidden { display: none !important; }
            aside, header, nav, .sidebar { display: none !important; }
            body, html, #root, main, div[class*="ml-"] { 
                height: auto !important; overflow: visible !important; margin: 0 !important; padding: 0 !important;
                width: 100% !important; max-width: 100% !important; background: white !important; 
            }
            #print-area { display: block !important; width: 100% !important; padding: 0 !important; color: black !important; }
            table { border-collapse: collapse !important; width: 100% !important; margin-bottom: 20px; page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            thead { display: table-header-group; }
            tfoot { display: table-footer-group; }
            th, td { border: 1px solid #cbd5e1 !important; padding: 10px 12px !important; font-size: 12px !important; color: #0f172a !important; }
            th { background-color: #f1f5f9 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-weight: bold !important; text-transform: uppercase; font-size: 11px !important; }
            @page { size: A4 landscape; margin: 15mm; }
          }
        `}
      </style>

      {/* ========================================== */}
      {/* 1. SCREEN UI (Interactive Dashboard View)  */}
      {/* ========================================== */}
      <div className="print-hidden space-y-6 animate-in fade-in duration-500">
          
          {/* FILTER TOOLBAR */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-rose-600 p-3 rounded-xl text-white shadow-md">
                <ShoppingCart size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Purchase Report</h2>
                <p className="text-sm text-slate-500 font-medium">Track supplier purchases, payments, and outstanding dues.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">From Date</label>
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                        <Calendar size={14} className="text-slate-500" />
                        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="text-sm font-bold text-slate-700 bg-transparent outline-none w-28" />
                    </div>
                </div>
                <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">To Date</label>
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                        <Calendar size={14} className="text-slate-500" />
                        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="text-sm font-bold text-slate-700 bg-transparent outline-none w-28" />
                    </div>
                </div>
                <Button onClick={() => fetchReport(1)} disabled={loading} className="h-10 px-5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-md">
                    {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Filter className="h-4 w-4 mr-2" />} Filter
                </Button>
                <Button onClick={resetFilters} variant="ghost" className="h-10 px-3 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100">
                    <RotateCcw className="h-4 w-4" />
                </Button>
                <div className="w-px h-8 bg-slate-200 mx-1"></div>
                <Button onClick={handlePrint} className="h-10 px-5 rounded-xl font-bold bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 shadow-sm">
                    <Printer className="h-4 w-4 mr-2" /> Print Report
                </Button>
            </div>
          </div>

          {/* SUMMARY CARDS (Screen View) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-center gap-2 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 opacity-5 text-indigo-500"><ShoppingCart size={100} /></div>
                  <div className="flex items-center gap-2 text-indigo-600"><div className="p-1.5 bg-indigo-100 rounded-lg"><ShoppingCart size={16} /></div><span className="text-xs font-bold uppercase tracking-wider">Total Purchases</span></div>
                  <p className="text-3xl font-black text-slate-800">৳ {Number(summary.total_purchases || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-center gap-2 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 opacity-5 text-emerald-500"><Wallet size={100} /></div>
                  <div className="flex items-center gap-2 text-emerald-600"><div className="p-1.5 bg-emerald-100 rounded-lg"><Wallet size={16} /></div><span className="text-xs font-bold uppercase tracking-wider">Total Amount Paid</span></div>
                  <p className="text-3xl font-black text-emerald-700">৳ {Number(summary.total_paid || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-center gap-2 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 opacity-5 text-rose-500"><AlertCircle size={100} /></div>
                  <div className="flex items-center gap-2 text-rose-600"><div className="p-1.5 bg-rose-100 rounded-lg"><AlertCircle size={16} /></div><span className="text-xs font-bold uppercase tracking-wider">Total Outstanding Due</span></div>
                  <p className="text-3xl font-black text-rose-700">৳ {Number(summary.total_due || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
          </div>

          {/* DETAILS TABLE (Screen View) */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="overflow-x-auto min-h-[400px]">
                  <Table>
                  <TableHeader className="bg-slate-50">
                      <TableRow>
                      <TableHead className="font-bold text-slate-500 py-4 pl-6">DATE & REF</TableHead>
                      <TableHead className="font-bold text-slate-500">SUPPLIER DETAILS</TableHead>
                      <TableHead className="font-bold text-slate-500 text-right">TOTAL BILLED</TableHead>
                      <TableHead className="font-bold text-emerald-600 text-right">AMOUNT PAID</TableHead>
                      <TableHead className="font-extrabold text-rose-600 text-right pr-6">BALANCE DUE</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {loading ? ( <TableRow><TableCell colSpan={5} className="h-64 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-600" /></TableCell></TableRow> ) 
                      : purchases.length === 0 ? ( <TableRow><TableCell colSpan={5} className="h-64 text-center text-slate-500 font-medium">No purchase records found for this period.</TableCell></TableRow> ) 
                      : (
                      purchases.map((purchase) => (
                          <TableRow key={purchase.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                          <TableCell className="pl-6 py-4">
                              <p className="font-bold text-slate-800">{purchase.reference_no}</p>
                              <p className="text-xs font-semibold text-slate-500 mt-0.5">{new Date(purchase.purchase_date).toLocaleDateString('en-GB')}</p>
                          </TableCell>
                          <TableCell>
                              <div className="flex flex-col">
                                  <span className="font-bold text-slate-700">{purchase.supplier?.name || 'Unknown Supplier'}</span>
                                  <span className="text-[10px] text-slate-400 font-medium uppercase mt-0.5">By: {purchase.user?.name}</span>
                              </div>
                          </TableCell>
                          <TableCell className="text-right font-black text-slate-800 text-base bg-slate-50/30">
                              ৳ {Number(purchase.total_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                          </TableCell>
                          <TableCell className="text-right font-black text-emerald-600 text-base bg-emerald-50/10">
                              ৳ {Number(purchase.paid_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                          </TableCell>
                          <TableCell className="text-right pr-6 font-black text-rose-600 text-base bg-rose-50/10">
                              ৳ {Number(purchase.due_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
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
                  <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> records</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchReport(currentPage - 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
                    <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchReport(currentPage + 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
                  </div>
                </div>
              )}
          </div>
      </div>


      {/* ========================================== */}
      {/* 2. EXACT CORPORATE PRINT LAYOUT (Hidden on screen) */}
      {/* ========================================== */}
      <div id="print-area" className="hidden print:block w-full">
          
          {/* Header with Logo */}
          <div className="flex justify-between items-center border-b-2 border-slate-800 pb-6 mb-6">
              <div className="flex items-center gap-6">
                  {/*  LOGO IN PRINT */}
                  <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                  <div>
                      <h1 className="text-2xl font-black uppercase tracking-widest text-slate-900">Multi-tenant SaaS ERP</h1>
                      <p className="text-xs font-medium mt-1 text-slate-600">123 Corporate Area, Commercial Avenue, Chittagong</p>
                      <p className="text-xs font-medium text-slate-600">Phone: +880 1234 567890 | Email: finance@company.com</p>
                  </div>
              </div>
              <div className="text-right">
                  <div className="border-2 border-slate-800 py-2 inline-block px-6 bg-slate-50 mb-2">
                      <h2 className="text-lg font-bold uppercase tracking-widest text-slate-900">Purchase Report</h2>
                  </div>
                  <p className="text-sm font-semibold text-slate-700">
                      Period: {new Date(fromDate).toLocaleDateString('en-GB')} to {new Date(toDate).toLocaleDateString('en-GB')}
                  </p>
              </div>
          </div>

          {/* Print Financial Summary Grid */}
          <div className="grid grid-cols-3 gap-0 border-2 border-slate-800 mb-8">
              <div className="p-4 border-r border-slate-800 text-center bg-slate-50">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Purchases Billed</p>
                  <p className="text-xl font-black text-slate-900">৳ {Number(summary.total_purchases || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
              <div className="p-4 border-r border-slate-800 text-center">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Amount Paid</p>
                  <p className="text-xl font-black text-emerald-800">৳ {Number(summary.total_paid || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
              <div className="p-4 text-center bg-slate-50">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Outstanding Due</p>
                  <p className="text-xl font-black text-rose-800">৳ {Number(summary.total_due || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
          </div>

          {/* Print Data Table */}
          <table>
              <thead>
                  <tr>
                      <th className="text-left w-24">Date</th>
                      <th className="text-left w-32">Ref No</th>
                      <th className="text-left">Supplier Name</th>
                      <th className="text-left w-32">Purchased By</th>
                      <th className="text-right w-32">Total Billed</th>
                      <th className="text-right w-32">Amount Paid</th>
                      <th className="text-right w-32">Balance Due</th>
                  </tr>
              </thead>
              <tbody>
                  {purchases.length === 0 ? (
                      <tr><td colSpan={7} className="text-center py-6 italic text-slate-500">No records found for the selected period.</td></tr>
                  ) : (
                      purchases.map((purchase) => (
                          <tr key={purchase.id}>
                              <td className="font-medium whitespace-nowrap">{new Date(purchase.purchase_date).toLocaleDateString('en-GB')}</td>
                              <td className="font-bold">{purchase.reference_no}</td>
                              <td>{purchase.supplier?.name || 'Unknown Supplier'}</td>
                              <td className="text-slate-600">{purchase.user?.name}</td>
                              <td className="text-right font-bold text-slate-800">{Number(purchase.total_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                              <td className="text-right font-bold text-emerald-700">{Number(purchase.paid_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                              <td className="text-right font-bold text-rose-700">{Number(purchase.due_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                          </tr>
                      ))
                  )}
              </tbody>
              {/* Table Footer for current page sum */}
              {purchases.length > 0 && (
                  <tfoot>
                      <tr className="bg-slate-100 font-bold border-t-2 border-slate-800">
                          <td colSpan={4} className="text-right uppercase tracking-wider">Page Total:</td>
                          <td className="text-right text-sm text-slate-900">
                              {purchases.reduce((sum, purchase) => sum + Number(purchase.total_amount), 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                          </td>
                          <td className="text-right text-sm text-emerald-900">
                              {purchases.reduce((sum, purchase) => sum + Number(purchase.paid_amount), 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                          </td>
                          <td className="text-right text-sm text-rose-900">
                              {purchases.reduce((sum, purchase) => sum + Number(purchase.due_amount), 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                          </td>
                      </tr>
                  </tfoot>
              )}
          </table>

          {/* Print Footer Details */}
          <div className="mt-12 flex justify-between items-end border-t border-slate-300 pt-4">
              <div>
                  <p className="text-[10px] text-slate-500 italic">E. & O.E.</p>
                  <p className="text-[10px] text-slate-500 italic mt-0.5">This report is system generated and does not require a physical signature.</p>
                  <p className="text-[10px] text-slate-500 italic mt-0.5">Generated on: {new Date().toLocaleDateString('en-GB')} at {new Date().toLocaleTimeString()}</p>
              </div>
              <div className="w-48 border-t border-slate-800 pt-1 text-center">
                  <p className="font-bold text-xs uppercase text-slate-700">Authorized Signatory</p>
              </div>
          </div>

      </div>
    </div>
  )
}