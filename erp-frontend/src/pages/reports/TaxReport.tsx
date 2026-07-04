import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Printer, Calendar, Filter, Receipt, Landmark, FileText, ChevronLeft, ChevronRight } from "lucide-react"
import myLogo from '@/assets/logo_(2).png';

export default function TaxReport() {
  const [sales, setSales] = useState<any[]>([])
  const [summary, setSummary] = useState<any>({})
  const [loading, setLoading] = useState(true)

  //     Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getFirstDayOfMonth = () => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  const getToday = () => new Date().toISOString().split('T')[0];

  const [fromDate, setFromDate] = useState(getFirstDayOfMonth())
  const [toDate, setToDate] = useState(getToday())

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchReport = async (page = 1) => {
    setLoading(true)
    try {
      const res = await axios.get(`/reports/tax?page=${page}&from_date=${fromDate}&to_date=${toDate}`, getAuthHeaders())
      setSales(res.data.data || [])
      setSummary(res.data.summary || {})
      
      //     Set Pagination Data
      setCurrentPage(res.data.current_page || 1)
      setLastPage(res.data.last_page || 1)
      setTotalCount(res.data.total || 0)
    } catch (error) { toast.error("Failed to load Tax report") } 
    finally { setLoading(false) }
  }

  useEffect(() => { fetchReport(1) }, [])

  return (
    <div className="max-w-6xl mx-auto space-y-6 print:m-0 print:p-0">
      <style>
        {`
          @media print {
            .print-hidden { display: none !important; }
            aside, header, nav, .sidebar { display: none !important; }
            body, html, #root, main, div[class*="ml-"] { height: auto !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background: white !important; }
            #print-area { display: block !important; width: 100% !important; padding: 15mm !important; color: black !important; }
            table { border-collapse: collapse !important; width: 100% !important; margin-bottom: 20px; page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            thead { display: table-header-group; }
            th, td { border: 1px solid #cbd5e1 !important; padding: 10px !important; font-size: 11px !important; color: black !important; }
            th { background-color: #f8fafc !important; font-weight: bold !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; text-transform: uppercase; }
            @page { size: A4 portrait; margin: 0; }
          }
        `}
      </style>

      {/* SCREEN UI */}
      <div className="print-hidden space-y-6 animate-in fade-in duration-500">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-rose-50 p-3.5 rounded-xl text-rose-600 border border-rose-100"><Landmark size={24} strokeWidth={2.5} /></div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Tax & VAT Report</h2>
                <p className="text-sm text-slate-500 font-medium mt-0.5">Summary of collected tax for regulatory filing.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                <div className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 h-10">
                    <Calendar size={14} className="text-slate-400 shrink-0" />
                    <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="text-sm font-bold text-slate-700 bg-transparent outline-none w-28" />
                </div>
                <span className="text-slate-300 font-medium text-sm">to</span>
                <div className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 h-10">
                    <Calendar size={14} className="text-slate-400 shrink-0" />
                    <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="text-sm font-bold text-slate-700 bg-transparent outline-none w-28" />
                </div>
                
                <div className="flex items-center gap-2 ml-auto lg:ml-2">
                    <Button onClick={() => fetchReport(1)} disabled={loading} className="h-10 px-5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold transition-all active:scale-95">
                        {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Filter className="h-4 w-4 mr-2" />} Filter
                    </Button>
                    <Button onClick={() => window.print()} variant="outline" className="h-10 px-4 rounded-lg font-bold border-rose-200 text-rose-700 hover:bg-rose-50 transition-all active:scale-95">
                        <Printer className="h-4 w-4 mr-2" /> Print
                    </Button>
                </div>
            </div>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
                  <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-600"><FileText size={20}/></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-50 px-2 py-1 rounded">Total Invoices</span>
                  </div>
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Invoices with Tax</p>
                  <p className="text-3xl font-black text-slate-800">{summary.total_transactions || 0}</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
                  <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><Receipt size={20}/></div>
                      <span className="text-[10px] font-black text-indigo-400 uppercase tracking-wider bg-indigo-50 px-2 py-1 rounded">Taxable</span>
                  </div>
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Taxable Amount</p>
                  <p className="text-3xl font-black text-slate-800">৳ {Number(summary.total_taxable_amount || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>

              <div className="bg-rose-50 p-6 rounded-2xl shadow-sm flex flex-col justify-center border-2 border-rose-500">
                  <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-rose-500 rounded-lg text-white"><Landmark size={20}/></div>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded text-white bg-rose-500">Collected</span>
                  </div>
                  <p className="text-sm font-bold uppercase tracking-wider mb-1 text-rose-700">Total Tax / VAT Collected</p>
                  <p className="text-3xl font-black text-rose-700">৳ {Number(summary.total_tax_collected || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              <div className="overflow-x-auto min-h-[300px]">
                  <Table>
                      <TableHeader className="bg-slate-50">
                          <TableRow>
                              <TableHead className="font-bold text-slate-500 pl-6 py-4">DATE & INVOICE</TableHead>
                              <TableHead className="font-bold text-slate-500">CUSTOMER</TableHead>
                              <TableHead className="font-bold text-slate-500 text-right">TAXABLE AMOUNT</TableHead>
                              <TableHead className="font-extrabold text-rose-600 text-right pr-6">TAX / VAT COLLECTED</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {loading ? <TableRow><TableCell colSpan={4} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-600" /></TableCell></TableRow>
                          : sales.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center h-48 text-slate-500 font-medium">No tax collected in this period.</TableCell></TableRow>
                          : sales.map(s => (
                              <TableRow key={s.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                                  <TableCell className="pl-6 py-4">
                                      <p className="font-bold text-slate-800">{s.invoice_no}</p>
                                      <p className="text-[11px] text-slate-500 font-semibold mt-0.5">{new Date(s.sale_date).toLocaleDateString('en-GB')}</p>
                                  </TableCell>
                                  <TableCell className="font-semibold text-slate-700">
                                      {s.customer ? s.customer.name : 'Walk-in Customer'}
                                  </TableCell>
                                  <TableCell className="text-right font-bold text-slate-600">
                                      ৳ {Number(s.total_amount - s.tax_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                                  </TableCell>
                                  <TableCell className="text-right pr-6 font-black text-rose-600 bg-rose-50/30 text-base">
                                      ৳ {Number(s.tax_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                                  </TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
              </div>
              
              {/*  Pagination Component */}
              {!loading && totalCount > 0 && (
                <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-t border-slate-100">
                  <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> records</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchReport(currentPage - 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200 hover:bg-slate-100"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
                    <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchReport(currentPage + 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200 hover:bg-slate-100">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
                  </div>
                </div>
              )}
          </div>
      </div>

      {/* PRINT UI */}
      <div id="print-area" className="hidden print:block w-full">
          <div className="flex justify-between items-end border-b-2 border-slate-800 pb-6 mb-6">
              <div className="flex items-center gap-5">
                  <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                  <div>
                      <h1 className="text-2xl font-black uppercase tracking-widest text-slate-900">Multi-tenant SaaS ERP</h1>
                      <p className="text-xs font-medium mt-1 text-slate-600">Tax & VAT Collection Report</p>
                  </div>
              </div>
              <div className="text-right">
                  <p className="text-xs font-semibold text-slate-700">Period: {new Date(fromDate).toLocaleDateString('en-GB')} to {new Date(toDate).toLocaleDateString('en-GB')}</p>
                  <p className="text-sm font-bold  mt-1 bg-rose-100 text-rose-800 px-3 py-1 inline-block">Total Tax Collected: ৳{Number(summary.total_tax_collected || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</p>
              </div>
          </div>
          <table>
              <thead>
                  <tr>
                      <th className="text-left w-32">Date</th>
                      <th className="text-left w-40">Invoice No</th>
                      <th className="text-left">Customer Name</th>
                      <th className="text-right">Taxable Amount (৳)</th>
                      <th className="text-right">Tax Collected (৳)</th>
                  </tr>
              </thead>
              <tbody>
                  {sales.map(s => (
                      <tr key={s.id}>
                          <td className="font-medium whitespace-nowrap">{new Date(s.sale_date).toLocaleDateString('en-GB')}</td>
                          <td className="font-bold text-slate-900">{s.invoice_no}</td>
                          <td>{s.customer ? s.customer.name : 'Walk-in Customer'}</td>
                          <td className="text-right">{Number(s.total_amount - s.tax_amount).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
                          <td className="text-right font-black text-rose-700">{Number(s.tax_amount).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
    </div>
  )
}