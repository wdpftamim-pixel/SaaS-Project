import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Loader2, TrendingUp, TrendingDown, Printer, Calendar, Filter, PieChart, RotateCcw, Building2 } from "lucide-react"
import myLogo from '@/assets/logo_(2).png';

export default function ProfitLossReport() {
  const [summary, setSummary] = useState<any>({})
  const [loading, setLoading] = useState(true)

  const getFirstDayOfMonth = () => {
      const d = new Date();
      return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  };
  const getToday = () => new Date().toISOString().split('T')[0];

  const [fromDate, setFromDate] = useState(getFirstDayOfMonth())
  const [toDate, setToDate] = useState(getToday())

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchReport = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`/reports/profit-loss?from_date=${fromDate}&to_date=${toDate}`, getAuthHeaders())
      setSummary(res.data.summary || {})
    } catch (error) { toast.error("Failed to load P&L report") } 
    finally { setLoading(false) }
  }

  useEffect(() => { fetchReport() }, [])

  const resetFilters = () => {
      setFromDate(getFirstDayOfMonth());
      setToDate(getToday());
      setTimeout(() => fetchReport(), 100);
  }

  const isProfit = Number(summary.net_profit) >= 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6 print:m-0 print:p-0">
      
      {/*    PRINT CSS */}
      <style>
        {`
          @media print {
            .print-hidden { display: none !important; }
            aside, header, nav, .sidebar { display: none !important; }
            body, html, #root, main, div[class*="ml-"] { height: auto !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background: white !important; }
            #print-area { display: block !important; width: 100% !important; padding: 15mm !important; color: black !important; }
            .pl-row { border-bottom: 1px solid #e2e8f0 !important; padding: 8px 16px !important; }
            .pl-header { background-color: #f8fafc !important; font-weight: bold !important; border-bottom: 2px solid #0f172a !important;}
            @page { size: A4 portrait; margin: 0; }
          }
        `}
      </style>

      {/* ========================================== */}
      {/* 1. SCREEN UI (Smart Dashboard View)        */}
      {/* ========================================== */}
      <div className="print-hidden space-y-6 animate-in fade-in duration-500">
          
          {/* Header & Filters (Perfectly Aligned) */}
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-50 p-3.5 rounded-xl text-indigo-600 border border-indigo-100">
                  <PieChart size={24} strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Profit & Loss Statement</h2>
                <p className="text-sm text-slate-500 font-medium mt-0.5">Real-time income and operating expenses analysis.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                <div className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 h-10 transition-colors focus-within:border-indigo-400 focus-within:bg-white">
                    <Calendar size={14} className="text-slate-400 shrink-0" />
                    <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="text-sm font-bold text-slate-700 bg-transparent outline-none w-28" />
                </div>
                <span className="text-slate-300 font-medium text-sm">to</span>
                <div className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 h-10 transition-colors focus-within:border-indigo-400 focus-within:bg-white">
                    <Calendar size={14} className="text-slate-400 shrink-0" />
                    <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="text-sm font-bold text-slate-700 bg-transparent outline-none w-28" />
                </div>
                
                <div className="flex items-center gap-2 ml-auto lg:ml-2">
                    <Button onClick={fetchReport} disabled={loading} className="h-10 px-5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold transition-all active:scale-95">
                        {loading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Filter className="h-4 w-4 mr-2" />} Filter
                    </Button>
                    <Button onClick={resetFilters} variant="outline" className="h-10 w-10 p-0 rounded-lg text-slate-500 border-slate-200 hover:bg-slate-100" title="Reset Filters">
                        <RotateCcw className="h-4 w-4" />
                    </Button>
                    <div className="w-px h-6 bg-slate-200 mx-1"></div>
                    <Button onClick={() => window.print()} variant="outline" className="h-10 px-4 rounded-lg font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50 transition-all active:scale-95">
                        <Printer className="h-4 w-4 mr-2" /> Print
                    </Button>
                </div>
            </div>
          </div>

          {/*    Smart Summary Cards (Clean & Minimal) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
                  <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600"><TrendingUp size={20}/></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-50 px-2 py-1 rounded">Income</span>
                  </div>
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Revenue</p>
                  <p className="text-3xl font-black text-slate-800">৳ {Number(summary.total_revenue || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-center">
                  <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-rose-50 rounded-lg text-rose-600"><TrendingDown size={20}/></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-50 px-2 py-1 rounded">Expenses</span>
                  </div>
                  <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Operating Expenses</p>
                  <p className="text-3xl font-black text-slate-800">৳ {Number(summary.total_operating_expenses || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>

              <div className={`p-6 rounded-2xl shadow-sm flex flex-col justify-center border-2 ${isProfit ? 'bg-emerald-50/50 border-emerald-500' : 'bg-rose-50/50 border-rose-500'}`}>
                  <div className="flex justify-between items-start mb-4">
                      <div className={`p-2 rounded-lg text-white ${isProfit ? 'bg-emerald-500' : 'bg-rose-500'}`}><Building2 size={20}/></div>
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded text-white ${isProfit ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                          {isProfit ? 'Profit' : 'Loss'}
                      </span>
                  </div>
                  <p className={`text-sm font-bold uppercase tracking-wider mb-1 ${isProfit ? 'text-emerald-700' : 'text-rose-700'}`}>Net Balance</p>
                  <p className={`text-3xl font-black ${isProfit ? 'text-emerald-700' : 'text-rose-700'}`}>৳ {Number(summary.net_profit || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</p>
              </div>
          </div>

          {/*  Professional Ledger Layout */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              {loading ? (
                  <div className="h-64 flex justify-center items-center"><Loader2 className="animate-spin h-8 w-8 text-indigo-600" /></div>
              ) : (
                  <div className="flex flex-col">
                      {/* Table Header */}
                      <div className="grid grid-cols-2 bg-slate-100 px-8 py-3 border-b border-slate-200">
                          <span className="font-black text-slate-600 uppercase text-xs tracking-widest">Account Particulars</span>
                          <span className="font-black text-slate-600 uppercase text-xs tracking-widest text-right">Amount (BDT)</span>
                      </div>

                      {/* 1. Revenue Section */}
                      <div className="px-8 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center gap-2">
                          <TrendingUp size={16} className="text-emerald-500"/> 
                          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Income / Revenue</h3>
                      </div>
                      
                      <div className="flex justify-between items-center py-3 px-8 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                          <span className="text-sm font-semibold text-slate-600 pl-6">Total Sales Revenue</span>
                          <span className="text-sm font-bold text-slate-800">৳ {Number(summary.total_revenue || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>
                      
                      {/* Gross Profit Subtotal */}
                      <div className="flex justify-between items-center py-3 px-8 border-b border-slate-200 bg-slate-50">
                          <span className="font-black text-slate-700 uppercase text-[11px] tracking-widest pl-6">Gross Profit (Revenue - COGS)</span>
                          <span className="font-black text-emerald-600 text-base">৳ {Number(summary.gross_profit || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>

                      {/* 2. Expense Section */}
                      <div className="px-8 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center gap-2 mt-4">
                          <TrendingDown size={16} className="text-rose-500"/> 
                          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Operating Expenses</h3>
                      </div>

                      <div className="flex justify-between items-center py-3 px-8 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                          <span className="text-sm font-semibold text-slate-600 pl-6">General Expenses (Bills, Maintenance, etc.)</span>
                          <span className="text-sm font-bold text-rose-600">৳ {Number(summary.total_expenses || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>
                      <div className="flex justify-between items-center py-3 px-8 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                          <span className="text-sm font-semibold text-slate-600 pl-6">Payroll (Salaries Paid)</span>
                          <span className="text-sm font-bold text-rose-600">৳ {Number(summary.total_payroll || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>
                      
                      {/* Total Expenses Subtotal */}
                      <div className="flex justify-between items-center py-3 px-8 border-b border-slate-200 bg-slate-50">
                          <span className="font-black text-slate-700 uppercase text-[11px] tracking-widest pl-6">Total Operating Expenses</span>
                          <span className="font-black text-rose-600 text-base">৳ {Number(summary.total_operating_expenses || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>

                      {/* 3. Final Net Profit/Loss */}
                      <div className="px-8 py-6 bg-green-600 flex justify-between items-center">
                          <span className="font-black uppercase tracking-widest text-lg text-white">Net Profit / (Loss) for Period</span>
                          <span className={`font-black text-3xl ${isProfit ? 'text-white' : 'text-rose-400'}`}>
                              ৳ {Number(summary.net_profit || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                          </span>
                      </div>
                  </div>
              )}
          </div>
      </div>

      {/* ========================================== */}
      {/* 2. PRINT UI (Accounting Standard Format)   */}
      {/* ========================================== */}
      <div id="print-area" className="hidden print:block w-full">
          <div className="flex justify-between items-end border-b-2 border-slate-800 pb-6 mb-8">
              <div className="flex items-center gap-5">
                  <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                  <div>
                      <h1 className="text-2xl font-black uppercase tracking-widest text-slate-900">Multi-tenant SaaS ERP</h1>
                      <p className="text-xs font-medium mt-1 text-slate-600">123 Corporate Area, Chittagong | Phone: +880 1234 567890</p>
                  </div>
              </div>
              <div className="text-right">
                  <h2 className="text-lg font-bold uppercase tracking-widest text-slate-900">Statement of Profit & Loss</h2>
                  <p className="text-xs font-semibold text-slate-700 mt-1">Period: {new Date(fromDate).toLocaleDateString('en-GB')} to {new Date(toDate).toLocaleDateString('en-GB')}</p>
              </div>
          </div>

          <div className="border border-slate-300">
              <div className="pl-header flex justify-between px-6 py-2 text-[10px] uppercase tracking-widest text-slate-600">
                  <span>Particulars</span><span>Amount (BDT)</span>
              </div>
              
              <div className="p-0">
                  {/* Income Print */}
                  <div className="px-6 py-4">
                      <h4 className="font-bold text-slate-800 uppercase tracking-wider mb-2 text-sm underline underline-offset-4">Income / Revenue</h4>
                      <div className="flex justify-between pl-row text-xs pl-4">
                          <span>Sales Revenue</span>
                          <span className="font-medium">{Number(summary.total_revenue || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>
                      <div className="flex justify-between pl-row text-xs font-bold bg-slate-50 px-4 mt-2">
                          <span className="uppercase tracking-wider">Gross Profit (Revenue - COGS)</span>
                          <span>{Number(summary.gross_profit || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>
                  </div>

                  {/* Expense Print */}
                  <div className="px-6 py-4 border-t border-slate-300">
                      <h4 className="font-bold text-slate-800 uppercase tracking-wider mb-2 text-sm underline underline-offset-4">Operating Expenses</h4>
                      <div className="flex justify-between pl-row text-xs pl-4">
                          <span>General Administrative Expenses</span>
                          <span className="font-medium">{Number(summary.total_expenses || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>
                      <div className="flex justify-between pl-row text-xs pl-4">
                          <span>Payroll / Salaries</span>
                          <span className="font-medium">{Number(summary.total_payroll || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>
                      <div className="flex justify-between pl-row text-xs font-bold bg-slate-50 px-4 mt-2">
                          <span className="uppercase tracking-wider">Total Operating Expenses</span>
                          <span>{Number(summary.total_operating_expenses || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                      </div>
                  </div>
              </div>

              {/* Final Print Net Profit */}
              <div className="px-6 py-4 border-t-2 border-slate-800 bg-slate-100 flex justify-between items-center">
                  <span className="font-black text-sm uppercase tracking-widest">Net Profit / (Loss)</span>
                  <span className="font-black text-xl border-b-4 border-double border-slate-800 pb-1">
                      ৳ {Number(summary.net_profit || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                  </span>
              </div>
          </div>

          <div className="mt-16 pt-4 flex justify-between items-end border-t border-slate-300">
              <p className="text-[10px] text-slate-500 italic">This is an auto-generated financial statement. Generated on: {new Date().toLocaleString('en-GB')}</p>
              <div className="w-40 border-t border-slate-800 pt-1 text-center"><p className="font-bold text-[10px] uppercase text-slate-700">Authorized Signatory</p></div>
          </div>
      </div>
    </div>
  )
}