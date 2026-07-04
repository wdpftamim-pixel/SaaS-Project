import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, PackageOpen, Printer, AlertTriangle, XOctagon, Search, ChevronLeft, ChevronRight, BarChart3, Database } from "lucide-react"
import myLogo from '@/assets/logo_(2).png';

export default function StockReport() {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [summary, setSummary] = useState<any>({})
  const [loading, setLoading] = useState(true)
  
  //   Filters & Pagination States
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchReport = async (page = 1, search = searchQuery) => {
    setLoading(true)
    try {
      const res = await axios.get(`/reports/stock?page=${page}&category_id=${selectedCategory}&search=${search}`, getAuthHeaders())
      setProducts(res.data.data || [])
      setSummary(res.data.summary || {})
      setCurrentPage(res.data.current_page || 1)
      setLastPage(res.data.last_page || 1)
      setTotalCount(res.data.total || 0)
    } catch (error) { toast.error("Failed to load stock report") } 
    finally { setLoading(false) }
  }

  const fetchCategories = async () => {
      try {
          const res = await axios.get(`/categories`, getAuthHeaders())
          //   Fixed Category Mapping Issue
          setCategories(res.data.categories?.data || res.data.data || res.data || [])
      } catch (error) { console.error("Failed to load categories") }
  }

  useEffect(() => { 
      fetchCategories() 
  }, [])

  useEffect(() => { 
      const delayFn = setTimeout(() => { fetchReport(1, searchQuery) }, 500)
      return () => clearTimeout(delayFn)
  }, [selectedCategory, searchQuery])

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

      {/* ========================================== */}
      {/* 1. SCREEN UI (Smart Dashboard View)        */}
      {/* ========================================== */}
      <div className="print-hidden space-y-6 animate-in fade-in duration-500">
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-sky-500 to-indigo-600 p-3 rounded-xl text-white shadow-lg shadow-sky-200">
                  <Database size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Stock & Inventory</h2>
                <p className="text-sm text-slate-500 font-medium">Real-time inventory valuation and alerts.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 bg-white p-2.5 rounded-2xl border border-slate-100 shadow-sm">
                <div className="relative w-56">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input placeholder="Search product or SKU..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-10 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-sky-500" />
                </div>
                <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-sky-500 cursor-pointer">
                    <option value="all">All Categories</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="w-px h-8 bg-slate-200 mx-1"></div>
                <Button onClick={() => window.print()} className="h-10 px-5 rounded-xl font-bold bg-sky-50 text-sky-700 hover:bg-sky-100 hover:text-sky-800 border border-sky-200 shadow-sm transition-all active:scale-95">
                    <Printer className="h-4 w-4 mr-2" /> Print Report
                </Button>
            </div>
          </div>

          {/*   Smart Gradient Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-3xl shadow-lg shadow-slate-200 text-white relative overflow-hidden">
                  <PackageOpen size={80} className="absolute -right-4 -top-4 opacity-10" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Items in Catalog</p>
                  <p className="text-3xl font-black mt-2">{summary.total_items || 0}</p>
              </div>
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-3xl shadow-lg shadow-emerald-200 text-white relative overflow-hidden">
                  <BarChart3 size={80} className="absolute -right-4 -top-4 opacity-20" />
                  <p className="text-xs font-bold text-emerald-100 uppercase tracking-wider">Total Stock Value</p>
                  <p className="text-3xl font-black mt-2">৳ {Number(summary.total_stock_value || 0).toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-amber-200 shadow-sm relative overflow-hidden group">
                  <AlertTriangle size={80} className="absolute -right-4 -top-4 text-amber-50 opacity-50 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1"><AlertTriangle size={14}/> Low Stock Alerts</p>
                  <p className="text-3xl font-black text-amber-700 mt-2">{summary.low_stock_items || 0}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-rose-200 shadow-sm relative overflow-hidden group">
                  <XOctagon size={80} className="absolute -right-4 -top-4 text-rose-50 opacity-50 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-bold text-rose-600 uppercase tracking-wider flex items-center gap-1"><XOctagon size={14}/> Out of Stock</p>
                  <p className="text-3xl font-black text-rose-700 mt-2">{summary.out_of_stock_items || 0}</p>
              </div>
          </div>

          {/* Data Table */}
          <div className="bg-white border border-slate-100 shadow-sm rounded-3xl overflow-hidden flex flex-col">
              <div className="overflow-x-auto min-h-[400px]">
                  <Table>
                      <TableHeader className="bg-slate-50">
                          <TableRow>
                              <TableHead className="font-extrabold text-slate-500 pl-6 py-4">PRODUCT DETAILS</TableHead>
                              <TableHead className="font-extrabold text-slate-500">CATEGORY</TableHead>
                              <TableHead className="font-extrabold text-slate-500 text-center">CURRENT STOCK</TableHead>
                              <TableHead className="font-extrabold text-slate-500 text-center">STATUS</TableHead>
                              <TableHead className="font-extrabold text-slate-800 text-right pr-6">STOCK VALUE</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {loading ? <TableRow><TableCell colSpan={5} className="text-center h-64"><Loader2 className="mx-auto h-8 w-8 animate-spin text-sky-600" /></TableCell></TableRow>
                          : products.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center h-64 text-slate-400 font-medium">No products found.</TableCell></TableRow>
                          : products.map(prod => (
                              <TableRow key={prod.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                                  <TableCell className="pl-6 py-4">
                                      <p className="font-bold text-slate-800 text-base">{prod.name}</p>
                                      <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">SKU: {prod.sku || 'N/A'} • BRAND: {prod.brand}</p>
                                  </TableCell>
                                  <TableCell>
                                      <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg text-xs font-bold">{prod.category}</span>
                                  </TableCell>
                                  <TableCell className="text-center">
                                      <span className={`text-xl font-black ${prod.stock_qty <= 0 ? 'text-rose-600' : prod.stock_qty <= prod.alert_qty ? 'text-amber-600' : 'text-emerald-600'}`}>
                                          {/*   formatting applied here */}
                                          {Number(prod.stock_qty).toLocaleString('en-IN')}
                                      </span>
                                  </TableCell>
                                  <TableCell className="text-center">
                                      {prod.status === 'out_of_stock' && <span className="bg-rose-100 text-rose-700 text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider">Out of Stock</span>}
                                      {prod.status === 'low_stock' && <span className="bg-amber-100 text-amber-700 text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider">Low Stock</span>}
                                      {prod.status === 'in_stock' && <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider">In Stock</span>}
                                  </TableCell>
                                  <TableCell className="text-right pr-6">
                                      <span className="font-black text-slate-700 text-lg">৳ {Number(prod.stock_value).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                                  </TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
              </div>

              {/*  Pagination */}
              {!loading && totalCount > 0 && (
                <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
                  <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> products</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchReport(currentPage - 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200 hover:bg-slate-100"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
                    <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchReport(currentPage + 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200 hover:bg-slate-100">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
                  </div>
                </div>
              )}
          </div>
      </div>

      {/* ========================================== */}
      {/* 2. PRINT UI (Hidden on screen)             */}
      {/* ========================================== */}
      <div id="print-area" className="hidden print:block w-full">
          <div className="flex justify-between items-center border-b-2 border-slate-800 pb-6 mb-6">
              <div className="flex items-center gap-6">
                  <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                  <div>
                      <h1 className="text-2xl font-black uppercase tracking-widest text-slate-900">Multi-tenant SaaS ERP</h1>
                      <p className="text-xs font-medium mt-1 text-slate-600">Stock & Inventory Valuation Report</p>
                  </div>
              </div>
              <div className="text-right">
                  <p className="text-sm font-semibold text-slate-700">Generated: {new Date().toLocaleDateString('en-GB')}</p>
                  <p className="text-sm font-bold text-slate-900 mt-1 bg-slate-100 px-3 py-1 inline-block">Total Stock Value: ৳{Number(summary.total_stock_value || 0).toLocaleString('en-IN')}</p>
              </div>
          </div>
          <table>
              <thead>
                  <tr>
                      <th className="text-left w-1/3">Product Details</th>
                      <th className="text-left">Category</th>
                      <th className="text-center">Current Stock</th>
                      <th className="text-center">Status</th>
                      <th className="text-right">Total Value (৳)</th>
                  </tr>
              </thead>
              <tbody>
                  {products.length === 0 ? (
                      <tr><td colSpan={5} className="text-center py-6 italic text-slate-500">No stock records found.</td></tr>
                  ) : (
                      products.map(p => (
                          <tr key={p.id}>
                              <td>
                                  <span className="font-bold text-slate-900 block">{p.name}</span>
                                  <span className="text-[10px] text-slate-600 font-medium">SKU: {p.sku || 'N/A'}</span>
                              </td>
                              <td className="text-sm">{p.category}</td>
                              <td className="text-center font-black">{Number(p.stock_qty).toLocaleString('en-IN')}</td>
                              <td className="text-center uppercase text-[10px] font-bold text-slate-600">{p.status.replace('_', ' ')}</td>
                              <td className="text-right font-black text-slate-800">{Number(p.stock_value).toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                          </tr>
                      ))
                  )}
              </tbody>
          </table>
          <div className="mt-12 flex justify-between items-end border-t border-slate-300 pt-4">
              <div>
                  <p className="text-[10px] text-slate-500 italic">This report is system generated and does not require a physical signature.</p>
              </div>
          </div>
      </div>
    </div>
  )
}