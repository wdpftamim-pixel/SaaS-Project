import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight, Phone, Mail, MapPin, Award } from "lucide-react"

export default function Customers() {
  const [customers, setCustomers] = useState<any[]>([])
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    name: "", code: "", group_id: "", phone: "", email: "", address: "", dob: "",
    tax_number: "", opening_balance: "", credit_limit: "", note: "", is_active: true
  })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchDependencies = async () => {
    try {
      const res = await axios.get(`/customers/groups`, getAuthHeaders())
      setGroups(res.data.data || [])
    } catch (error) {
      console.error("Failed to load customer groups")
    }
  }

  const fetchCustomers = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/customers?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setCustomers(res.data.customers.data)
        setCurrentPage(res.data.customers.current_page)
        setLastPage(res.data.customers.last_page)
        setTotalCount(res.data.customers.total)
      }
    } catch (error) {
      toast.error("Failed to load customers")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDependencies()
    fetchCustomers(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchCustomers(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, type, checked } = target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      if (editId) {
        await axios.put(`/customers/${editId}`, formData, getAuthHeaders())
        toast.success("Customer updated successfully!")
      } else {
        await axios.post("/customers", formData, getAuthHeaders())
        toast.success("Customer created successfully!")
      }
      setIsDialogOpen(false)
      fetchCustomers(currentPage, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save customer")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setEditId(null)
    setFormData({ name: "", code: "", group_id: "", phone: "", email: "", address: "", dob: "", tax_number: "", opening_balance: "", credit_limit: "", note: "", is_active: true })
    setIsDialogOpen(true)
  }

  const openEditDialog = (customer: any) => {
    setEditId(customer.id)
    setFormData({
      name: customer.name, code: customer.code || "", group_id: customer.group_id || "", phone: customer.phone || "", 
      email: customer.email || "", address: customer.address || "", dob: customer.dob || "", tax_number: customer.tax_number || "",
      opening_balance: customer.opening_balance || "", credit_limit: customer.credit_limit || "", note: customer.note || "", 
      is_active: customer.is_active === 1
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return
    try {
      await axios.delete(`/customers/${id}`, getAuthHeaders())
      toast.success("Customer deleted successfully!")
      fetchCustomers(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete customer")
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Customer Database
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="text-indigo-600 font-bold">{totalCount}</span> customers registered.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search by name, phone or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white">
                <Plus className="mr-2 h-5 w-5" /> Add Customer
              </Button>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto custom-scrollbar bg-white/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl">
              <DialogHeader className="mb-4">
                <DialogTitle className="text-2xl font-bold">{editId ? "Edit Customer" : "Add New Customer"}</DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="grid gap-2 md:col-span-2">
                  <Label>Customer Name *</Label>
                  <Input name="name" value={formData.name} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="e.g. John Doe" />
                </div>

                <div className="grid gap-2">
                  <Label>Customer Phone</Label>
                  <Input name="phone" value={formData.phone} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="e.g. +8801..." />
                </div>

                <div className="grid gap-2">
                  <Label>Customer Group</Label>
                  <select name="group_id" value={formData.group_id} onChange={handleInputChange} className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200">
                    <option value="">-- General / No Group --</option>
                    {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </div>

                <div className="grid gap-2">
                  <Label>Email Address</Label>
                  <Input name="email" type="email" value={formData.email} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="customer@example.com" />
                </div>

                <div className="grid gap-2">
                  <Label>Date of Birth (For Offers)</Label>
                  <Input name="dob" type="date" value={formData.dob} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" />
                </div>

                <div className="grid gap-2 md:col-span-2">
                  <Label>Address</Label>
                  <Input name="address" value={formData.address} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="Full residential/delivery address" />
                </div>

                <div className="grid gap-2">
                  <Label className="text-emerald-600 font-bold">Opening Balance (Receivable)</Label>
                  <Input name="opening_balance" type="number" step="0.01" value={formData.opening_balance} onChange={handleInputChange} className="h-11 rounded-xl bg-emerald-50 border-emerald-100" placeholder="0.00" />
                  <span className="text-[10px] text-slate-500">Amount customer owed you before using this software.</span>
                </div>

                <div className="grid gap-2">
                  <Label>Credit Limit (Max Due Allowed)</Label>
                  <Input name="credit_limit" type="number" step="0.01" value={formData.credit_limit} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="e.g. 5000" />
                </div>

                <div className="flex items-center gap-3 md:col-span-2 mt-2">
                    <input type="checkbox" id="is_active" name="is_active" checked={formData.is_active} onChange={handleInputChange} className="w-5 h-5 rounded border-slate-300 text-indigo-600" />
                    <Label htmlFor="is_active" className="text-slate-800 font-bold cursor-pointer">Customer is Active</Label>
                </div>

                <div className="md:col-span-2 mt-4">
                  <Button type="submit" disabled={isSaving} className="w-full h-12 text-md rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white">
                    {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (editId ? "Update Customer" : "Save Customer")}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table>
            <TableHeader className="bg-slate-50 border-b border-slate-200">
              <TableRow>
                <TableHead className="font-bold py-5 pl-6">CUSTOMER DETAILS</TableHead>
                <TableHead className="font-bold">CONTACT INFO</TableHead>
                <TableHead className="font-bold text-right">BALANCE & LOYALTY</TableHead>
                <TableHead className="text-right font-bold pr-8">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-64"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow> ) 
              : customers.length === 0 ? ( <TableRow><TableCell colSpan={4} className="text-center h-64 font-medium text-slate-500">No customers found.</TableCell></TableRow> ) 
              : (
                customers.map((cust) => (
                  <TableRow key={cust.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <TableCell className="pl-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-lg border border-slate-200">
                            {cust.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-md flex items-center gap-2">
                              {cust.name}
                              {!cust.is_active && <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">Inactive</span>}
                          </p>
                          <p className="text-[11px] font-semibold text-slate-500">Code: {cust.code} {cust.group && `• ${cust.group.name}`}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                          {cust.phone && <p className="text-xs text-slate-600 flex items-center gap-1.5"><Phone size={12}/> {cust.phone}</p>}
                          {cust.email && <p className="text-xs text-slate-600 flex items-center gap-1.5"><Mail size={12}/> {cust.email}</p>}
                          {cust.address && <p className="text-xs text-slate-600 flex items-center gap-1.5"><MapPin size={12}/> <span className="truncate max-w-[150px]">{cust.address}</span></p>}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                        <p className={`font-extrabold text-lg ${Number(cust.current_balance) > 0 ? 'text-emerald-600' : 'text-slate-600'}`}>
                            ৳ {Number(cust.current_balance).toFixed(2)}
                        </p>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase mb-1">
                            {Number(cust.current_balance) > 0 ? 'Receivable (They Owe)' : 'Clear Balance'}
                        </p>
                        <div className="inline-flex items-center gap-1 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded text-amber-700 text-xs font-bold">
                            <Award size={12} /> {cust.loyalty_points} Pts
                        </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(cust)} className="h-9 w-9 text-indigo-600 hover:bg-slate-100"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(cust.id)} className="h-9 w-9 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchCustomers(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchCustomers(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}