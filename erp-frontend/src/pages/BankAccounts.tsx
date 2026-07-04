import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Landmark, Plus, Trash2, Edit, Loader2 } from "lucide-react"

export default function BankAccounts() {
  const [banks, setBanks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    bank_name: "", account_name: "", account_number: "", branch_name: "", opening_balance: "0"
  })

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchBanks = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`/bank-accounts`, getAuthHeaders())
      if (res.data.success) setBanks(res.data.data || [])
    } catch (error) {
      toast.error("Failed to load bank accounts")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBanks() }, [])

  const handleOpenDialog = (bank: any = null) => {
    if (bank) {
      setEditId(bank.id)
      setFormData({ bank_name: bank.bank_name, account_name: bank.account_name, account_number: bank.account_number, branch_name: bank.branch_name || "", opening_balance: bank.opening_balance || "0" })
    } else {
      setEditId(null)
      setFormData({ bank_name: "", account_name: "", account_number: "", branch_name: "", opening_balance: "0" })
    }
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      if (editId) {
        await axios.put(`/bank-accounts/${editId}`, formData, getAuthHeaders())
        toast.success("Bank Account updated!")
      } else {
        await axios.post(`/bank-accounts`, formData, getAuthHeaders())
        toast.success("Bank Account added!")
      }
      setIsDialogOpen(false)
      fetchBanks()
    } catch (error: any) {
      console.error("Bank Error: ", error.response?.data);
      toast.error(error.response?.data?.message || error.message || "Operation failed");
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this bank account?")) return
    try {
      await axios.delete(`/bank-accounts/${id}`, getAuthHeaders())
      toast.success("Bank Account deleted!")
      fetchBanks()
    } catch (error) {
      toast.error("Failed to delete")
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <Landmark className="text-indigo-600" /> Bank Accounts
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Manage your company bank accounts for transactions.</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
          <Plus className="h-5 w-5 mr-1" /> Add Account
        </Button>
      </div>

      <div className="bg-white/60 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[350px]">
        <Table>
          <TableHeader className="bg-slate-100/50">
            <TableRow>
              <TableHead className="font-bold text-slate-600 py-4 pl-6">BANK DETAILS</TableHead>
              <TableHead className="font-bold text-slate-600">ACCOUNT NO</TableHead>
              <TableHead className="font-bold text-slate-600 text-right">OPENING BAL.</TableHead>
              <TableHead className="font-bold text-slate-600 text-right pr-6">ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? <TableRow><TableCell colSpan={4} className="text-center h-48"><Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" /></TableCell></TableRow>
            : banks.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center h-48 text-slate-500">No bank accounts added.</TableCell></TableRow>
            : banks.map((bank) => (
              <TableRow key={bank.id} className="hover:bg-white border-b border-slate-50">
                <TableCell className="pl-6 py-4">
                  <p className="font-bold text-slate-800">{bank.bank_name}</p>
                  <p className="text-xs text-slate-500">{bank.account_name} {bank.branch_name && `• ${bank.branch_name}`}</p>
                </TableCell>
                <TableCell className="font-bold text-slate-700 tracking-wider">{bank.account_number}</TableCell>
                <TableCell className="text-right font-black text-emerald-600">৳ {Number(bank.opening_balance).toLocaleString('en-IN')}</TableCell>
                <TableCell className="text-right pr-6">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(bank)} className="h-8 w-8 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg"><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(bank.id)} className="h-8 w-8 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl bg-white border-0 shadow-2xl">
          <DialogHeader className="pb-4 border-b border-slate-100">
            <DialogTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Landmark className="text-indigo-600 h-6 w-6" /> {editId ? "Edit Bank Account" : "Add Bank Account"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Bank Name *</Label>
              <Input value={formData.bank_name} onChange={(e) => setFormData({...formData, bank_name: e.target.value})} placeholder="e.g. City Bank Ltd" required className="h-11 rounded-xl bg-slate-50 border-slate-200" />
            </div>
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Account Name *</Label>
              <Input value={formData.account_name} onChange={(e) => setFormData({...formData, account_name: e.target.value})} placeholder="e.g. Multi-Tenant ERP" required className="h-11 rounded-xl bg-slate-50 border-slate-200" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                <Label className="font-bold text-slate-700">Account Number *</Label>
                <Input value={formData.account_number} onChange={(e) => setFormData({...formData, account_number: e.target.value})} placeholder="1234567890" required className="h-11 rounded-xl bg-slate-50 border-slate-200 font-bold" />
                </div>
                <div className="grid gap-2">
                <Label className="font-bold text-slate-700">Branch Name</Label>
                <Input value={formData.branch_name} onChange={(e) => setFormData({...formData, branch_name: e.target.value})} placeholder="e.g. Agrabad" className="h-11 rounded-xl bg-slate-50 border-slate-200" />
                </div>
            </div>
            <div className="grid gap-2">
              <Label className="font-bold text-slate-700">Opening Balance (৳)</Label>
              <Input type="number" min="0" step="0.01" value={formData.opening_balance} onChange={(e) => setFormData({...formData, opening_balance: e.target.value})} className="h-11 rounded-xl bg-emerald-50 border-emerald-200 font-bold text-emerald-700" />
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-xl h-11 px-6">Cancel</Button>
              <Button type="submit" disabled={isSaving} className="rounded-xl h-11 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md">
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save Account"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}