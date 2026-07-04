import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, Calculator, Save, FileSpreadsheet, AlertCircle, PlusCircle, Edit, Trash2 } from "lucide-react"

export default function PayrollRun() {
  const [payrolls, setPayrolls] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isGenerated, setIsGenerated] = useState(false)

  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [workingDays, setWorkingDays] = useState(30)

  //     Adjustment States
  const [isAdjModalOpen, setIsAdjModalOpen] = useState(false)
  const [adjustments, setAdjustments] = useState<any[]>([])
  const [adjForm, setAdjForm] = useState({ employee_id: "", type: "bonus", amount: "", date: new Date().toISOString().split('T')[0], reason: "" })
  const [editingAdjId, setEditingAdjId] = useState<number | null>(null) // Edit State

  useEffect(() => {
    const daysInSelectedMonth = new Date(year, month, 0).getDate()
    setWorkingDays(daysInSelectedMonth)
    setIsGenerated(false)
  }, [month, year])

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  useEffect(() => {
      axios.get(`/employees?all=true`, getAuthHeaders()).then(res => setEmployees(res.data.data || []))
      fetchAdjustments()
  }, [])

  const fetchAdjustments = async () => {
      try {
          const res = await axios.get(`/payrolls/adjustments`, getAuthHeaders())
          setAdjustments(res.data.data || [])
      } catch (error) {}
  }

  //     Save (Create or Update) Record
  const handleSaveAdjustment = async (e: React.FormEvent) => {
      e.preventDefault()
      try {
          let res;
          if (editingAdjId) {
              res = await axios.put(`/payrolls/adjustments/${editingAdjId}`, adjForm, getAuthHeaders())
          } else {
              res = await axios.post(`/payrolls/adjustments`, adjForm, getAuthHeaders())
          }

          if (res?.data.success) {
              toast.success(res.data.message)
              fetchAdjustments()
              cancelEdit() // Reset form
              setIsGenerated(false) 
          }
      } catch (error) { toast.error("Failed to save record") }
  }

  //     Delete Record
  const handleDeleteAdjustment = async (id: number) => {
      if (!window.confirm("Are you sure you want to delete this record?")) return;
      try {
          const res = await axios.delete(`/payrolls/adjustments/${id}`, getAuthHeaders());
          if (res.data.success) {
              toast.success(res.data.message);
              fetchAdjustments();
              setIsGenerated(false);
          }
      } catch (error) { toast.error("Failed to delete record"); }
  }

  //     Edit Click Handler
  const handleEditClick = (adj: any) => {
      setAdjForm({
          employee_id: adj.employee_id,
          type: adj.type,
          amount: adj.amount,
          date: adj.date,
          reason: adj.reason
      });
      setEditingAdjId(adj.id);
  }

  //     Cancel Edit
  const cancelEdit = () => {
      setAdjForm({ employee_id: "", type: "bonus", amount: "", date: new Date().toISOString().split('T')[0], reason: "" });
      setEditingAdjId(null);
  }

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`/payrolls/generate?month=${month}&year=${year}&working_days=${workingDays}`, getAuthHeaders())
      if (res.data.success) {
        setPayrolls(res.data.data)
        setIsGenerated(true)
        toast.success("Payroll calculations generated!")
      }
    } catch (error) { toast.error("Failed to generate payroll") } 
    finally { setLoading(false) }
  }

  const handleValueChange = (index: number, field: string, value: string) => {
    const newPayrolls = [...payrolls]
    newPayrolls[index][field] = Number(value)

    const p = newPayrolls[index]
    const additions = Number(p.overtime_pay) + Number(p.bonus)
    const deductions = Number(p.absent_deduction) + Number(p.advance_deduction) + Number(p.tax_deduction) + Number(p.other_deduction)
    p.net_salary = Number(p.basic_salary) + additions - deductions

    setPayrolls(newPayrolls)
  }

  const handleSaveBulk = async () => {
    if (payrolls.length === 0) return toast.error("No payroll data to save.")
    setIsSaving(true)
    try {
      const res = await axios.post(`/payrolls/bulk`, { month, year, payrolls }, getAuthHeaders())
      if (res.data.success) toast.success(res.data.message)
    } catch (error: any) { toast.error("Failed to save payrolls") } 
    finally { setIsSaving(false) }
  }

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  const noSpinnerCss = `.no-spinner::-webkit-outer-spin-button, .no-spinner::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; } .no-spinner { -moz-appearance: textfield; }`

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <style>{noSpinnerCss}</style>

      {/* Controller Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row justify-between gap-6">
            <div className="flex items-center gap-3">
                <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600"><Calculator size={24} /></div>
                <div>
                    <h2 className="text-2xl font-black text-slate-800">Process Payroll</h2>
                    <p className="text-sm text-slate-500 font-medium">Generate and calculate monthly staff salaries.</p>
                </div>
            </div>

            <div className="flex flex-wrap items-end gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <Button onClick={() => setIsAdjModalOpen(true)} variant="outline" className="h-11 px-5 rounded-xl font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50 shadow-sm mr-4">
                    <PlusCircle className="mr-2 h-4 w-4" /> Bonus & Deductions
                </Button>

                <div>
                    <Label className="text-xs font-bold text-slate-500 uppercase">Month</Label>
                    <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="h-11 w-32 px-3 mt-1 rounded-xl bg-white border border-slate-200 font-bold focus:ring-indigo-500 outline-none block cursor-pointer">
                        {months.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
                    </select>
                </div>
                <div>
                    <Label className="text-xs font-bold text-slate-500 uppercase">Year</Label>
                    <Input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="h-11 w-24 mt-1 rounded-xl bg-white border-slate-200 font-bold text-center" />
                </div>
                <div>
                    <Label className="text-xs font-bold text-slate-500 uppercase">Payable Days</Label>
                    <Input type="number" value={workingDays} onChange={(e) => setWorkingDays(Number(e.target.value))} className="h-11 w-24 mt-1 rounded-xl bg-slate-200 border-transparent font-bold text-center text-slate-700 focus-visible:ring-0" />
                </div>
                <Button onClick={handleGenerate} disabled={loading} className="h-11 px-6 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold ml-2">
                    {loading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <FileSpreadsheet className="h-5 w-5 mr-2" />} Generate
                </Button>
            </div>
        </div>
      </div>

      {!isGenerated && !loading && (
        <div className="h-64 flex flex-col items-center justify-center text-slate-400 bg-white rounded-2xl border border-slate-200 border-dashed">
            <Calculator size={48} className="opacity-20 mb-4" />
            <p className="font-bold text-lg text-slate-500">Ready to Process</p>
            <p className="text-sm">Select month and year, then click "Generate". Recorded bonuses/deductions will be auto-applied.</p>
        </div>
      )}

      {/* Payroll Table */}
      {isGenerated && (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-amber-50 border-b border-amber-200 p-3 flex items-center gap-2 text-amber-700 text-sm font-bold">
            <AlertCircle size={18} />
            Auto-calculated bonuses and deductions have been applied. You can still manually override them if needed.
        </div>

        <div className="overflow-x-auto min-h-[400px]">
            <Table className="min-w-[1200px]">
            <TableHeader className="bg-slate-800">
                <TableRow className="hover:bg-slate-800">
                <TableHead className="font-bold text-white py-3 pl-6 w-56">EMPLOYEE INFO</TableHead>
                <TableHead className="font-bold text-white text-right w-24">BASIC</TableHead>
                <TableHead className="font-bold text-white text-center w-20">ABSENT</TableHead>
                <TableHead className="font-bold text-rose-300 text-right w-24">- ABS. DED</TableHead>
                <TableHead className="font-bold text-emerald-300 text-right w-24">+ OT PAY</TableHead>
                <TableHead className="font-bold text-emerald-300 text-right w-28">+ BONUS</TableHead>
                <TableHead className="font-bold text-rose-300 text-right w-28">- OTH. DED</TableHead>
                <TableHead className="font-bold text-white text-right pr-6 w-32">NET SALARY</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {payrolls.map((p, idx) => (
                    <TableRow key={p.employee_id} className="hover:bg-slate-50 border-b border-slate-100">
                    <TableCell className="pl-6 py-4">
                        <p className="font-bold text-slate-800 text-sm whitespace-nowrap">{p.name}</p>
                        <p className="text-xs font-semibold text-slate-500">{p.designation}</p>
                    </TableCell>
                    <TableCell className="text-right font-black text-slate-600 text-sm">{Number(p.basic_salary).toLocaleString('en-IN')}</TableCell>
                    <TableCell className="text-center font-bold text-sm"><span className={p.absent_days > 0 ? "text-rose-600" : "text-emerald-600"}>{p.absent_days}d</span></TableCell>
                    <TableCell className="text-right font-bold text-rose-600 text-sm bg-rose-50/30">{p.absent_deduction}</TableCell>
                    <TableCell className="text-right font-bold text-emerald-600 text-sm bg-emerald-50/30">{p.overtime_pay}</TableCell>
                    
                    <TableCell className="text-right bg-emerald-50/10 p-2 relative">
                        {p.bonus > 0 && <span className="absolute top-1 left-2 text-[8px] font-black text-emerald-500 uppercase">Auto</span>}
                        <Input type="number" min="0" step="0.01" value={p.bonus} onChange={(e) => handleValueChange(idx, 'bonus', e.target.value)} className="h-9 w-full bg-white border-emerald-200 text-right font-bold text-emerald-700 focus-visible:ring-emerald-500 no-spinner" />
                    </TableCell>

                    <TableCell className="text-right bg-rose-50/10 p-2 relative">
                        {p.other_deduction > 0 && <span className="absolute top-1 left-2 text-[8px] font-black text-rose-500 uppercase">Auto</span>}
                        <Input type="number" min="0" step="0.01" value={p.other_deduction} onChange={(e) => handleValueChange(idx, 'other_deduction', e.target.value)} className="h-9 w-full bg-white border-rose-200 text-right font-bold text-rose-700 focus-visible:ring-rose-500 no-spinner" />
                    </TableCell>

                    <TableCell className="text-right pr-6 bg-slate-50">
                        <span className="font-black text-lg text-indigo-700">৳ {Number(p.net_salary).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </TableCell>
                    </TableRow>
                ))}
            </TableBody>
            </Table>
        </div>
        
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
            <Button onClick={handleSaveBulk} disabled={isSaving || payrolls.length === 0} className="h-12 px-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow-xl text-lg">
                {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Payrolls
            </Button>
        </div>
      </div>
      )}

      {/* ADJUSTMENT RECORD MODAL */}
      <Dialog open={isAdjModalOpen} onOpenChange={setIsAdjModalOpen}>
        <DialogContent className="sm:max-w-[850px] rounded-2xl bg-white p-0 overflow-hidden border-0 shadow-2xl flex flex-col max-h-[90vh]">
          <DialogHeader className="p-5 bg-slate-800 border-b border-slate-700">
            <DialogTitle className="text-xl font-black text-white">Record Bonus & Deductions</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col flex-1 overflow-hidden p-6 gap-6">
              
              {/* Top Section: Form */}
              <form onSubmit={handleSaveAdjustment} className={`p-5 rounded-xl border shrink-0 transition-colors ${editingAdjId ? 'bg-amber-50/50 border-amber-200 shadow-md' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex justify-between items-center mb-3">
                      <h3 className={`font-bold uppercase tracking-wider text-xs ${editingAdjId ? 'text-amber-700' : 'text-slate-500'}`}>
                          {editingAdjId ? "Edit Existing Record" : "Add New Record"}
                      </h3>
                      {editingAdjId && (
                          <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-[10px] font-black">EDITING MODE</span>
                      )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      
                      <div className="space-y-1.5 md:col-span-2">
                          <Label className="text-xs font-bold text-slate-500 uppercase">Employee *</Label>
                          <select required value={adjForm.employee_id} onChange={e => setAdjForm({...adjForm, employee_id: e.target.value})} className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg text-sm font-bold outline-none focus:border-indigo-500">
                              <option value="">Select Employee...</option>
                              {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employee_id})</option>)}
                          </select>
                      </div>

                      <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-slate-500 uppercase">Type *</Label>
                          <select value={adjForm.type} onChange={e => setAdjForm({...adjForm, type: e.target.value})} className={`w-full h-10 px-3 border rounded-lg text-sm font-bold outline-none ${adjForm.type === 'bonus' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
                              <option value="bonus">Bonus (+)</option>
                              <option value="deduction">Deduction (-)</option>
                          </select>
                      </div>

                      <div className="space-y-1.5">
                          <Label className="text-xs font-bold text-slate-500 uppercase">Amount (৳) *</Label>
                          <Input required type="number" min="1" value={adjForm.amount} onChange={e => setAdjForm({...adjForm, amount: e.target.value})} className="h-10 bg-white border-slate-200 font-bold" />
                      </div>

                      <div className="space-y-1.5 md:col-span-1">
                          <Label className="text-xs font-bold text-slate-500 uppercase">Applicable Date *</Label>
                          <Input required type="date" value={adjForm.date} onChange={e => setAdjForm({...adjForm, date: e.target.value})} className="h-10 bg-white border-slate-200 text-sm font-bold text-slate-600" />
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                          <Label className="text-xs font-bold text-slate-500 uppercase">Reason / Description *</Label>
                          <Input required placeholder="e.g. Performance Bonus, Late Penalty..." value={adjForm.reason} onChange={e => setAdjForm({...adjForm, reason: e.target.value})} className="h-10 bg-white border-slate-200 text-sm" />
                      </div>
                      
                      <div className="flex items-end gap-2">
                          {editingAdjId && (
                              <Button type="button" onClick={cancelEdit} variant="outline" className="w-1/3 h-10 font-bold border-slate-300 text-slate-600">Cancel</Button>
                          )}
                          <Button type="submit" className={`${editingAdjId ? 'w-2/3 bg-amber-600 hover:bg-amber-700' : 'w-full bg-indigo-600 hover:bg-indigo-700'} h-10 text-white font-bold shadow-md`}>
                              {editingAdjId ? "Update Record" : "Save Record"}
                          </Button>
                      </div>
                  </div>
              </form>

              {/* Bottom Section: Table with Sticky Header */}
              <div className="flex-1 border border-slate-200 rounded-xl overflow-hidden flex flex-col min-h-[250px]">
                  <div className="bg-slate-100 p-3 border-b border-slate-200 flex justify-between items-center">
                      <h3 className="font-black text-slate-700 text-sm uppercase tracking-wider">Adjustment History</h3>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto custom-scrollbar">
                      <Table>
                          <TableHeader className="sticky top-0 bg-white z-10 shadow-sm">
                              <TableRow className="hover:bg-transparent">
                                  <TableHead className="font-bold text-slate-500 text-xs w-28 pl-4">DATE</TableHead>
                                  <TableHead className="font-bold text-slate-500 text-xs">EMPLOYEE</TableHead>
                                  <TableHead className="font-bold text-slate-500 text-xs">REASON</TableHead>
                                  <TableHead className="font-bold text-slate-500 text-xs text-center w-24">TYPE</TableHead>
                                  <TableHead className="font-bold text-slate-500 text-xs text-right w-28">AMOUNT</TableHead>
                                  {/*     NEW ACTION COLUMN HEADER */}
                                  <TableHead className="font-bold text-slate-500 text-xs text-right pr-4 w-24">ACTIONS</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {adjustments.length === 0 ? (
                                  <TableRow>
                                      <TableCell colSpan={6} className="text-center py-10 text-slate-400 font-medium">No adjustment records found.</TableCell>
                                  </TableRow>
                              ) : (
                                  adjustments.map(adj => (
                                      <TableRow key={adj.id} className={`hover:bg-slate-50 border-b border-slate-100 ${editingAdjId === adj.id ? 'bg-amber-50/30' : ''}`}>
                                          <TableCell className="text-xs font-semibold text-slate-500 pl-4 whitespace-nowrap">
                                              {new Date(adj.date).toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'})}
                                          </TableCell>
                                          <TableCell className="font-bold text-slate-800 text-sm">
                                              {adj.employee?.name}
                                          </TableCell>
                                          <TableCell className="text-xs text-slate-600 italic">
                                              {adj.reason}
                                          </TableCell>
                                          <TableCell className="text-center">
                                              <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${adj.type === 'bonus' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                  {adj.type}
                                              </span>
                                          </TableCell>
                                          <TableCell className={`text-right font-black text-sm whitespace-nowrap ${adj.type === 'bonus' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                              {adj.type === 'bonus' ? '+' : '-'} ৳{Number(adj.amount).toLocaleString('en-IN')}
                                          </TableCell>

                                          {/* NEW ACTION BUTTONS (Edit & Delete) */}
                                          <TableCell className="text-right pr-4">
                                              <div className="flex justify-end gap-1.5">
                                                  <Button type="button" variant="outline" size="icon" onClick={() => handleEditClick(adj)} className="h-7 w-7 text-indigo-600 border-indigo-200 hover:bg-indigo-50" title="Edit Record">
                                                      <Edit size={14} />
                                                  </Button>
                                                  <Button type="button" variant="outline" size="icon" onClick={() => handleDeleteAdjustment(adj.id)} className="h-7 w-7 text-rose-600 border-rose-200 hover:bg-rose-50" title="Delete Record">
                                                      <Trash2 size={14} />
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
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}