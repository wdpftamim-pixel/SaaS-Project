import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Scale, Loader2, Printer, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"

export default function BalanceSheet() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`/chart-of-accounts/summary`, { headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }})
      .then(res => setData(res.data.data)).catch(() => toast.error("Failed to load Balance Sheet")).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="h-[70vh] flex justify-center items-center print-hidden"><Loader2 className="animate-spin text-indigo-600 h-10 w-10"/></div>

  const assets = Number(data?.assets.cash_bank) + Number(data?.assets.accounts_receivable) + Number(data?.assets.inventory_asset)
  const liabilities = Number(data?.liabilities.accounts_payable) + Number(data?.liabilities.tax_payable)
  const equity = assets - liabilities

  // Prevent empty chart rendering
  const hasAssets = assets > 0;
  const assetData = hasAssets ? [
    { name: 'Cash & Bank', value: Number(data?.assets.cash_bank), fill: '#3b82f6' },      // Blue
    { name: 'Inventory Asset', value: Number(data?.assets.inventory_asset), fill: '#10b981' }, // Emerald
    { name: 'Receivables', value: Number(data?.assets.accounts_receivable), fill: '#f59e0b' }, // Amber
  ] : [{ name: 'No Assets', value: 1, fill: '#e2e8f0' }];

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
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-slate-200 p-8 rounded-[2rem] shadow-sm print:bg-transparent print:border-none print:shadow-none print:p-0 print:mb-8">
        <div className="flex items-start gap-4">
            <div className="p-3 bg-indigo-50 rounded-2xl print-hidden">
                <Scale className="text-indigo-600 h-8 w-8" /> 
            </div>
            <div>
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">Balance Sheet</h2>
                <p className="text-sm font-semibold text-slate-500 mt-1 flex items-center gap-1.5">
                    <Info size={14}/> Snapshot of Assets, Liabilities, and Equity as of <span className="font-bold text-indigo-600">{new Date().toLocaleDateString('en-GB')}</span>
                </p>
            </div>
        </div>
        <Button onClick={() => window.print()} className="h-12 px-8 rounded-xl bg-slate-800 hover:bg-black text-white font-bold shadow-lg transition-transform hover:scale-105 print-hidden">
            <Printer className="h-5 w-5 mr-2" /> Print Statement
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Visual Asset Distribution (Chart) */}
        <div className="bg-white rounded-[2rem] shadow-sm p-8 border border-slate-100 flex flex-col transition-all hover:shadow-md print-hidden">
            <h3 className="font-extrabold text-lg text-slate-800 mb-6 flex items-center justify-between">
                Asset Distribution
                <span className="text-xs bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full">Visual</span>
            </h3>
            <div className="flex-1 w-full min-h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie 
                            data={assetData} cx="50%" cy="50%" 
                            innerRadius={80} outerRadius={110} 
                            paddingAngle={6} dataKey="value" stroke="none" 
                            cornerRadius={10}
                        >
                            {assetData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.fill} />))}
                        </Pie>
                        {hasAssets && (
                            <Tooltip 
                                contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '10px 15px'}} 
                                formatter={(value: any) => [`৳ ${Number(value).toLocaleString('en-IN', {minimumFractionDigits: 2})}`, 'Amount']} 
                            />
                        )}
                        <Legend verticalAlign="bottom" height={40} iconType="circle" wrapperStyle={{fontSize: '13px', fontWeight: 600, color: '#475569', paddingTop: '20px'}} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* ASSETS Column */}
        <div className="bg-white rounded-[2rem] shadow-sm p-8 lg:p-10 border border-slate-100 print:border print:rounded-2xl transition-all hover:shadow-md">
          <h3 className="text-2xl font-black text-indigo-900 border-b-2 border-indigo-100 pb-4 mb-6 uppercase tracking-widest print:text-black print:border-black">Assets</h3>
          
          <div className="space-y-6">
            <div className="flex justify-between items-center group">
                <span className="text-slate-600 font-bold group-hover:text-indigo-600 transition-colors">Cash & Bank</span> 
                <span className="font-black text-xl text-slate-800">৳ {Number(data?.assets.cash_bank).toLocaleString('en-IN')}</span>
            </div>
            
            <div className="flex justify-between items-center group">
                <span className="text-slate-600 font-bold group-hover:text-indigo-600 transition-colors">Accounts Receivable</span> 
                <span className="font-black text-xl text-slate-800">৳ {Number(data?.assets.accounts_receivable).toLocaleString('en-IN')}</span>
            </div>
            
            <div className="flex justify-between items-center group">
                <span className="text-slate-600 font-bold group-hover:text-indigo-600 transition-colors">Inventory Asset</span> 
                <span className="font-black text-xl text-slate-800">৳ {Number(data?.assets.inventory_asset).toLocaleString('en-IN')}</span>
            </div>
          </div>
          
          <div className="mt-10 pt-6 border-t-4 border-indigo-600 flex justify-between items-center text-2xl font-black text-indigo-900 bg-indigo-50/50 p-6 rounded-2xl print:bg-transparent print:text-black print:border-black print:p-4">
            <span className="uppercase tracking-wider text-sm">Total Assets</span>
            <span>৳ {assets.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
          </div>
        </div>

        {/* LIABILITIES & EQUITY Column */}
        <div className="bg-white rounded-[2rem] shadow-sm p-8 lg:p-10 border border-slate-100 print:border print:rounded-2xl transition-all hover:shadow-md">
          <h3 className="text-2xl font-black text-rose-900 border-b-2 border-rose-100 pb-4 mb-6 uppercase tracking-widest print:text-black print:border-black">Liabilities & Equity</h3>
          
          <div className="space-y-6">
            <div className="flex justify-between items-center group">
                <span className="text-slate-600 font-bold group-hover:text-rose-600 transition-colors">Accounts Payable</span> 
                <span className="font-black text-xl text-slate-800">৳ {Number(data?.liabilities.accounts_payable).toLocaleString('en-IN')}</span>
            </div>
            
            <div className="flex justify-between items-center group">
                <span className="text-slate-600 font-bold group-hover:text-rose-600 transition-colors">Tax / VAT Payable</span> 
                <span className="font-black text-xl text-slate-800">৳ {Number(data?.liabilities.tax_payable).toLocaleString('en-IN')}</span>
            </div>
            
            <div className="flex justify-between items-center mt-8 pt-6 border-t border-slate-100 group">
                <span className="text-slate-800 font-extrabold text-lg">Retained Earnings <span className="block text-xs text-slate-400 uppercase tracking-widest font-bold">(Equity)</span></span> 
                <span className="font-black text-emerald-600 text-2xl">৳ {equity.toLocaleString('en-IN')}</span>
            </div>
          </div>
          
          <div className="mt-10 pt-6 border-t-4 border-rose-600 flex justify-between items-center text-2xl font-black text-rose-900 bg-rose-50/50 p-6 rounded-2xl print:bg-transparent print:text-black print:border-black print:p-4">
            <span className="uppercase tracking-wider text-sm">Total Liab. & Equity</span>
            <span>৳ {(liabilities + equity).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
          </div>
        </div>
      </div>
      
      {/* Print Only Footer */}
      <div className="hidden print:block mt-16 text-center text-sm font-bold text-slate-500 border-t border-slate-200 pt-4">
        End of Balance Sheet Statement — Generated by Multi-Tenant SaaS ERP
      </div>
      
    </div>
  )
}