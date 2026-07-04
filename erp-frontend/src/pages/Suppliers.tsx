import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight, Phone, Mail, MapPin } from "lucide-react"

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState<any[]>([])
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
    name: "", code: "", group_id: "", phone: "", email: "", address: "", 
    contact_person: "", tax_number: "", opening_balance: "", credit_limit: "", note: "", is_active: true
  })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchDependencies = async () => {
    try {
      const res = await axios.get(`/suppliers/groups`, getAuthHeaders())
      setGroups(res.data.data || [])
    } catch (error) {
      console.error("Failed to load groups")
    }
  }

  const fetchSuppliers = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/suppliers?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setSuppliers(res.data.suppliers.data)
        setCurrentPage(res.data.suppliers.current_page)
        setLastPage(res.data.suppliers.last_page)
        setTotalCount(res.data.suppliers.total)
      }
    } catch (error) {
      toast.error("Failed to load suppliers")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDependencies()
    fetchSuppliers(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchSuppliers(1, search) }, search ? 500 : 0)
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
        await axios.put(`/suppliers/${editId}`, formData, getAuthHeaders())
        toast.success("Supplier updated successfully!")
      } else {
        await axios.post("/suppliers", formData, getAuthHeaders())
        toast.success("Supplier created successfully!")
      }
      setIsDialogOpen(false)
      fetchSuppliers(currentPage, search)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save supplier")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setEditId(null)
    setFormData({ name: "", code: "", group_id: "", phone: "", email: "", address: "", contact_person: "", tax_number: "", opening_balance: "", credit_limit: "", note: "", is_active: true })
    setIsDialogOpen(true)
  }

  const openEditDialog = (supplier: any) => {
    setEditId(supplier.id)
    setFormData({
      name: supplier.name, code: supplier.code || "", group_id: supplier.group_id || "", phone: supplier.phone || "", email: supplier.email || "",
      address: supplier.address || "", contact_person: supplier.contact_person || "", tax_number: supplier.tax_number || "",
      opening_balance: supplier.opening_balance || "", credit_limit: supplier.credit_limit || "", note: supplier.note || "", is_active: supplier.is_active === 1
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) return
    try {
      await axios.delete(`/suppliers/${id}`, getAuthHeaders())
      toast.success("Supplier deleted successfully!")
      fetchSuppliers(currentPage, search)
    } catch (error) {
      toast.error("Failed to delete supplier")
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Supplier Master
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="text-[#054451] font-bold">{totalCount}</span> suppliers registered.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search by name, phone or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
                <Plus className="mr-2 h-5 w-5" /> Add Supplier
              </Button>
            </DialogTrigger>
            
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto custom-scrollbar bg-white/95 backdrop-blur-2xl rounded-3xl p-8">
              <DialogHeader className="mb-4">
                <DialogTitle className="text-2xl font-bold">{editId ? "Edit Supplier" : "Add New Supplier"}</DialogTitle>
              </DialogHeader>
              
              <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="grid gap-2 md:col-span-2">
                  <Label>Company / Supplier Name *</Label>
                  <Input name="name" value={formData.name} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="e.g. Acme Corporation" />
                </div>

                <div className="grid gap-2">
                  <Label>Supplier Code</Label>
                  <Input name="code" value={formData.code} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="Auto-generated if blank" />
                </div>

                <div className="grid gap-2">
                  <Label>Supplier Group</Label>
                  <select name="group_id" value={formData.group_id} onChange={handleInputChange} className="h-11 px-3 rounded-xl bg-white/60 border border-slate-200">
                    <option value="">-- No Group --</option>
                    {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </div>

                <div className="grid gap-2">
                  <Label>Contact Person</Label>
                  <Input name="contact_person" value={formData.contact_person} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="e.g. John Doe" />
                </div>

                <div className="grid gap-2">
                  <Label>Phone Number</Label>
                  <Input name="phone" value={formData.phone} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="e.g. +8801..." />
                </div>

                <div className="grid gap-2">
                  <Label>Email Address</Label>
                  <Input name="email" type="email" value={formData.email} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="supplier@example.com" />
                </div>

                <div className="grid gap-2">
                  <Label>Tax / VAT Number</Label>
                  <Input name="tax_number" value={formData.tax_number} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="TIN or BIN" />
                </div>

                <div className="grid gap-2">
                  <Label className="text-rose-600 font-bold">Opening Balance (Payable)</Label>
                  <Input name="opening_balance" type="number" step="0.01" value={formData.opening_balance} onChange={handleInputChange} className="h-11 rounded-xl bg-rose-50 border-rose-100" placeholder="0.00" />
                </div>

                <div className="grid gap-2">
                  <Label>Credit Limit</Label>
                  <Input name="credit_limit" type="number" step="0.01" value={formData.credit_limit} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="Maximum due allowed" />
                </div>

                <div className="grid gap-2 md:col-span-2">
                  <Label>Address</Label>
                  <Input name="address" value={formData.address} onChange={handleInputChange} className="h-11 rounded-xl bg-white/60" placeholder="Full business address" />
                </div>

                <div className="flex items-center gap-3 md:col-span-2 mt-2">
                    <input type="checkbox" id="is_active" name="is_active" checked={formData.is_active} onChange={handleInputChange} className="w-5 h-5 rounded border-slate-300 text-[#054451]" />
                    <Label htmlFor="is_active" className="text-slate-800 font-bold cursor-pointer">Supplier is Active</Label>
                </div>

                <div className="md:col-span-2 mt-4">
                  <Button type="submit" disabled={isSaving} className="w-full h-12 text-md rounded-xl bg-[#054451] hover:bg-[#04333d] text-white">
                    {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (editId ? "Update Supplier" : "Save Supplier")}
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
                <TableHead className="font-bold py-5 pl-6">SUPPLIER DETAILS</TableHead>
                <TableHead className="font-bold">CONTACT INFO</TableHead>
                <TableHead className="font-bold text-right">CURRENT BALANCE</TableHead>
                <TableHead className="text-right font-bold pr-8">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-64"><Loader2 className="mx-auto h-8 w-8 animate-spin text-[#054451]" /></TableCell></TableRow> ) 
              : suppliers.length === 0 ? ( <TableRow><TableCell colSpan={4} className="text-center h-64 font-medium text-slate-500">No suppliers found.</TableCell></TableRow> ) 
              : (
                suppliers.map((sup) => (
                  <TableRow key={sup.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <TableCell className="pl-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg">
                            {sup.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-md flex items-center gap-2">
                              {sup.name}
                              {!sup.is_active && <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">Inactive</span>}
                          </p>
                          <p className="text-[11px] font-semibold text-slate-500">Code: {sup.code} {sup.group && `• ${sup.group.name}`}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                          {sup.phone && <p className="text-xs text-slate-600 flex items-center gap-1.5"><Phone size={12}/> {sup.phone}</p>}
                          {sup.email && <p className="text-xs text-slate-600 flex items-center gap-1.5"><Mail size={12}/> {sup.email}</p>}
                          {sup.address && <p className="text-xs text-slate-600 flex items-center gap-1.5"><MapPin size={12}/> <span className="truncate max-w-[150px]">{sup.address}</span></p>}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                        <p className={`font-extrabold text-lg ${Number(sup.current_balance) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            ৳ {Number(sup.current_balance).toFixed(2)}
                        </p>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase">
                            {Number(sup.current_balance) > 0 ? 'Payable (We Owe)' : 'Settled / Advance'}
                        </p>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(sup)} className="h-9 w-9 text-[#054451] hover:bg-slate-100"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(sup.id)} className="h-9 w-9 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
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
            <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 10 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 10, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchSuppliers(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchSuppliers(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}