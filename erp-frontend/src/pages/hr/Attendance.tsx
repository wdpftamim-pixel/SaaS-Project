import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarCheck, Loader2, Save, Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react"

export default function Attendance() {
  const [attendances, setAttendances] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  //  Get Today's Date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0]
  const [selectedDate, setSelectedDate] = useState(today)

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchAttendance = async (date: string, page = 1) => {
    setLoading(true)
    try {
      const res = await axios.get(`/attendances/by-date?date=${date}&page=${page}`, getAuthHeaders())
      if (res.data.success) {
        setAttendances(res.data.data)
        setCurrentPage(res.data.current_page)
        setLastPage(res.data.last_page)
        setTotalCount(res.data.total)
      }
    } catch (error) {
      toast.error("Failed to load attendance data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAttendance(selectedDate, 1)
  }, [selectedDate])

  const handleFieldChange = (index: number, field: string, value: any) => {
    const newAttendances = [...attendances]
    newAttendances[index][field] = value
    setAttendances(newAttendances)
  }

  //  Bulk Mark Status Function
  const handleBulkStatus = (status: string) => {
      if (!status) return;
      if (!window.confirm(`Are you sure you want to mark everyone on this page as ${status.toUpperCase()}?`)) return;
      
      const newAttendances = attendances.map(att => ({ ...att, status: status }));
      setAttendances(newAttendances);
  }

  const handleSaveBulk = async () => {
    if (attendances.length === 0) return toast.error("No employees found to save attendance.")
    
    setIsSaving(true)
    try {
      const payload = {
        date: selectedDate,
        attendances: attendances
      }
      const res = await axios.post(`/attendances/bulk`, payload, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message)
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save attendance")
    } finally {
      setIsSaving(false)
    }
  }

  const handlePageChange = (newPage: number) => {
      if (window.confirm("Did you save the attendance for this page? Unsaved changes will be lost. Proceed?")) {
          fetchAttendance(selectedDate, newPage)
      }
  }

  const getStatusColor = (status: string) => {
    switch(status) {
        case 'present': return 'bg-emerald-50 text-emerald-700 border-emerald-200 focus:ring-emerald-500'
        case 'absent': return 'bg-rose-50 text-rose-700 border-rose-200 focus:ring-rose-500'
        case 'late': return 'bg-amber-50 text-amber-700 border-amber-200 focus:ring-amber-500'
        case 'half_day': return 'bg-orange-50 text-orange-700 border-orange-200 focus:ring-orange-500'
        case 'holiday': return 'bg-blue-50 text-blue-700 border-blue-200 focus:ring-blue-500'
        case 'leave': return 'bg-purple-50 text-purple-700 border-purple-200 focus:ring-purple-500'
        default: return 'bg-slate-50 text-slate-700 border-slate-200'
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
            <CalendarCheck size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">Daily Attendance</h2>
            <p className="text-sm text-slate-500 font-medium">Manage check-in, check-out and overtime for staff.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            {/*   Bulk Status Dropdown */}
            <select 
                onChange={(e) => { handleBulkStatus(e.target.value); e.target.value = ""; }}
                className="h-11 px-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 focus:ring-indigo-500 outline-none shadow-sm cursor-pointer"
            >
                <option value="">Bulk Mark As...</option>
                <option value="holiday">⛱️ All Holiday</option>
                <option value="present">✅ All Present</option>
                <option value="absent">❌ All Absent</option>
            </select>

            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 shadow-inner">
                <CalendarIcon size={18} className="text-slate-500" />
                <Input 
                    type="date" 
                    max={today} //  Blocks Future Dates!
                    value={selectedDate} 
                    onChange={(e) => setSelectedDate(e.target.value)} 
                    className="border-0 bg-transparent shadow-none font-bold text-slate-700 focus-visible:ring-0 p-0 h-auto w-32 cursor-pointer"
                />
            </div>
            
            <Button onClick={handleSaveBulk} disabled={isSaving || attendances.length === 0} className="h-11 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md shrink-0">
                {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Page {currentPage}
            </Button>
        </div>
      </div>

      {lastPage > 1 && (
        <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-center gap-2 text-amber-700 text-sm font-bold shadow-sm">
            <AlertCircle size={18} />
            Please click "Save Page" before moving to the next page to avoid losing your entries.
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
            <Table>
            <TableHeader className="bg-slate-800">
                <TableRow className="hover:bg-slate-800">
                <TableHead className="font-bold text-white py-4 pl-6 w-1/4">EMPLOYEE</TableHead>
                <TableHead className="font-bold text-white w-48">STATUS</TableHead>
                <TableHead className="font-bold text-white w-32"><span className="flex items-center gap-1"><Clock size={14}/> IN</span></TableHead>
                <TableHead className="font-bold text-white w-32"><span className="flex items-center gap-1"><Clock size={14}/> OUT</span></TableHead>
                <TableHead className="font-bold text-white w-24">OVERTIME</TableHead>
                <TableHead className="font-bold text-white pr-6">NOTE / REASON</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? ( <TableRow><TableCell colSpan={6} className="h-64 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow> ) 
                : attendances.length === 0 ? ( <TableRow><TableCell colSpan={6} className="h-64 text-center text-slate-500 font-medium">No active employees found to mark attendance.</TableCell></TableRow> ) 
                : (
                attendances.map((att, idx) => (
                    <TableRow key={att.employee_id} className="hover:bg-slate-50 border-b border-slate-100 transition-colors">
                    <TableCell className="pl-6 py-4">
                        <p className="font-bold text-slate-800 text-base">{att.name}</p>
                        <p className="text-xs font-semibold text-slate-500">{att.designation}</p>
                    </TableCell>
                    
                    <TableCell>
                        <select 
                            value={att.status} 
                            onChange={(e) => handleFieldChange(idx, 'status', e.target.value)}
                            className={`w-full h-10 px-3 rounded-lg border font-bold text-sm outline-none cursor-pointer ${getStatusColor(att.status)}`}
                        >
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                            <option value="late">Late</option>
                            <option value="half_day">Half Day</option>
                            <option value="holiday">Holiday</option>
                            <option value="leave">On Leave</option>
                        </select>
                    </TableCell>

                    <TableCell>
                        <Input 
                            type="time" 
                            value={att.check_in || ''} 
                            onChange={(e) => handleFieldChange(idx, 'check_in', e.target.value)}
                            disabled={['absent', 'holiday', 'leave'].includes(att.status)}
                            className="h-10 bg-slate-50 border-slate-200 font-bold disabled:opacity-30 cursor-pointer" 
                        />
                    </TableCell>
                    <TableCell>
                        <Input 
                            type="time" 
                            value={att.check_out || ''} 
                            onChange={(e) => handleFieldChange(idx, 'check_out', e.target.value)}
                            disabled={['absent', 'holiday', 'leave'].includes(att.status)}
                            className="h-10 bg-slate-50 border-slate-200 font-bold disabled:opacity-30 cursor-pointer" 
                        />
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg overflow-hidden h-10 focus-within:ring-2 ring-indigo-500 transition-all">
                            <Input 
                                type="number" min="0" step="0.5" 
                                value={att.overtime_hours} 
                                onChange={(e) => handleFieldChange(idx, 'overtime_hours', e.target.value)}
                                disabled={['absent', 'holiday', 'leave'].includes(att.status)}
                                className="h-full border-0 bg-transparent text-center font-bold px-1 focus-visible:ring-0 disabled:opacity-30" 
                            />
                            <span className="pr-3 text-xs text-slate-400 font-bold">hrs</span>
                        </div>
                    </TableCell>
                    <TableCell className="pr-6">
                        <Input 
                            placeholder="Optional note..."
                            value={att.note || ''} 
                            onChange={(e) => handleFieldChange(idx, 'note', e.target.value)}
                            className="h-10 bg-slate-50 border-slate-200 text-sm focus-visible:ring-indigo-500" 
                        />
                    </TableCell>
                    </TableRow>
                ))
                )}
            </TableBody>
            </Table>
        </div>

        {/* Pagination UI */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-t border-slate-200">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> employees
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200 hover:bg-slate-100">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => handlePageChange(currentPage + 1)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200 hover:bg-slate-100">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}