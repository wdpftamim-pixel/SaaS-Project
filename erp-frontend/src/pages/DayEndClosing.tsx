import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { MoonStar, Loader2, Lock, Printer } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function DayEndClosing() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    setLoading(true)
    axios.get(`/finance/day-end?date=${date}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` }
    }).then(res => setData(res.data.data)).catch(() => toast.error("Failed to load Day End data")).finally(() => setLoading(false))
  }, [date])

  return (
    <div id="print-area" className="max-w-5xl mx-auto space-y-6 print:m-0 print:space-y-4">
      {/*  MAGIC PRINT STYLE  */}
      <style>{`
        @media print {
          body { background-color: white !important; margin: 0; padding: 0; }
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area { position: absolute; left: 0; top: 0; width: 100%; padding: 20px; }
          .print-hidden, .print-hidden * { display: none !important; visibility: hidden !important; }
        }
      `}</style>
      
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-slate-200 p-6 rounded-3xl shadow-sm print:bg-transparent print:border-none print:shadow-none print:p-0 border-b-2 print:border-b-black print:rounded-none">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 flex items-center gap-2 uppercase tracking-wide"><MoonStar className="text-indigo-600 print-hidden" /> End of Day Summary (Z-Report)</h2>
          <p className="text-sm font-bold text-slate-600 mt-1">Generated For: {new Date(date).toLocaleDateString('en-GB')}</p>
        </div>
        <div className="flex items-center gap-3 print-hidden">
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-40 rounded-xl h-11 border-slate-300 bg-white" />
            <Button onClick={() => window.print()} className="h-11 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md"><Printer className="h-4 w-4 mr-2" /> Print Z-Report</Button>
        </div>
      </div>

      {loading ? <div className="h-64 flex justify-center items-center print-hidden"><Loader2 className="animate-spin text-indigo-600 h-8 w-8"/></div> : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3 print:gap-4">
            <div className="bg-indigo-50 border border-indigo-200 p-6 rounded-3xl print:border-black print:rounded-none print:bg-transparent">
              <span className="text-indigo-800 text-xs font-bold uppercase tracking-widest block mb-1 print:text-black">Total Sales (Gross)</span>
              <span className="text-3xl font-black text-indigo-900 print:text-black">৳ {Number(data?.sales_summary.total_sales).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-3xl print:border-black print:rounded-none print:bg-transparent">
              <span className="text-emerald-800 text-xs font-bold uppercase tracking-widest block mb-1 print:text-black">Actual Cash Collected</span>
              <span className="text-3xl font-black text-emerald-900 print:text-black">৳ {Number(data?.sales_summary.cash_collected).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
            </div>
            <div className="bg-rose-50 border border-rose-200 p-6 rounded-3xl print:border-black print:rounded-none print:bg-transparent">
              <span className="text-rose-800 text-xs font-bold uppercase tracking-widest block mb-1 print:text-black">Operating Expenses</span>
              <span className="text-3xl font-black text-rose-900 print:text-black">৳ {Number(data?.total_expenses).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden print:border-black print:rounded-none mt-8">
            <div className="p-4 border-b border-slate-200 bg-slate-50/50 print:bg-transparent print:border-black">
                <h3 className="font-extrabold text-slate-800 flex items-center gap-2 uppercase tracking-wider text-sm"><Lock size={16}/> Register Reconciliation</h3>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="print:border-b-black">
                  <TableHead className="pl-6 font-bold text-black uppercase text-xs">Register / Cashier</TableHead>
                  <TableHead className="font-bold text-black uppercase text-xs">Opening</TableHead>
                  <TableHead className="font-bold text-black uppercase text-xs">System Expected</TableHead>
                  <TableHead className="font-bold text-black uppercase text-xs bg-indigo-50/50 print:bg-transparent">Counted Cash</TableHead>
                  <TableHead className="font-bold text-black uppercase text-xs text-right pr-6">Short/Over</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.registers.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center h-32 text-slate-500 font-medium">No closed registers logged for this date.</TableCell></TableRow> : 
                  data?.registers.map((reg: any) => (
                    <TableRow key={reg.id} className="print:border-b-slate-300">
                      <TableCell className="pl-6"><span className="font-bold text-slate-900 text-base">{reg.name}</span> <span className="text-xs text-slate-500 block uppercase font-medium">Cashier: {reg.user?.name}</span></TableCell>
                      <TableCell className="font-medium text-slate-700">৳ {Number(reg.opening_balance).toLocaleString('en-IN')}</TableCell>
                      <TableCell className="font-medium text-slate-700">৳ {Number(reg.expected_balance).toLocaleString('en-IN')}</TableCell>
                      <TableCell className="font-black text-indigo-800 bg-indigo-50/30 print:bg-transparent text-lg">৳ {Number(reg.closing_balance).toLocaleString('en-IN')}</TableCell>
                      <TableCell className={`text-right pr-6 font-black text-base ${Number(reg.difference) === 0 ? 'text-emerald-600' : 'text-rose-600'} print:text-black`}>
                        {Number(reg.difference) > 0 ? '+' : ''}{Number(reg.difference).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                      </TableCell>
                    </TableRow>
                  ))
                }
              </TableBody>
            </Table>
          </div>

          {/* Signature Area for Print Only */}
          <div className="hidden print:flex justify-between items-end mt-24 px-8">
                <div className="text-center border-t border-black w-48 pt-2 font-bold text-sm">Prepared By (Cashier)</div>
                <div className="text-center border-t border-black w-48 pt-2 font-bold text-sm">Checked By (Manager)</div>
          </div>
        </>
      )}
    </div>
  )
}