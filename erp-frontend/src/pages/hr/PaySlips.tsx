import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import myLogo from '@/assets/logo_(2).png';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Loader2, FileText, Printer, CheckCircle2, Clock, CheckCircle } from "lucide-react"

export default function PaySlips() {
  const [payrolls, setPayrolls] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  //  Dynamic Payment Methods State
  const [paymentMethods, setPaymentMethods] = useState<any[]>([])

  // Filters
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())

  // Modal States
  const [selectedSlip, setSelectedSlip] = useState<any>(null)
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false)
  
  const [isPayModalOpen, setIsPayModalOpen] = useState(false)
  const [isPaying, setIsPaying] = useState(false)
  // Default value will be updated dynamically 
  const [payForm, setPayForm] = useState({ payment_method: "", note: "" })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  //  Fetch Global Payment Settings
  const fetchPaymentMethods = async () => {
    try {
      const res = await axios.get('/settings/payment-methods', getAuthHeaders())
      if (res.data.success) {
        const active = res.data.data.filter((m: any) => m.is_active === 1 || m.is_active === true)
        setPaymentMethods(active)
        if (active.length > 0) {
            setPayForm(prev => ({ ...prev, payment_method: active[0].id }))
        }
      }
    } catch (e) {
       console.error("Failed to load payment settings")
    }
  }

  const fetchPayrolls = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`/payrolls?month=${month}&year=${year}`, getAuthHeaders())
      if (res.data.success) {
        setPayrolls(res.data.data)
      }
    } catch (error) {
      toast.error("Failed to load payroll records")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPayrolls()
    fetchPaymentMethods() //  Load settings when page loads or month/year changes
  }, [month, year])

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSlip) return
    setIsPaying(true)
    try {
      const res = await axios.put(`/payrolls/${selectedSlip.id}/pay`, payForm, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message)
        setIsPayModalOpen(false)
        fetchPayrolls() // Reload table
      }
    } catch (error) {
      toast.error("Failed to mark as paid")
    } finally {
      setIsPaying(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

  // Calculations for PaySlip
  const totalEarnings = Number(selectedSlip?.basic_salary) + Number(selectedSlip?.overtime_pay) + Number(selectedSlip?.bonus)
  const totalDeductions = Number(selectedSlip?.absent_deduction) + Number(selectedSlip?.tax_deduction) + Number(selectedSlip?.advance_deduction) + Number(selectedSlip?.other_deduction)

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/*  Perfect Print Layout for shadcn/Radix UI Dialogs */}
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            
            /* Show only the dialog content */
            [role="dialog"], [role="dialog"] * { visibility: visible; }
            
            /* Reset dialog positioning to fill the A4 page perfectly */
            [role="dialog"] {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
              transform: none !important;
              border: none !important;
              box-shadow: none !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            
            /* Hide modal backgrounds and interactive elements */
            .no-print { display: none !important; }
            [data-state="open"] > div[data-aria-hidden="true"] { display: none !important; }
            
            @page { margin: 15mm; }
          }
        `}
      </style>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
            <FileText size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">Pay Slips</h2>
            <p className="text-sm text-slate-500 font-medium">View, print, and disburse employee salary slips.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 font-bold focus:ring-indigo-500 outline-none">
                {months.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
            </select>
            <Input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="h-11 w-24 rounded-xl bg-slate-50 border-slate-200 font-bold text-center" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
            <Table>
            <TableHeader className="bg-slate-50">
                <TableRow>
                <TableHead className="font-bold text-slate-600 pl-6 w-1/3">EMPLOYEE</TableHead>
                <TableHead className="font-bold text-slate-600">PERIOD</TableHead>
                <TableHead className="font-bold text-slate-600 text-center">STATUS</TableHead>
                <TableHead className="font-bold text-slate-600 text-right">NET SALARY</TableHead>
                <TableHead className="font-bold text-slate-600 text-right pr-6">ACTIONS</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? ( <TableRow><TableCell colSpan={5} className="h-64 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow> ) 
                : payrolls.length === 0 ? ( <TableRow><TableCell colSpan={5} className="h-64 text-center text-slate-500 font-medium">No payroll data found for this month. Run payroll first.</TableCell></TableRow> ) 
                : (
                payrolls.map((p) => (
                    <TableRow key={p.id} className="hover:bg-slate-50 border-b border-slate-100">
                    <TableCell className="pl-6 py-4">
                        <p className="font-bold text-slate-800 text-base">{p.employee?.name}</p>
                        <p className="text-xs font-semibold text-slate-500">{p.employee?.designation?.name || 'N/A'} • ID: {p.employee?.employee_id}</p>
                    </TableCell>
                    
                    <TableCell>
                        <span className="font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg text-sm">
                            {months[p.month - 1]}, {p.year}
                        </span>
                    </TableCell>

                    <TableCell className="text-center">
                        {p.status === 'paid' 
                            ? <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center justify-center w-fit mx-auto gap-1"><CheckCircle2 size={12}/> Paid</span>
                            : <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center justify-center w-fit mx-auto gap-1"><Clock size={12}/> Pending</span>
                        }
                    </TableCell>

                    <TableCell className="text-right font-black text-slate-800 text-lg">
                        ৳ {Number(p.net_salary).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </TableCell>

                    <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-2">
                            {p.status === 'draft' && (
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => { setSelectedSlip(p); setIsPayModalOpen(true); }} 
                                    className="h-9 px-3 text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                                >
                                    <CheckCircle size={16} className="mr-1.5" /> Disburse
                                </Button>
                            )}
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => { setSelectedSlip(p); setIsPrintModalOpen(true); }} 
                                className="h-9 px-3 text-indigo-600 border-indigo-200 hover:bg-indigo-50"
                            >
                                <Printer size={16} className="mr-1.5" /> Slip
                            </Button>
                        </div>
                    </TableCell>
                    </TableRow>
                ))
                )}
            </TableBody>
            </Table>
        </div>
      </div>

      {/* Disburse Salary Modal */}
      <Dialog open={isPayModalOpen} onOpenChange={setIsPayModalOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-2xl bg-white p-0 overflow-hidden border-0 shadow-2xl">
          <DialogHeader className="p-6 bg-slate-50 border-b border-slate-100">
            <DialogTitle className="text-xl font-black text-slate-800">Disburse Salary</DialogTitle>
          </DialogHeader>

          <form onSubmit={handlePaySubmit} className="p-6 space-y-4">
            <div className="bg-indigo-50 p-4 rounded-xl text-center mb-2">
                <p className="text-sm text-indigo-600 font-bold uppercase tracking-wider">Net Amount to Pay</p>
                <p className="text-3xl font-black text-indigo-900 mt-1">৳ {Number(selectedSlip?.net_salary || 0).toLocaleString('en-IN')}</p>
            </div>

            {/*  Dynamic Dropdown Here */}
            <div className="space-y-2">
                <Label className="font-bold text-slate-700">Payment Method *</Label>
                <select 
                    value={payForm.payment_method} 
                    onChange={(e) => setPayForm({...payForm, payment_method: e.target.value})} 
                    required 
                    className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:ring-indigo-500 cursor-pointer"
                >
                    {paymentMethods.length === 0 && <option value="">No Active Methods...</option>}
                    {paymentMethods.map(pm => (
                        <option key={pm.id} value={pm.id}>{pm.name}</option>
                    ))}
                </select>
            </div>

            <div className="space-y-2">
                <Label className="font-bold text-slate-700">Remarks (Optional)</Label>
                <Input 
                    placeholder="Bank reference, cheque no..." 
                    value={payForm.note} 
                    onChange={(e) => setPayForm({...payForm, note: e.target.value})} 
                    className="h-11 bg-slate-50 border-slate-200 rounded-xl" 
                />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsPayModalOpen(false)} className="h-11 w-full rounded-xl font-bold">Cancel</Button>
              <Button type="submit" disabled={isPaying || !payForm.payment_method} className="h-11 w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                {isPaying ? <Loader2 className="animate-spin h-5 w-5" /> : "Confirm Payment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/*  Professional Corporate Payslip Modal */}
      <Dialog open={isPrintModalOpen} onOpenChange={setIsPrintModalOpen}>
        <DialogContent className="sm:max-w-[850px] rounded-none md:rounded-xl bg-white p-0 border-0 shadow-2xl overflow-y-auto max-h-[90vh]">
          
          {/* Printable Area starts here */}
          <div id="printable-payslip" className="bg-white p-10 text-slate-800">
             
             {/* Corporate Header */}
             <div className="flex justify-between items-center border-b-2 border-slate-800 pb-4 mb-6">
                <div className="flex items-center gap-5">
                    <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                    
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Multi-tenant SaaS ERP</h1>
                        <p className="text-sm text-slate-500 mt-1">123 Business Avenue, Chittagong, Bangladesh</p>
                        <p className="text-sm text-slate-500">Email: hr@multitenant-erp.com | Phone: +880 1234 567890</p>
                    </div>
                </div>
                <div className="text-right">
                    <h2 className="text-3xl font-bold text-indigo-700 uppercase tracking-widest">Payslip</h2>
                    <p className="text-sm font-semibold text-slate-600 mt-1">Month of {selectedSlip ? months[selectedSlip.month - 1] : ''} {selectedSlip?.year}</p>
                </div>
             </div>

             {/* Employee & Attendance Grid */}
             <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-200">
                    <table className="w-full text-sm">
                        <tbody>
                            <tr><td className="py-1.5 font-bold text-slate-500 w-32">Employee Name:</td><td className="py-1.5 font-bold text-slate-800 text-base">{selectedSlip?.employee?.name}</td></tr>
                            <tr><td className="py-1.5 font-bold text-slate-500">Employee ID:</td><td className="py-1.5 font-semibold text-slate-800">{selectedSlip?.employee?.employee_id}</td></tr>
                            <tr><td className="py-1.5 font-bold text-slate-500">Designation:</td><td className="py-1.5 font-semibold text-slate-800">{selectedSlip?.employee?.designation?.name || 'N/A'}</td></tr>
                            <tr><td className="py-1.5 font-bold text-slate-500">Department:</td><td className="py-1.5 font-semibold text-slate-800">{selectedSlip?.employee?.department?.name || 'N/A'}</td></tr>
                        </tbody>
                    </table>
                </div>
                <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-200">
                    <table className="w-full text-sm">
                        <tbody>
                            <tr><td className="py-1.5 font-bold text-slate-500 w-32">Payable Days:</td><td className="py-1.5 font-semibold text-slate-800">{selectedSlip?.working_days} Days</td></tr>
                            <tr><td className="py-1.5 font-bold text-slate-500">Present Days:</td><td className="py-1.5 font-bold text-emerald-600">{selectedSlip?.present_days} Days</td></tr>
                            <tr><td className="py-1.5 font-bold text-slate-500">Absent/Unpaid:</td><td className="py-1.5 font-bold text-rose-600">{selectedSlip?.absent_days} Days</td></tr>
                            <tr><td className="py-1.5 font-bold text-slate-500">Date of Payment:</td><td className="py-1.5 font-semibold text-slate-800">{selectedSlip?.paid_at ? new Date(selectedSlip.paid_at).toLocaleDateString('en-GB') : 'Pending'}</td></tr>
                        </tbody>
                    </table>
                </div>
             </div>

             {/* Standard Earnings & Deductions Table */}
             <div className="border border-slate-200 rounded-lg overflow-hidden mb-8">
                <div className="grid grid-cols-2 bg-slate-800 text-white font-bold text-sm uppercase tracking-widest">
                    <div className="p-3 pl-5 border-r border-slate-600">Earnings</div>
                    <div className="p-3 pl-5">Deductions</div>
                </div>
                <div className="grid grid-cols-2 text-sm bg-white">
                    
                    {/* Earnings Column */}
                    <div className="border-r border-slate-200 p-5 space-y-4">
                        <div className="flex justify-between items-center"><span className="text-slate-600 font-medium">Basic Salary</span><span className="font-bold text-slate-800">৳ {Number(selectedSlip?.basic_salary).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span></div>
                        <div className="flex justify-between items-center"><span className="text-slate-600 font-medium">Overtime Pay</span><span className="font-bold text-slate-800">৳ {Number(selectedSlip?.overtime_pay).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span></div>
                        <div className="flex justify-between items-center"><span className="text-slate-600 font-medium">Bonus / Allowances</span><span className="font-bold text-slate-800">৳ {Number(selectedSlip?.bonus).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span></div>
                    </div>
                    
                    {/* Deductions Column */}
                    <div className="p-5 space-y-4">
                        <div className="flex justify-between items-center"><span className="text-slate-600 font-medium">Absent Deduction</span><span className="font-bold text-rose-600">৳ {Number(selectedSlip?.absent_deduction).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span></div>
                        <div className="flex justify-between items-center"><span className="text-slate-600 font-medium">Tax / TDS</span><span className="font-bold text-rose-600">৳ {Number(selectedSlip?.tax_deduction).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span></div>
                        <div className="flex justify-between items-center"><span className="text-slate-600 font-medium">Salary Advance</span><span className="font-bold text-rose-600">৳ {Number(selectedSlip?.advance_deduction).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span></div>
                        <div className="flex justify-between items-center"><span className="text-slate-600 font-medium">Other Deductions</span><span className="font-bold text-rose-600">৳ {Number(selectedSlip?.other_deduction).toLocaleString('en-IN', {minimumFractionDigits: 2})}</span></div>
                    </div>
                </div>
                
                {/* Subtotals */}
                <div className="grid grid-cols-2 bg-slate-50 border-t border-slate-200 font-bold text-sm">
                    <div className="p-4 pl-5 flex justify-between items-center border-r border-slate-200">
                        <span className="uppercase text-slate-500">Gross Earnings</span>
                        <span className="text-emerald-700 text-base">৳ {totalEarnings.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                    </div>
                    <div className="p-4 pl-5 flex justify-between items-center">
                        <span className="uppercase text-slate-500">Total Deductions</span>
                        <span className="text-rose-700 text-base">৳ {totalDeductions.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                    </div>
                </div>
             </div>

             {/* Net Pay Banner */}
             <div className="flex justify-between items-center bg-indigo-50 border border-indigo-100 p-6 rounded-lg mb-12 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600"></div>
                <div>
                    <p className="text-sm font-bold text-indigo-800 uppercase tracking-widest">Net Payable Salary</p>
                    <p className="text-xs text-indigo-500/80 font-medium mt-1">Amount transferred to employee</p>
                </div>
                <div className="text-4xl font-black text-indigo-700">
                    ৳ {Number(selectedSlip?.net_salary).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                </div>
             </div>

             {/* Signatures & Stamps */}
             <div className="flex justify-between items-end px-8 mt-16 relative">
                <div className="text-center">
                    <div className="w-48 border-t border-slate-800 mb-2"></div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Employer Signature</p>
                </div>
                
                {/* PAID Watermark */}
                {selectedSlip?.status === 'paid' && (
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-15deg] opacity-40 pointer-events-none select-none">
                        <div className="border-8 border-emerald-500 text-emerald-500 font-black text-5xl px-8 py-3 rounded-xl uppercase tracking-widest inline-block">
                            PAID
                        </div>
                    </div>
                )}

                <div className="text-center">
                    <div className="w-48 border-t border-slate-800 mb-2"></div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Employee Signature</p>
                </div>
             </div>

             {/* Footer Note */}
             <div className="mt-16 text-center text-[10px] text-slate-400 border-t border-slate-200 pt-4 font-medium uppercase tracking-widest">
                This is a computer-generated document. No signature is required for digital verification.
             </div>
          </div>
          {/* Printable Area ends here */}

          <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50/80 no-print rounded-b-xl">
            <Button variant="outline" onClick={() => setIsPrintModalOpen(false)} className="h-11 px-6 rounded-xl font-bold bg-white shadow-sm border-slate-200">Cancel</Button>
            <Button onClick={handlePrint} className="h-11 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
                <Printer className="mr-2 h-5 w-5" /> Print Document
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}