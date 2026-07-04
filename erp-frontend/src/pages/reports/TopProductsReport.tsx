import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Printer, Calendar, Filter, Trophy, Package, BarChart2 } from "lucide-react"
import myLogo from '@/assets/logo_(2).png';

export default function TopProductsReport() {
  const [products, setProducts] = useState<any[]>([])
  const [summary, setSummary] = useState<any>({})
  const [loading, setLoading] = useState(true)

  const getFirstDayOfMonth = () => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  const getToday = () => new Date().toISOString().split('T')[0];

  const [fromDate, setFromDate] = useState(getFirstDayOfMonth())
  const [toDate, setToDate] = useState(getToday())

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchReport = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`/reports/top-products?from_date=${fromDate}&to_date=${toDate}`, getAuthHeaders())
      setProducts(res.data.data || [])
      setSummary(res.data.summary || {})
    } catch (error) { toast.error("Failed to load Top Products report") } 
    finally { setLoading(false) }
  }

  useEffect(() => { fetchReport() }, [])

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
            th, td { border: 1px solid #cbd5e1 !important; padding: 8px !important; font-size: 11px !important; color: black !important; }
            th { background-color: #f8fafc !important; font-weight: bold !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; text-transform: uppercase; }
            @page { size: A4 portrait; margin: 0; }
          }
        `}
      </style>

      {/* SCREEN UI */}
      <div className="print-hidden space-y-6 animate-in fade-in duration-500">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-amber-50 p-3.5 rounded-xl text-amber-600 border border-amber-100"><Trophy size={24} strokeWidth={2.5} /></div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Top Selling Products</h2>
                <p className="text-sm text-slate-500 font-medium mt-0.5">Top 20 best-performing products by sales volume.</p>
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
                    <Button onClick={fetchReport} disabled={loading} className="h-10 px-5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold transition-all active:scale-95">
                        {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Filter className="h-4 w-4 mr-2" />} Filter
                    </Button>
                    <Button onClick={() => window.print()} variant="outline" className="h-10 px-4 rounded-lg font-bold border-amber-200 text-amber-700 hover:bg-amber-50 transition-all active:scale-95">
                        <Printer className="h-4 w-4 mr-2" /> Print
                    </Button>
                </div>
            </div>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                      <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Quantity Sold (Top 20)</p>
                      <p className="text-3xl font-black text-slate-800">{Number(summary.total_products_sold || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-4 bg-indigo-50 rounded-full text-indigo-500"><Package size={32}/></div>
              </div>

              <div className="bg-amber-50 p-6 rounded-2xl border-2 border-amber-500 shadow-sm flex items-center justify-between">
                  <div>
                      <p className="text-sm font-bold text-amber-700 uppercase tracking-wider mb-1">Revenue from Top Products</p>
                      <p className="text-3xl font-black text-amber-600">৳ {Number(summary.total_revenue_from_top || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
                  </div>
                  <div className="p-4 bg-amber-500 rounded-full text-white"><BarChart2 size={32}/></div>
              </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto min-h-[300px]">
                  <Table>
                      <TableHeader className="bg-slate-50">
                          <TableRow>
                              <TableHead className="font-bold text-slate-500 pl-6 py-4 w-16">RANK</TableHead>
                              <TableHead className="font-bold text-slate-500">PRODUCT NAME</TableHead>
                              <TableHead className="font-extrabold text-indigo-600 text-center">QTY SOLD</TableHead>
                              <TableHead className="font-bold text-slate-500 text-right">REVENUE GENERATED</TableHead>
                              <TableHead className="font-extrabold text-emerald-600 text-right pr-6">PROFIT EARNED</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {loading ? <TableRow><TableCell colSpan={5} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-amber-500" /></TableCell></TableRow>
                          : products.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center h-48 text-slate-500 font-medium">No sales data found.</TableCell></TableRow>
                          : products.map((p, idx) => (
                              <TableRow key={idx} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                                  <TableCell className="pl-6 py-4">
                                      <span className={`w-8 h-8 flex items-center justify-center rounded-full font-black text-sm ${idx < 3 ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
                                          #{idx + 1}
                                      </span>
                                  </TableCell>
                                  <TableCell className="font-bold text-slate-800 text-base">{p.product_name}</TableCell>
                                  <TableCell className="text-center font-black text-indigo-600 bg-indigo-50/30 text-lg">
                                      {Number(p.total_qty).toLocaleString('en-IN')}
                                  </TableCell>
                                  <TableCell className="text-right font-bold text-slate-600">
                                      ৳ {Number(p.total_revenue).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                                  </TableCell>
                                  <TableCell className="text-right pr-6 font-black text-emerald-600 bg-emerald-50/10 text-base">
                                      ৳ {Number(p.total_profit).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                                  </TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
              </div>
          </div>
      </div>

      {/* PRINT UI */}
      <div id="print-area" className="hidden print:block w-full">
          <div className="flex justify-between items-end border-b-2 border-slate-800 pb-6 mb-6">
              <div className="flex items-center gap-5">
                  <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                  <div>
                      <h1 className="text-2xl font-black uppercase tracking-widest text-slate-900">Multi-tenant SaaS ERP</h1>
                      <p className="text-xs font-medium mt-1 text-slate-600">Top Selling Products Report</p>
                  </div>
              </div>
              <div className="text-right">
                  <p className="text-xs font-semibold text-slate-700">Period: {new Date(fromDate).toLocaleDateString('en-GB')} to {new Date(toDate).toLocaleDateString('en-GB')}</p>
                  <p className="text-sm font-bold  mt-1 bg-amber-100 text-amber-800 px-3 py-1 inline-block">Top Revenue: ৳{Number(summary.total_revenue_from_top || 0).toLocaleString('en-IN', {minimumFractionDigits:2})}</p>
              </div>
          </div>
          <table>
              <thead>
                  <tr>
                      <th className="text-center w-16">Rank</th>
                      <th className="text-left">Product Name</th>
                      <th className="text-center">Qty Sold</th>
                      <th className="text-right">Revenue (৳)</th>
                      <th className="text-right">Profit (৳)</th>
                  </tr>
              </thead>
              <tbody>
                  {products.map((p, idx) => (
                      <tr key={idx}>
                          <td className="text-center font-black">#{idx + 1}</td>
                          <td className="font-bold text-slate-900">{p.product_name}</td>
                          <td className="text-center font-bold text-slate-700">{Number(p.total_qty).toLocaleString('en-IN')}</td>
                          <td className="text-right">{Number(p.total_revenue).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
                          <td className="text-right font-black">{Number(p.total_profit).toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
    </div>
  )
}