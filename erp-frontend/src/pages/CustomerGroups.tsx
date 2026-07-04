import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Loader2, Users, Percent } from "lucide-react"

export default function CustomerGroups() {
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({ name: "", discount: "", description: "" })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchGroups = async () => {
    try {
      const res = await axios.get(`/customers/groups`, getAuthHeaders())
      setGroups(res.data.data || [])
    } catch (error) {
      toast.error("Failed to load customer groups")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      if (editId) {
        await axios.put(`/customers/groups/${editId}`, formData, getAuthHeaders())
        toast.success("Customer group updated successfully!")
      } else {
        await axios.post(`/customers/groups`, formData, getAuthHeaders())
        toast.success("Customer group created successfully!")
      }
      setIsDialogOpen(false)
      fetchGroups()
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save group")
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setEditId(null)
    setFormData({ name: "", discount: "", description: "" })
    setIsDialogOpen(true)
  }

  const openEditDialog = (group: any) => {
    setEditId(group.id)
    setFormData({ name: group.name, discount: group.discount || "", description: group.description || "" })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this group?")) return
    try {
      await axios.delete(`/customers/groups/${id}`, getAuthHeaders())
      toast.success("Group deleted successfully!")
      fetchGroups()
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete group")
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Customer Groups
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Manage pricing tiers (e.g. Retail, VIP, Wholesale).</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white">
              <Plus className="mr-2 h-5 w-5" /> Add Group
            </Button>
          </DialogTrigger>
          
          <DialogContent className="sm:max-w-[500px] bg-white/95 backdrop-blur-2xl rounded-3xl p-8 shadow-2xl">
            <DialogHeader className="mb-4">
              <DialogTitle className="text-xl font-bold">{editId ? "Edit Customer Group" : "Create Customer Group"}</DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSave} className="grid gap-5">
              <div className="grid gap-2">
                <Label>Group Name *</Label>
                <Input name="name" value={formData.name} onChange={handleInputChange} required className="h-11 rounded-xl bg-white/60" placeholder="e.g. VIP Customers" />
              </div>

              <div className="grid gap-2">
                <Label>Default Discount (%)</Label>
                <div className="relative">
                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                    <Input name="discount" type="number" step="0.01" value={formData.discount} onChange={handleInputChange} className="h-11 pl-9 rounded-xl bg-white/60" placeholder="e.g. 5.00" />
                </div>
                <span className="text-[10px] text-slate-500">Automatically applies this discount to members of this group during sales.</span>
              </div>

              <div className="grid gap-2">
                <Label>Description</Label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} className="min-h-[100px] p-3 rounded-xl bg-white/60 border border-slate-200 text-sm" placeholder="Optional details..."></textarea>
              </div>

              <Button type="submit" disabled={isSaving} className="mt-4 h-12 text-md rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white">
                {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (editId ? "Update Group" : "Save Group")}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 border-b border-slate-200">
            <TableRow>
              <TableHead className="font-bold py-4 pl-6 w-16 text-slate-500">SL</TableHead>
              <TableHead className="font-bold">GROUP NAME</TableHead>
              <TableHead className="font-bold">DISCOUNT</TableHead>
              <TableHead className="font-bold">DESCRIPTION</TableHead>
              <TableHead className="text-right font-bold pr-6">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? ( <TableRow><TableCell colSpan={5} className="text-center h-48"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow> ) 
            : groups.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center h-48 font-medium text-slate-500">No customer groups created yet.</TableCell></TableRow> ) 
            : (
              groups.map((group, index) => (
                <TableRow key={group.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <TableCell className="pl-6 py-4">
                    <span className="text-xs font-bold text-slate-400 bg-slate-100/50 px-2 py-1 rounded-md">
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                        <Users className="text-indigo-600" size={16} />
                      </div>
                      <span className="font-bold text-slate-800 text-md">{group.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md text-sm border border-emerald-100">
                        {Number(group.discount).toFixed(2)} %
                    </span>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-slate-600 truncate max-w-[200px]">{group.description || <span className="text-slate-400 italic">No description</span>}</p>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(group)} className="h-8 w-8 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(group.id)} className="h-8 w-8 text-rose-500 hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}