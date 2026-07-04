import { useState, useEffect, useMemo } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Loader2, CalendarRange, Plus, CheckCircle2, XCircle, Trash2, Clock, CalendarDays, ChevronLeft, ChevronRight, FileText, Printer, User, Filter } from "lucide-react"

import myLogo from '@/assets/logo_(2).png';

export default function LeaveManagement() {
  const [leaves, setLeaves] = useState<any[]>([])
  const [employees, setEmployees] = useState<any[]>([])
  const [leaveTypes, setLeaveTypes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Pagination & Filters
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [statusFilter, setStatusFilter] = useState("all")

  // Apply Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({ employee_id: "", leave_type_id: "", from_date: "", to_date: "", reason: "" })
  const [applyBalances, setApplyBalances] = useState<any[]>([])

  //   Ledger Modal States
  const [isLedgerOpen, setIsLedgerOpen] = useState(false)
  const [ledgerEmployeeId, setLedgerEmployeeId] = useState("")
  const [ledgerYear, setLedgerYear] = useState(new Date().getFullYear())
  const [ledgerStatusFilter, setLedgerStatusFilter] = useState("all")
  const [ledgerData, setLedgerData] = useState<any>(null)
  const [isLedgerLoading, setIsLedgerLoading] = useState(false)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchLeaves = async (page = 1, status = statusFilter) => {
    setLoading(true)
    try {
      const res = await axios.get(`/leaves?page=${page}&status=${status}`, getAuthHeaders())
      setLeaves(res.data.leaves?.data || [])
      setCurrentPage(res.data.leaves?.current_page || 1)
      setLastPage(res.data.leaves?.last_page || 1)
      setTotalCount(res.data.leaves?.total || 0)
    } catch (error) { toast.error("Failed to load leaves") } 
    finally { setLoading(false) }
  }

  const fetchDependencies = async () => {
    try {
      const [empRes, typeRes] = await Promise.all([
        axios.get(`/employees?all=true`, getAuthHeaders()),
        axios.get(`/leave-types`, getAuthHeaders())
      ])
      setEmployees(empRes.data.data || [])
      setLeaveTypes(typeRes.data.data || [])
    } catch (error) { console.error(error) }
  }

  useEffect(() => { fetchDependencies() }, [])
  useEffect(() => { fetchLeaves(1, statusFilter) }, [statusFilter])

  // Fetch Balances when Employee is selected in Apply Modal
  useEffect(() => {
      if (formData.employee_id) {
          axios.get(`/leaves/ledger/${formData.employee_id}?year=${new Date().getFullYear()}`, getAuthHeaders())
               .then(res => setApplyBalances(res.data.balances))
               .catch(() => setApplyBalances([]))
      } else {
          setApplyBalances([])
      }
  }, [formData.employee_id])

  //   Fetch Ledger Data
  useEffect(() => {
      if (ledgerEmployeeId) {
          setIsLedgerLoading(true)
          axios.get(`/leaves/ledger/${ledgerEmployeeId}?year=${ledgerYear}`, getAuthHeaders())
               .then(res => setLedgerData(res.data))
               .catch(() => toast.error("Failed to load ledger"))
               .finally(() => setIsLedgerLoading(false))
      } else {
          setLedgerData(null)
      }
  }, [ledgerEmployeeId, ledgerYear])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAddLeaveType = async () => {
      const typeName = window.prompt("Enter Leave Type Name (e.g. Sick Leave, Annual Leave):");
      if (!typeName || typeName.trim() === "") return;
      const days = window.prompt("How many days allowed per year?");
      if (!days || isNaN(Number(days))) return;

      try {
          const res = await axios.post(`/leave-types`, { name: typeName, days_allowed: Number(days), is_paid: 1 }, getAuthHeaders());
          if (res.data.success) {
              setLeaveTypes([...leaveTypes, res.data.data]);
              setFormData(prev => ({ ...prev, leave_type_id: res.data.data.id }));
              toast.success("Leave type added successfully!");
          }
      } catch (error) { toast.error("Failed to add leave type"); }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await axios.post(`/leaves`, formData, getAuthHeaders())
      toast.success("Leave record added!")
      setIsModalOpen(false)
      fetchLeaves(currentPage, statusFilter)
      setFormData({ employee_id: "", leave_type_id: "", from_date: "", to_date: "", reason: "" })
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add leave record")
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateStatus = async (id: number, status: 'approved' | 'rejected') => {
    if (!window.confirm(`Are you sure you want to mark this leave as ${status.toUpperCase()}?`)) return
    try {
      await axios.put(`/leaves/${id}/status`, { status }, getAuthHeaders())
      toast.success(`Leave ${status} successfully!`)
      fetchLeaves(currentPage, statusFilter)
      if (ledgerEmployeeId) {
          // Soft reload ledger to update remaining balance
          axios.get(`/leaves/ledger/${ledgerEmployeeId}?year=${ledgerYear}`, getAuthHeaders())
               .then(res => setLedgerData(res.data));
      }
    } catch (error) { toast.error("Failed to update status") }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this leave record?")) return
    try {
      await axios.delete(`/leaves/${id}`, getAuthHeaders())
      toast.success("Record deleted!")
      fetchLeaves(currentPage, statusFilter)
    } catch (error) { toast.error("Failed to delete") }
  }

  const getStatusBadge = (leave: any) => {
    switch(leave.status) {
      case 'approved': return (<div className="flex flex-col items-center"><span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center w-fit gap-1"><CheckCircle2 size={12}/> Approved</span>{leave.approver && <span className="text-[9px] text-slate-400 mt-1 font-medium">by {leave.approver.name}</span>}</div>)
      case 'rejected': return (<div className="flex flex-col items-center"><span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center w-fit gap-1"><XCircle size={12}/> Rejected</span>{leave.approver && <span className="text-[9px] text-slate-400 mt-1 font-medium">by {leave.approver.name}</span>}</div>)
      default: return <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center justify-center w-fit mx-auto gap-1"><Clock size={12}/> Pending</span>
    }
  }

  const selectedBalance = applyBalances.find(b => b.leave_type_id === Number(formData.leave_type_id));

  //  Filter History Data
  const filteredLedgerHistory = useMemo(() => {
      if (!ledgerData || !ledgerData.history) return [];
      if (ledgerStatusFilter === 'all') return ledgerData.history;
      return ledgerData.history.filter((h: any) => h.status === ledgerStatusFilter);
  }, [ledgerData, ledgerStatusFilter]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 print:m-0 print:p-0">
      
      <style>
        {`
          @media print {
            .print-hidden { display: none !important; }
            body, html, #root, main, div[class*="ml-"] { height: auto !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; background: white !important; }
            [role="dialog"] { position: absolute !important; left: 0 !important; top: 0 !important; transform: none !important; width: 100vw !important; max-width: 100vw !important; border: none !important; box-shadow: none !important; }
            #ledger-print-area { display: block !important; width: 100% !important; padding: 15mm !important; color: black !important; }
            table { border-collapse: collapse !important; width: 100% !important; margin-bottom: 20px; }
            th, td { border: 1px solid #cbd5e1 !important; padding: 8px !important; font-size: 11px !important; color: black !important; }
            th { background-color: #f1f5f9 !important; font-weight: bold !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            @page { size: A4 portrait; margin: 0; }
          }
        `}
      </style>

      {/* SCREEN UI */}
      <div className="print-hidden space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
                <CalendarRange size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-800">Leave Management</h2>
                <p className="text-sm text-slate-500 font-medium">Track and approve employee leave applications.</p>
              </div>
            </div>

            <div className="flex w-full md:w-auto items-center gap-3">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-11 px-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-600 focus:ring-indigo-500">
                <option value="all">All Leaves</option>
                <option value="pending">Pending Only</option>
                <option value="approved">Approved Only</option>
                <option value="rejected">Rejected Only</option>
              </select>
              
              <Button onClick={() => setIsLedgerOpen(true)} variant="outline" className="h-11 px-5 rounded-xl font-bold border-indigo-200 text-indigo-700 hover:bg-indigo-50 shadow-sm shrink-0">
                <FileText className="mr-2 h-4 w-4" /> Leave Ledgers
              </Button>

              <Button onClick={() => setIsModalOpen(true)} className="h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md shrink-0">
                <Plus className="mr-2 h-4 w-4" /> Add Leave Record
              </Button>
            </div>
          </div>

          {/* MAIN LEAVE TABLE */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto min-h-[400px]">
                <Table>
                <TableHeader className="bg-slate-50">
                    <TableRow>
                    <TableHead className="font-bold text-slate-600 pl-6 w-64">EMPLOYEE INFO</TableHead>
                    <TableHead className="font-bold text-slate-600">LEAVE TYPE</TableHead>
                    <TableHead className="font-bold text-slate-600">DURATION</TableHead>
                    <TableHead className="font-bold text-slate-600">REASON</TableHead>
                    <TableHead className="font-bold text-slate-600 text-center">STATUS</TableHead>
                    <TableHead className="font-bold text-slate-600 text-right pr-6">ACTIONS</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? ( <TableRow><TableCell colSpan={6} className="h-48 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow> ) 
                    : leaves.length === 0 ? ( <TableRow><TableCell colSpan={6} className="h-48 text-center text-slate-500 font-medium">No leave records found.</TableCell></TableRow> ) 
                    : (
                    leaves.map((leave) => (
                        <TableRow key={leave.id} className="hover:bg-slate-50 border-b border-slate-100">
                        <TableCell className="pl-6 py-4">
                            <p className="font-bold text-slate-800 text-base">{leave.employee?.name}</p>
                            <p className="text-xs font-semibold text-slate-500">{leave.employee?.designation?.name || 'N/A'}</p>
                        </TableCell>
                        <TableCell>
                            <span className="font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg text-xs">{leave.leave_type?.name}</span>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col gap-1">
                                <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"><CalendarDays size={14} className="text-indigo-500"/> {new Date(leave.from_date).toLocaleDateString('en-GB')} to {new Date(leave.to_date).toLocaleDateString('en-GB')}</span>
                                <span className="text-xs font-black text-indigo-600">{leave.days} Days Total</span>
                            </div>
                        </TableCell>
                        <TableCell>
                            <p className="text-sm text-slate-600 line-clamp-2 max-w-[200px]">{leave.reason}</p>
                        </TableCell>
                        <TableCell className="text-center">
                            <div className="flex justify-center">{getStatusBadge(leave)}</div>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                            <div className="flex justify-end gap-2">
                            {leave.status === 'pending' && (
                                <>
                                <Button variant="outline" size="icon" title="Approve" onClick={() => updateStatus(leave.id, 'approved')} className="h-8 w-8 text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300"><CheckCircle2 size={16} /></Button>
                                <Button variant="outline" size="icon" title="Reject" onClick={() => updateStatus(leave.id, 'rejected')} className="h-8 w-8 text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300"><XCircle size={16} /></Button>
                                </>
                            )}
                            <Button variant="outline" size="icon" onClick={() => handleDelete(leave.id)} className="h-8 w-8 text-slate-400 border-slate-200 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14} /></Button>
                            </div>
                        </TableCell>
                        </TableRow>
                    ))
                    )}
                </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            {!loading && totalCount > 0 && (
              <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-t border-slate-200 rounded-b-2xl">
                <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> records</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchLeaves(currentPage - 1, statusFilter)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
                  <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchLeaves(currentPage + 1, statusFilter)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
                </div>
              </div>
            )}
          </div>
      </div>

      {/* LEAVE APPLICATION MODAL */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-2xl bg-white p-0 overflow-hidden border-0 shadow-2xl">
          <DialogHeader className="p-6 bg-slate-50 border-b border-slate-100">
            <DialogTitle className="text-xl font-black text-slate-800">Add Leave Record</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-5">
                <div className="space-y-2 col-span-2">
                    <Label className="font-bold text-slate-700">Select Employee *</Label>
                    <select name="employee_id" value={formData.employee_id} onChange={handleInputChange} required className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:border-indigo-500">
                        <option value="">Choose...</option>
                        {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employee_id})</option>)}
                    </select>
                </div>

                <div className="space-y-2 col-span-2">
                    <div className="flex justify-between items-center">
                        <Label className="font-bold text-slate-700">Leave Type *</Label>
                        <button type="button" onClick={handleAddLeaveType} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center"><Plus size={12}/> Quick Add</button>
                    </div>
                    <select name="leave_type_id" value={formData.leave_type_id} onChange={handleInputChange} disabled={!formData.employee_id} required className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:border-indigo-500 disabled:opacity-50">
                        <option value="">Choose type...</option>
                        {leaveTypes.map(t => <option key={t.id} value={t.id}>{t.name} (Max: {t.days_allowed} days)</option>)}
                    </select>
                    
                    {selectedBalance && (
                        <div className={`mt-1.5 p-2 rounded-lg border text-xs font-bold flex items-center justify-between ${selectedBalance.remaining > 0 ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-rose-50 border-rose-100 text-rose-700'}`}>
                            <span>Annual Quota: {selectedBalance.allowed}</span>
                            <span>Used: {selectedBalance.used}</span>
                            <span className="text-sm uppercase tracking-wider">Remaining: {selectedBalance.remaining}</span>
                        </div>
                    )}
                </div>

                <div className="space-y-2">
                    <Label className="font-bold text-slate-700">From Date *</Label>
                    <Input type="date" name="from_date" value={formData.from_date} onChange={handleInputChange} required className="h-11 bg-slate-50 border-slate-200 rounded-xl font-bold text-slate-600" />
                </div>
                <div className="space-y-2">
                    <Label className="font-bold text-slate-700">To Date *</Label>
                    <Input type="date" name="to_date" value={formData.to_date} onChange={handleInputChange} required className="h-11 bg-slate-50 border-slate-200 rounded-xl font-bold text-slate-600" />
                </div>
            </div>

            <div className="space-y-2">
                <Label className="font-bold text-slate-700">Reason for Leave *</Label>
                <textarea name="reason" value={formData.reason} onChange={handleInputChange} required rows={3} placeholder="Briefly explain the reason..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 font-medium"></textarea>
            </div>

            <DialogFooter className="border-t border-slate-100 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="h-11 px-6 rounded-xl font-bold">Cancel</Button>
              <Button type="submit" disabled={isSubmitting} className="h-11 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
                {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : "Save Record"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>


      {/* ========================================== */}
      {/* 2. LEAVE LEDGER MODAL (TABLE VIEW & FILTERS)*/}
      {/* ========================================== */}
      <Dialog open={isLedgerOpen} onOpenChange={setIsLedgerOpen}>
        <DialogContent className="sm:max-w-[850px] bg-slate-50 p-0 overflow-hidden border-0 shadow-2xl rounded-2xl max-h-[90vh] flex flex-col">
            
            {/* UI Toolbar (Hidden on print) */}
            <div className="bg-slate-900 p-5 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0 print-hidden">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-300"><User size={20} /></div>
                    <select value={ledgerEmployeeId} onChange={(e) => setLedgerEmployeeId(e.target.value)} className="h-11 w-64 px-3 bg-slate-800 border border-slate-700 text-white rounded-xl font-bold outline-none focus:border-indigo-500">
                        <option value="">Select Employee to View Ledger...</option>
                        {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.employee_id})</option>)}
                    </select>
                </div>

                <div className="flex flex-wrap gap-2 w-full sm:w-auto items-center">
                    {/*  Year Filter */}
                    <select value={ledgerYear} onChange={(e) => setLedgerYear(Number(e.target.value))} className="h-11 px-3 bg-slate-800 border border-slate-700 text-white rounded-xl text-sm font-bold outline-none focus:border-indigo-500">
                        {[new Date().getFullYear(), new Date().getFullYear()-1, new Date().getFullYear()-2].map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>

                    <Button variant="outline" onClick={() => setIsLedgerOpen(false)} className="h-11 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl font-bold flex-1 sm:flex-none">Close</Button>
                    <Button onClick={() => window.print()} disabled={!ledgerData || isLedgerLoading} className="h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-bold border-0 rounded-xl shadow-lg flex-1 sm:flex-none">
                        <Printer className="h-4 w-4 mr-2" /> Print
                    </Button>
                </div>
            </div>

            {/* Printable Ledger Area */}
            <div id="ledger-print-area" className="flex-1 overflow-y-auto bg-white p-8 sm:p-10 custom-scrollbar text-slate-800">
                {!ledgerEmployeeId ? (
                    <div className="h-64 flex flex-col items-center justify-center text-slate-400 print-hidden">
                        <FileText size={64} className="opacity-20 mb-4" />
                        <p className="text-xl font-bold text-slate-500">Select an employee from the dropdown above.</p>
                    </div>
                ) : isLedgerLoading ? (
                    <div className="flex justify-center items-center h-64 print-hidden"><Loader2 className="h-10 w-10 animate-spin text-indigo-600" /></div>
                ) : ledgerData ? (
                    <div className="space-y-8 animate-in fade-in duration-500">
                        
                        {/* Print Header */}
                        <div className="flex justify-between items-center border-b-2 border-slate-800 pb-6">
                            <div className="flex items-center gap-5">
                                <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                                <div>
                                    <h1 className="text-2xl font-black uppercase tracking-widest text-slate-900">Multi-tenant SaaS ERP</h1>
                                    <p className="text-xs font-medium mt-1 text-slate-600">123 Corporate Area, Chittagong | Email: hr@company.com</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="border-2 border-slate-800 py-2 px-4 bg-slate-50 mb-2 inline-block">
                                    <h2 className="text-lg font-bold uppercase tracking-widest text-slate-900">Employee Leave Ledger</h2>
                                </div>
                                <p className="text-sm font-bold text-slate-600">For the Year: {ledgerData.year}</p>
                            </div>
                        </div>

                        {/* Employee Details */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-wrap justify-between gap-4">
                            <div>
                                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Employee Name</p>
                                <p className="font-black text-lg text-slate-800">{ledgerData.employee?.name}</p>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Employee ID</p>
                                <p className="font-bold text-slate-700">{ledgerData.employee?.employee_id}</p>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Designation</p>
                                <p className="font-bold text-slate-700">{ledgerData.employee?.designation?.name || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Department</p>
                                <p className="font-bold text-slate-700">{ledgerData.employee?.department?.name || 'N/A'}</p>
                            </div>
                        </div>

                        {/*  Balances Summary Table (Instead of Cards) */}
                        <div>
                            <h3 className="font-black text-slate-800 uppercase tracking-widest mb-3 border-b border-slate-200 pb-2">Leave Balances Summary ({ledgerData.year})</h3>
                            <table className="w-full text-sm border-collapse border border-slate-300">
                                <thead className="bg-slate-100">
                                    <tr>
                                        <th className="border border-slate-300 p-2 text-left font-bold">LEAVE TYPE</th>
                                        <th className="border border-slate-300 p-2 text-center font-bold">TYPE</th>
                                        <th className="border border-slate-300 p-2 text-center font-bold">ALLOWED</th>
                                        <th className="border border-slate-300 p-2 text-center font-bold">USED</th>
                                        <th className="border border-slate-300 p-2 text-center font-extrabold">REMAINING</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ledgerData.balances.map((bal: any) => (
                                        <tr key={bal.leave_type_id} className="hover:bg-slate-50">
                                            <td className="border border-slate-300 p-2 font-bold text-slate-700">{bal.name}</td>
                                            <td className="border border-slate-300 p-2 text-center">
                                                {bal.is_paid ? <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-bold">Paid</span> : <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-bold">Unpaid</span>}
                                            </td>
                                            <td className="border border-slate-300 p-2 text-center font-medium">{bal.allowed}</td>
                                            <td className="border border-slate-300 p-2 text-center font-medium text-rose-600">{bal.used}</td>
                                            <td className={`border border-slate-300 p-2 text-center font-black text-lg ${bal.remaining > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                {bal.remaining}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Leave History Table */}
                        <div>
                            <div className="flex justify-between items-end mb-3 border-b border-slate-200 pb-2">
                                <h3 className="font-black text-slate-800 uppercase tracking-widest">Detailed Leave History</h3>
                                
                                {/* Status Filter for History (Hidden on Print) */}
                                <div className="print-hidden flex items-center gap-2">
                                    <Filter size={14} className="text-slate-400" />
                                    <select value={ledgerStatusFilter} onChange={(e) => setLedgerStatusFilter(e.target.value)} className="text-xs bg-slate-50 border border-slate-200 rounded p-1 font-bold text-slate-600 outline-none">
                                        <option value="all">All Status</option>
                                        <option value="approved">Approved Only</option>
                                        <option value="pending">Pending Only</option>
                                        <option value="rejected">Rejected Only</option>
                                    </select>
                                </div>
                            </div>

                            {filteredLedgerHistory.length === 0 ? (
                                <p className="text-center text-slate-500 italic py-4">No leave applications found for this criteria.</p>
                            ) : (
                                <table className="w-full text-sm border-collapse border border-slate-300">
                                    <thead className="bg-slate-100">
                                        <tr>
                                            <th className="border border-slate-300 p-2 text-left font-bold w-32">Leave Date(s)</th>
                                            <th className="border border-slate-300 p-2 text-left font-bold w-32">Leave Type</th>
                                            <th className="border border-slate-300 p-2 text-center font-bold w-16">Days</th>
                                            <th className="border border-slate-300 p-2 text-left font-bold">Reason</th>
                                            <th className="border border-slate-300 p-2 text-center font-bold w-24">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredLedgerHistory.map((h: any) => (
                                            <tr key={h.id} className="hover:bg-slate-50">
                                                <td className="border border-slate-300 p-2 font-medium whitespace-nowrap">{new Date(h.from_date).toLocaleDateString('en-GB')} <br/><span className="text-slate-400 text-[10px]">to</span> {new Date(h.to_date).toLocaleDateString('en-GB')}</td>
                                                <td className="border border-slate-300 p-2 font-bold text-slate-700">{h.leave_type?.name}</td>
                                                <td className="border border-slate-300 p-2 text-center font-black">{h.days}</td>
                                                <td className="border border-slate-300 p-2 text-slate-600 italic text-xs">{h.reason}</td>
                                                <td className="border border-slate-300 p-2 text-center font-bold text-xs uppercase">
                                                    <span className={h.status === 'approved' ? 'text-emerald-600' : h.status === 'rejected' ? 'text-rose-600' : 'text-amber-600'}>
                                                        {h.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {/* Footer Signatures */}
                        <div className="mt-16 pt-4 flex justify-between items-end border-t border-slate-300">
                            <div>
                                <p className="text-[10px] text-slate-500 italic">This ledger is auto-generated by the system.</p>
                                <p className="text-[10px] text-slate-500 italic mt-0.5">Printed on: {new Date().toLocaleString('en-GB')}</p>
                            </div>
                            <div className="w-48 border-t border-slate-800 pt-1 text-center">
                                <p className="font-bold text-xs uppercase text-slate-700">HR / Admin Signature</p>
                            </div>
                        </div>

                    </div>
                ) : null}
            </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}