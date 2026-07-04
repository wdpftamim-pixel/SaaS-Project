import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { ArrowDownRight, ArrowUpRight, Activity, Loader2, Printer, Wallet } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"

export default function CashFlowStatement() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    start_date: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    setLoading(true)
    axios.get(`/finance/cash-flow?start_date=${filters.start_date}&end_date=${filters.end_date}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }
    })
    .then(res => setData(res.data.data))
    .catch(() => toast.error("Failed to load Cash Flow data"))
    .finally(() => setLoading(false))
  }, [filters.start_date, filters.end_date])

  const chartData = [
    { name: 'Total Inflow', amount: Number(data?.summary?.total_inflow || 0), fill: '#10b981' }, // Emerald-500
    { name: 'Total Outflow', amount: Number(data?.summary?.total_outflow || 0), fill: '#f43f5e' }, // Rose-500
  ]

  // Type-safe tooltip formatter
  const formatTooltip = (value: number | string | Array<number | string>) => {
    if (typeof value === 'number') {
      return [`৳ ${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 'Amount'];
    }
    return [value, 'Amount'];
  };

  return (
    <div id="print-area" className="max-w-7xl mx-auto space-y-8 print:m-0 print:p-8">
      {/* --- ADVANCED PRINT STYLES --- */}
      <style>{`
        @media print {
          body { background-color: white !important; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area { position: absolute; left: 0; top: 0; width: 100%; padding: 20px; }
          .print-hidden, .print-hidden * { display: none !important; visibility: hidden !important; height: 0 !important; }
          .print-border { border: 1px solid #e2e8f0 !important; }
        }
      `}</style>
      
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-6 bg-white/40 backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] shadow-sm print:bg-transparent print:border-none print:shadow-none print:p-0 print:mb-8">
        <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-50 rounded-2xl print-hidden">
                <Activity className="text-indigo-600 h-8 w-8" /> 
            </div>
            <div>
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">Cash Flow Statement</h2>
                <p className="text-sm font-semibold text-slate-500 mt-1 flex items-center gap-1.5">
                    Track the movement of cash in and out of your business.
                </p>
                <div className="hidden print:block mt-2 font-bold text-slate-600">
                    Period: {new Date(filters.start_date).toLocaleDateString('en-GB')} to {new Date(filters.end_date).toLocaleDateString('en-GB')}
                </div>
            </div>
        </div>

        <div className="flex items-center gap-4 w-full lg:w-auto print-hidden">
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-200 flex-1 lg:flex-none">
            <Input 
              type="date" 
              value={filters.start_date} 
              onChange={e => setFilters({...filters, start_date: e.target.value})} 
              className="border-none bg-transparent h-10 font-bold text-slate-700 w-full lg:w-auto" 
            />
            <span className="text-slate-300 font-bold px-1">to</span>
            <Input 
              type="date" 
              value={filters.end_date} 
              onChange={e => setFilters({...filters, end_date: e.target.value})} 
              className="border-none bg-transparent h-10 font-bold text-slate-700 w-full lg:w-auto" 
            />
          </div>
          <Button onClick={() => window.print()} className="h-14 px-8 rounded-2xl bg-slate-800 hover:bg-black text-white font-bold shadow-lg transition-transform hover:scale-105 shrink-0">
              <Printer className="h-5 w-5 mr-2" /> Print
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="h-[50vh] flex justify-center items-center print-hidden">
            <Loader2 className="animate-spin text-indigo-600 h-10 w-10"/>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Chart Section */}
          <div className="xl:col-span-3 bg-white rounded-[2rem] shadow-sm p-8 border border-slate-100 transition-all hover:shadow-md print-hidden">
             <h3 className="font-extrabold text-lg text-slate-800 mb-8 flex items-center justify-between">
                 Inflow vs Outflow Overview
                 <span className="text-xs bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full">Comparison</span>
             </h3>
             <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="4 4" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#475569', fontWeight: 700, fontSize: 13}} width={110} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc', opacity: 0.6}}
                    contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '10px 15px'}}
                    labelStyle={{fontWeight: 'bold', color: '#1e293b', marginBottom: '4px'}}
                    formatter={formatTooltip as any}
                  />
                  <Bar dataKey="amount" radius={[0, 8, 8, 0]} maxBarSize={45}>
                    {chartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.fill} />))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
             </div>
          </div>

          {/* INFLOWS */}
          <div className="xl:col-span-1 bg-emerald-50/30 p-8 rounded-[2rem] border border-emerald-100 shadow-sm print:border print:border-slate-300 transition-all hover:shadow-md">
            <h3 className="text-xl font-black text-emerald-800 flex items-center gap-2 mb-6 border-b-2 border-emerald-100 pb-4 uppercase tracking-widest print:text-black print:border-black">
                <ArrowDownRight className="h-6 w-6 text-emerald-600 print:text-black" /> Cash Inflows
            </h3>
            <div className="space-y-5">
              {data?.inflows.map((item: any, i: number) => (
                <div key={i} className="flex justify-between items-center group">
                    <span className="text-sm font-bold text-slate-600 group-hover:text-emerald-700 transition-colors flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 print:bg-black"></span>
                        {item.name}
                    </span> 
                    <span className="font-black text-slate-800">৳ {Number(item.amount).toLocaleString('en-IN')}</span>
                </div>
              ))}
              
              <div className="mt-8 pt-6 border-t-4 border-emerald-500 flex justify-between items-center text-xl font-black text-emerald-900 bg-emerald-100/50 p-4 rounded-xl print:bg-transparent print:text-black print:border-black print:p-2">
                  <span className="uppercase tracking-wider text-sm">Total Inflow</span>
                  <span>৳ {Number(data?.summary.total_inflow).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
              </div>
            </div>
          </div>

          {/* OUTFLOWS */}
          <div className="xl:col-span-1 bg-rose-50/30 p-8 rounded-[2rem] border border-rose-100 shadow-sm print:border print:border-slate-300 transition-all hover:shadow-md">
            <h3 className="text-xl font-black text-rose-800 flex items-center gap-2 mb-6 border-b-2 border-rose-100 pb-4 uppercase tracking-widest print:text-black print:border-black">
                <ArrowUpRight className="h-6 w-6 text-rose-600 print:text-black" /> Cash Outflows
            </h3>
            <div className="space-y-5">
              {data?.outflows.map((item: any, i: number) => (
                <div key={i} className="flex justify-between items-center group">
                    <span className="text-sm font-bold text-slate-600 group-hover:text-rose-700 transition-colors flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 print:bg-black"></span>
                        {item.name}
                    </span> 
                    <span className="font-black text-slate-800">৳ {Number(item.amount).toLocaleString('en-IN')}</span>
                </div>
              ))}
              
              <div className="mt-8 pt-6 border-t-4 border-rose-500 flex justify-between items-center text-xl font-black text-rose-900 bg-rose-100/50 p-4 rounded-xl print:bg-transparent print:text-black print:border-black print:p-2">
                  <span className="uppercase tracking-wider text-sm">Total Outflow</span>
                  <span>৳ {Number(data?.summary.total_outflow).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
              </div>
            </div>
          </div>

          {/* NET CASH FLOW */}
          <div className={`xl:col-span-1 p-8 lg:p-10 rounded-[2rem] shadow-md border flex flex-col justify-center items-center text-center transition-all hover:scale-[1.02]
              ${data?.summary.net_cash_flow >= 0 
                  ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 border-emerald-600 text-white' 
                  : 'bg-gradient-to-br from-rose-500 to-rose-600 border-rose-600 text-white'} 
              print:border-4 print:text-black print:bg-none print:shadow-none`}
          >
            <Wallet className="h-12 w-12 mb-4 opacity-80 print:hidden" />
            <span className="text-sm font-bold uppercase tracking-widest mb-3 opacity-90">Net Cash Flow</span>
            <span className="text-4xl lg:text-5xl font-black tracking-tight">
                ৳ {Number(data?.summary.net_cash_flow).toLocaleString('en-IN', {minimumFractionDigits: 2})}
            </span>
            <p className="mt-6 text-sm font-medium opacity-80 print:hidden">
                {data?.summary.net_cash_flow >= 0 
                    ? "Positive cash flow indicates healthy liquidity." 
                    : "Negative cash flow indicates more money spent than earned."}
            </p>
          </div>
        </div>
      )}
      
      {/* Print Only Footer */}
      <div className="hidden print:block mt-16 text-center text-sm font-bold text-slate-500 border-t border-slate-200 pt-4">
        End of Cash Flow Statement — Generated by Multi-Tenant SaaS ERP
      </div>
    </div>
  )
}