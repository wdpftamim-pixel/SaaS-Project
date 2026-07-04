import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Search, Loader2, Users, Plus, Edit, Trash2, Phone, Mail, Building2, Briefcase } from "lucide-react"

export default function EmployeeList() {
  const [employees, setEmployees] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [designations, setDesignations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    name: "", phone: "", email: "", department_id: "", designation_id: "",
    branch_id: "1", join_date: new Date().toISOString().split('T')[0], 
    basic_salary: "", gender: "male", nid: "", address: "", is_active: 1
  })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchEmployees = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/employees?page=${page}&search=${searchQuery}`, getAuthHeaders())
      setEmployees(res.data.employees?.data || [])
      setCurrentPage(res.data.employees?.current_page || 1)
      setLastPage(res.data.employees?.last_page || 1)
    } catch (error) {
      toast.error("Failed to load employees")
    } finally {
      setLoading(false)
    }
  }

  const fetchDependencies = async () => {
    try {
      const [depRes, desRes] = await Promise.all([
        axios.get(`/departments`, getAuthHeaders()),
        axios.get(`/designations`, getAuthHeaders())
      ])
      setDepartments(depRes.data.data || [])
      setDesignations(desRes.data.data || [])
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    fetchDependencies()
    fetchEmployees(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchEmployees(1, search) }, 500)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  //  QUICK ADD: Department
  const handleAddDepartment = async () => {
      const deptName = window.prompt("Enter new Department name (e.g. Sales, IT, HR):");
      if (!deptName || deptName.trim() === "") return;

      try {
          const res = await axios.post(`/departments`, { name: deptName }, getAuthHeaders());
          if (res.data.success) {
              setDepartments([...departments, res.data.data]);
              setFormData(prev => ({ ...prev, department_id: res.data.data.id })); // Auto select
              toast.success("Department added successfully!");
          }
      } catch (error) {
          toast.error("Failed to add department");
      }
  }

  //  QUICK ADD: Designation
  const handleAddDesignation = async () => {
      const desigName = window.prompt("Enter new Designation / Role (e.g. Manager, Cashier):");
      if (!desigName || desigName.trim() === "") return;

      try {
          const res = await axios.post(`/designations`, { 
              name: desigName,
              department_id: formData.department_id || null // Link to selected department if any
          }, getAuthHeaders());
          
          if (res.data.success) {
              setDesignations([...designations, res.data.data]);
              setFormData(prev => ({ ...prev, designation_id: res.data.data.id })); // Auto select
              toast.success("Designation added successfully!");
          }
      } catch (error) {
          toast.error("Failed to add designation");
      }
  }

  const openAddModal = () => {
    setEditId(null)
    setFormData({
      name: "", phone: "", email: "", department_id: "", designation_id: "",
      branch_id: "1", join_date: new Date().toISOString().split('T')[0], 
      basic_salary: "", gender: "male", nid: "", address: "", is_active: 1
    })
    setIsModalOpen(true)
  }

  const openEditModal = (emp: any) => {
    setEditId(emp.id)
    setFormData({
      name: emp.name, phone: emp.phone || "", email: emp.email || "", 
      department_id: emp.department_id || "", designation_id: emp.designation_id || "",
      branch_id: emp.branch_id || "1", join_date: emp.join_date, 
      basic_salary: emp.basic_salary, gender: emp.gender, 
      nid: emp.nid || "", address: emp.address || "", is_active: emp.is_active
    })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      if (editId) {
        await axios.put(`/employees/${editId}`, formData, getAuthHeaders())
        toast.success("Employee updated successfully!")
      } else {
        await axios.post(`/employees`, formData, getAuthHeaders())
        toast.success("Employee added successfully!")
      }
      setIsModalOpen(false)
      fetchEmployees(currentPage, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save employee")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return
    try {
      await axios.delete(`/employees/${id}`, getAuthHeaders())
      toast.success("Employee deleted successfully!")
      fetchEmployees(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete employee")
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
            <Users size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">Employee Management</h2>
            <p className="text-sm text-slate-500 font-medium">Manage staff, departments, and basic salaries.</p>
          </div>
        </div>

        <div className="flex w-full md:w-auto items-center gap-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input placeholder="Search employees..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-slate-50 border-slate-200 rounded-xl" />
          </div>
          <Button onClick={openAddModal} className="h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md shrink-0">
            <Plus className="mr-2 h-4 w-4" /> Add Employee
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-bold text-slate-600">EMPLOYEE INFO</TableHead>
              <TableHead className="font-bold text-slate-600">ROLE & DEPT</TableHead>
              <TableHead className="font-bold text-slate-600">CONTACT</TableHead>
              <TableHead className="font-bold text-slate-600 text-right">BASIC SALARY</TableHead>
              <TableHead className="font-bold text-slate-600 text-center">STATUS</TableHead>
              <TableHead className="font-bold text-slate-600 text-right pr-6">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="h-48 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow>
            ) : employees.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="h-48 text-center text-slate-500 font-medium">No employees found.</TableCell></TableRow>
            ) : (
              employees.map((emp) => (
                <TableRow key={emp.id} className="hover:bg-slate-50">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-800 text-base">{emp.name}</span>
                      <span className="text-xs font-semibold text-slate-500 mt-0.5">ID: {emp.employee_id}</span>
                      <span className="text-[10px] text-slate-400 mt-1">Joined: {new Date(emp.join_date).toLocaleDateString('en-GB')}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-md w-fit flex items-center gap-1.5"><Briefcase size={12}/> {emp.designation?.name || 'N/A'}</span>
                      <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-md w-fit flex items-center gap-1.5"><Building2 size={12}/> {emp.department?.name || 'N/A'}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1 text-sm text-slate-600 font-medium">
                      <span className="flex items-center gap-1.5"><Phone size={14} className="text-slate-400"/> {emp.phone || 'N/A'}</span>
                      <span className="flex items-center gap-1.5"><Mail size={14} className="text-slate-400"/> {emp.email || 'N/A'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-black text-slate-800">
                    ৳ {Number(emp.basic_salary).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${emp.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {emp.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="icon" onClick={() => openEditModal(emp)} className="h-8 w-8 text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300">
                        <Edit size={14} />
                      </Button>
                      <Button variant="outline" size="icon" onClick={() => handleDelete(emp.id)} className="h-8 w-8 text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300">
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
       {/*  PAGINATION UI */}
      {!loading && lastPage > 1 && (
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-t border-slate-200 rounded-b-2xl">
          <span className="text-sm font-medium text-slate-500">
            Page <span className="font-bold text-slate-800">{currentPage}</span> of <span className="font-bold text-slate-800">{lastPage}</span>
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchEmployees(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200">
              Prev
            </Button>
            <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchEmployees(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white shadow-sm border-slate-200">
              Next
            </Button>
          </div>
        </div>
      )}     
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[700px] rounded-2xl bg-white p-0 overflow-hidden border-0 shadow-2xl">
          <DialogHeader className="p-6 bg-slate-50 border-b border-slate-100">
            <DialogTitle className="text-xl font-black text-slate-800">
              {editId ? 'Edit Employee Details' : 'Add New Employee'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-2 gap-5 mb-6">
              <div className="space-y-2">
                <Label className="font-bold text-slate-700">Full Name *</Label>
                <Input name="name" value={formData.name} onChange={handleInputChange} required className="h-11 bg-slate-50 border-slate-200 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-slate-700">Phone Number</Label>
                <Input name="phone" value={formData.phone} onChange={handleInputChange} className="h-11 bg-slate-50 border-slate-200 rounded-xl" />
              </div>
              
              {/*  ADDED QUICK ADD BUTTONS HERE */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <Label className="font-bold text-slate-700">Department *</Label>
                    <button type="button" onClick={handleAddDepartment} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center"><Plus size={12}/> Add New</button>
                </div>
                <select name="department_id" value={formData.department_id} onChange={handleInputChange} required className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500">
                  <option value="">Select Department...</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <Label className="font-bold text-slate-700">Designation / Role *</Label>
                    <button type="button" onClick={handleAddDesignation} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center"><Plus size={12}/> Add New</button>
                </div>
                <select name="designation_id" value={formData.designation_id} onChange={handleInputChange} required className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500">
                  <option value="">Select Role...</option>
                  {designations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700">Basic Salary (Monthly) *</Label>
                <Input type="number" min="0" step="0.01" name="basic_salary" value={formData.basic_salary} onChange={handleInputChange} required className="h-11 bg-slate-50 border-slate-200 rounded-xl font-bold" />
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-slate-700">Joining Date *</Label>
                <Input type="date" name="join_date" value={formData.join_date} onChange={handleInputChange} required className="h-11 bg-slate-50 border-slate-200 rounded-xl" />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700">Email Address</Label>
                <Input type="email" name="email" value={formData.email} onChange={handleInputChange} className="h-11 bg-slate-50 border-slate-200 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-slate-700">Gender</Label>
                <select name="gender" value={formData.gender} onChange={handleInputChange} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <DialogFooter className="border-t border-slate-100 pt-4 mt-6">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="h-11 px-6 rounded-xl font-bold">Cancel</Button>
              <Button type="submit" disabled={isSubmitting} className="h-11 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold">
                {isSubmitting ? <Loader2 className="animate-spin h-5 w-5" /> : (editId ? "Update Employee" : "Save Employee")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}