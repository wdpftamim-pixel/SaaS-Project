import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Search, Banknote, Save, UserCheck, ChevronLeft, ChevronRight } from "lucide-react"

export default function SalarySetup() {
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [search, setSearch] = useState("")

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchEmployees = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/employees?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setEmployees(res.data.employees?.data || [])
        setCurrentPage(res.data.employees?.current_page || 1)
        setLastPage(res.data.employees?.last_page || 1)
        setTotalCount(res.data.employees?.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load employees")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchEmployees(1, search) }, 500)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleSalaryChange = (index: number, newSalary: string) => {
    const updated = [...employees]
    updated[index].basic_salary = newSalary
    setEmployees(updated)
  }

  const handleSaveBulk = async () => {
    if (employees.length === 0) return toast.error("No employees to update.")
    
    setIsSaving(true)
    try {
      const payload = {
        salaries: employees.map(emp => ({
          id: emp.id,
          basic_salary: Number(emp.basic_salary)
        }))
      }
      const res = await axios.post(`/employees/bulk-salary`, payload, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message)
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update salaries")
    } finally {
      setIsSaving(false)
    }
  }

  //  CSS Hack to hide browser default Number Input Spinners
  const noSpinnerCss = `
    .no-spinner::-webkit-outer-spin-button,
    .no-spinner::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
    .no-spinner { -moz-appearance: textfield; }
  `

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <style>{noSpinnerCss}</style>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
            <Banknote size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">Salary Setup</h2>
            <p className="text-sm text-slate-500 font-medium">Quickly review and update basic salaries for payroll.</p>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                <Input 
                    placeholder="Search employee..." 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)} 
                    className="pl-9 h-11 bg-slate-50 border-slate-200 rounded-xl" 
                />
            </div>
            
            <Button onClick={handleSaveBulk} disabled={isSaving || employees.length === 0} className="h-11 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md shrink-0">
                {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Changes
            </Button>
        </div>
      </div>

      {/* Salary Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
            <Table>
            <TableHeader className="bg-slate-800">
                <TableRow className="hover:bg-slate-800">
                <TableHead className="font-bold text-white py-4 pl-6 w-1/3">EMPLOYEE</TableHead>
                <TableHead className="font-bold text-white w-1/4">DEPARTMENT / ROLE</TableHead>
                <TableHead className="font-bold text-white w-1/4">STATUS</TableHead>
                <TableHead className="font-bold text-white text-right pr-6 w-1/4">BASIC SALARY (৳)</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? ( <TableRow><TableCell colSpan={4} className="h-64 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow> ) 
                : employees.length === 0 ? ( <TableRow><TableCell colSpan={4} className="h-64 text-center text-slate-500 font-medium">No employees found.</TableCell></TableRow> ) 
                : (
                employees.map((emp, idx) => (
                    <TableRow key={emp.id} className="hover:bg-slate-50 border-b border-slate-100">
                    <TableCell className="pl-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-black">
                                {emp.name.charAt(0)}
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 text-base">{emp.name}</p>
                                <p className="text-xs font-semibold text-slate-500">ID: {emp.employee_id}</p>
                            </div>
                        </div>
                    </TableCell>
                    
                    <TableCell>
                        <p className="font-bold text-slate-700 text-sm">{emp.designation?.name || 'N/A'}</p>
                        <p className="text-xs text-slate-500">{emp.department?.name || 'N/A'}</p>
                    </TableCell>

                    <TableCell>
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center w-fit gap-1 ${emp.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                           <UserCheck size={12}/> {emp.is_active ? 'Active' : 'Inactive'}
                        </span>
                    </TableCell>

                    <TableCell className="pr-6 text-right">
                        <div className="flex justify-end">
                            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden h-11 w-48 focus-within:ring-2 ring-indigo-500 transition-all">
                                <span className="pl-4 pr-2 font-black text-slate-400">৳</span>
                                <Input 
                                    type="number" 
                                    min="0" 
                                    step="0.01" 
                                    value={emp.basic_salary} 
                                    onChange={(e) => handleSalaryChange(idx, e.target.value)}
                                    className="h-full border-0 bg-transparent text-right font-black text-slate-800 focus-visible:ring-0 no-spinner text-lg" 
                                />
                            </div>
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
          <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-t border-slate-200">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> employees
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchEmployees(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchEmployees(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}