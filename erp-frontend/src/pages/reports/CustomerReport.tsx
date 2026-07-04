import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Printer, Search, ChevronLeft, ChevronRight, Users, Wallet, Landmark } from "lucide-react"
import myLogo from '@/assets/logo_(2).png';

export default function CustomerReport() {
  const [customers, setCustomers] = useState<any[]>([])
  const [summary, setSummary] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchReport = async (page = 1, search = searchQuery) => {
    setLoading(true)
    try {
      const res = await axios.get(`/reports/customers?page=${page}&search=${search}`, getAuthHeaders())
      setCustomers(res.data.data || [])
      setSummary(res.data.summary || {})
      setCurrentPage(res.data.current_page || 1)
      setLastPage(res.data.last_page || 1)
      setTotalCount(res.data.total || 0)
    } catch (error) { toast.error("Failed to load report") } 
    finally { setLoading(false) }
  }

  useEffect(() => { 
      const delayFn = setTimeout(() => { fetchReport(1, searchQuery) }, 500)
      return () => clearTimeout(delayFn)
  }, [searchQuery])

  return (
    <div className="max-w-7xl mx-auto space-y-6 print:m-0 print:p-0">
      <style>
        {`
          @media print {
            .print-hidden { display: none !important; }
            aside, header, nav, .sidebar { display: none !important; }
            body, html, #root, main, div[class*="ml-"] { height: auto !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background: white !important; }
            #print-area { display: block !important; width: 100% !important; padding: 0 !important; color: black !important; }
            table { border-collapse: collapse !important; width: 100% !important; margin-bottom: 20px; page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            thead { display: table-header-group; }
            th, td { border: 1px solid #cbd5e1 !important; padding: 8px !important; font-size: 11px !important; color: black !important; }
            th { background-color: #f1f5f9 !important; font-weight: bold !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; text-transform: uppercase; }
            @page { size: A4 portrait; margin: 15mm; }
          }
        `}
      </style>

      {/* SCREEN UI */}
      <div className="print-hidden space-y-6 animate-in fade-in duration-500">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-indigo-500 to-blue-600 p-3 rounded-xl text-white shadow-lg shadow-indigo-200"><Users size={24} /></div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Customer Balances</h2>
                <p className="text-sm text-slate-500 font-medium">Track total receivables and customer dues.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 bg-white p-2.5 rounded-2xl border border-slate-100 shadow-sm">
                <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input placeholder="Search customer or phone..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-10 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-indigo-500" />
                </div>
                <div className="w-px h-8 bg-slate-200 mx-1"></div>
                <Button onClick={() => window.print()} className="h-10 px-5 rounded-xl font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 shadow-sm transition-all active:scale-95">
                    <Printer className="h-4 w-4 mr-2" /> Print Report
                </Button>
            </div>
          </div>

          {/* Smart Gradient Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden group">
                  <Users size={80} className="absolute -right-4 -top-4 text-slate-50 opacity-50 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><span className="p-1.5 bg-slate-100 rounded-lg text-slate-600"><Users size={14}/></span> Total Customers</p>
                  <p className="text-3xl font-black text-slate-800 mt-4">{summary.total_customers || 0}</p>
              </div>
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-3xl shadow-lg shadow-emerald-200 text-white relative overflow-hidden">
                  <Landmark size={80} className="absolute -right-4 -top-4 opacity-20" />
                  <p className="text-xs font-bold text-emerald-100 uppercase tracking-wider">Total Receivables (Due To Us)</p>
                  <p className="text-3xl font-black mt-2">৳ {Number(summary.total_receivable || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-amber-200 shadow-sm relative overflow-hidden group">
                  <Wallet size={80} className="absolute -right-4 -top-4 text-amber-50 opacity-50 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-2"><span className="p-1.5 bg-amber-100 rounded-lg text-amber-600"><Wallet size={14}/></span> Total Advance Received</p>
                  <p className="text-3xl font-black text-amber-700 mt-4">৳ {Number(summary.total_advance || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
          </div>

          {/* Data Table */}
          <div className="bg-white border border-slate-100 shadow-sm rounded-3xl overflow-hidden flex flex-col">
              <div className="overflow-x-auto min-h-[400px]">
                  <Table>
                      <TableHeader className="bg-slate-50">
                          <TableRow>
                              <TableHead className="font-extrabold text-slate-500 pl-6 py-4">CUSTOMER DETAILS</TableHead>
                              <TableHead className="font-extrabold text-slate-500">GROUP</TableHead>
                              <TableHead className="font-extrabold text-slate-500 text-right">OPENING BALANCE</TableHead>
                              <TableHead className="font-extrabold text-slate-800 text-right pr-6">CURRENT BALANCE</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {loading ? <TableRow><TableCell colSpan={4} className="text-center h-64"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow>
                          : customers.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center h-64 text-slate-400 font-medium">No customers found.</TableCell></TableRow>
                          : customers.map(c => (
                              <TableRow key={c.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                                  <TableCell className="pl-6 py-4">
                                      <p className="font-bold text-slate-800 text-base">{c.name}</p>
                                      <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">Phone: {c.phone || 'N/A'} • Code: {c.code || 'N/A'}</p>
                                  </TableCell>
                                  <TableCell>
                                      <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg text-xs font-bold">{c.group ? c.group.name : 'Default'}</span>
                                  </TableCell>
                                  <TableCell className="text-right font-semibold text-slate-500">
                                      ৳ {Number(c.opening_balance).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                                  </TableCell>
                                  <TableCell className="text-right pr-6">
                                      <span className={`text-lg font-black ${c.current_balance > 0 ? 'text-emerald-600' : c.current_balance < 0 ? 'text-amber-600' : 'text-slate-800'}`}>
                                          ৳ {Math.abs(Number(c.current_balance)).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                                      </span>
                                      <p className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${c.current_balance > 0 ? 'text-emerald-500' : c.current_balance < 0 ? 'text-amber-500' : 'text-slate-400'}`}>
                                          {c.current_balance > 0 ? 'Receivable (Due)' : c.current_balance < 0 ? 'Advance Paid' : 'Settled'}
                                      </p>
                                  </TableCell>
                              </TableRow>
                          ))}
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

      {/* PRINT UI */}
      <div id="print-area" className="hidden print:block w-full">
          <div className="flex justify-between items-center border-b-2 border-slate-800 pb-6 mb-6">
              <div className="flex items-center gap-6">
                  <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                  <div>
                      <h1 className="text-2xl font-black uppercase tracking-widest text-slate-900">Multi-tenant SaaS ERP</h1>
                      <p className="text-xs font-medium mt-1 text-slate-600">Customer Balance & Receivables Report</p>
                  </div>
              </div>
              <div className="text-right">
                  <p className="text-sm font-semibold text-slate-700">Generated: {new Date().toLocaleDateString('en-GB')}</p>
                  <p className="text-sm font-bold  mt-1 bg-emerald-100 text-emerald-800 px-3 py-1 inline-block">Total Receivables: ৳{Number(summary.total_receivable || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</p>
              </div>
          </div>
          <table>
              <thead>
                  <tr>
                      <th className="text-left w-1/3">Customer Name</th>
                      <th className="text-left">Contact / Code</th>
                      <th className="text-center">Group</th>
                      <th className="text-right">Current Balance (৳)</th>
                      <th className="text-center">Status</th>
                  </tr>
              </thead>
              <tbody>
                  {customers.map(c => (
                      <tr key={c.id}>
                          <td className="font-bold text-slate-900">{c.name}</td>
                          <td>{c.phone || 'N/A'} <br/><span className="text-[10px] text-slate-500">{c.code}</span></td>
                          <td className="text-center">{c.group ? c.group.name : 'Default'}</td>
                          <td className="text-right font-black">{Math.abs(Number(c.current_balance)).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
                          <td className="text-center uppercase text-[10px] font-bold">
                               {c.current_balance > 0 ? 'Receivable' : c.current_balance < 0 ? 'Advance' : 'Settled'}
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
    </div>
  )
}