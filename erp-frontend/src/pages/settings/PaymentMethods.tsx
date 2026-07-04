import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, Wallet, CreditCard, Building, Smartphone, Banknote, Edit, Plus, Save } from "lucide-react"

interface PaymentMethod {
    id: string;
    name: string;
    type: string;
    is_active: number;
    details: string;
}

export default function PaymentMethods() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [methods, setMethods] = useState<PaymentMethod[]>([])

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<PaymentMethod>({ id: "", name: "", type: "cash", is_active: 1, details: "" })

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchMethods = async () => {
      setLoading(true)
      try {
          const res = await axios.get(`/settings/payment-methods`, getAuthHeaders())
          if (res.data.success) setMethods(res.data.data)
      } catch (error) { toast.error("Failed to load payment methods") }
      finally { setLoading(false) }
  }

  useEffect(() => { fetchMethods() }, [])

  // Handle Toggle Switch
  const toggleStatus = (index: number) => {
      const updated = [...methods]
      updated[index].is_active = updated[index].is_active === 1 ? 0 : 1
      setMethods(updated)
  }

  // Save to Backend
  const handleSaveAll = async () => {
      setIsSaving(true)
      try {
          await axios.post(`/settings/payment-methods`, { payment_methods: methods }, getAuthHeaders())
          toast.success("Payment configurations saved successfully!")
      } catch (error) { toast.error("Failed to save changes") }
      finally { setIsSaving(false) }
  }

  // Modal Actions
  const openEditModal = (index: number) => {
      setEditingIndex(index)
      setEditForm(methods[index])
      setIsModalOpen(true)
  }

  const handleModalSave = (e: React.FormEvent) => {
      e.preventDefault()
      const updated = [...methods]
      if (editingIndex !== null) {
          updated[editingIndex] = editForm
      } else {
          updated.push({ ...editForm, id: editForm.name.toLowerCase().replace(/\s+/g, '_') })
      }
      setMethods(updated)
      setIsModalOpen(false)
  }

  const getIcon = (type: string) => {
      switch(type) {
          case 'cash': return <Banknote className="text-emerald-600" size={24} />
          case 'mobile': return <Smartphone className="text-pink-600" size={24} />
          case 'bank': return <Building className="text-blue-600" size={24} />
          case 'card': return <CreditCard className="text-purple-600" size={24} />
          default: return <Wallet className="text-slate-600" size={24} />
      }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/*   Top Header (Same professional style) */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
              <Wallet size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Payment Methods</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Enable and configure how your business receives payments.</p>
          </div>
        </div>
        <Button onClick={() => { setEditingIndex(null); setEditForm({ id: "", name: "", type: "bank", is_active: 1, details: "" }); setIsModalOpen(true); }} className="bg-sky-600 hover:bg-sky-700 text-white font-bold h-11 px-6 rounded-xl shadow-md transition-all active:scale-95">
            <Plus className="h-5 w-5 mr-2"/> Add Custom Method
        </Button>
      </div>

      {loading ? <div className="h-64 flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div> : (
          <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {methods.map((method, index) => (
                      <div key={index} className={`bg-white border rounded-2xl p-5 shadow-sm transition-all flex items-start gap-4 ${method.is_active ? 'border-sky-200 ring-1 ring-sky-50' : 'border-slate-200 opacity-75'}`}>
                          <div className={`p-3 rounded-xl flex-shrink-0 ${method.is_active ? 'bg-slate-50' : 'bg-slate-100 grayscale'}`}>
                              {getIcon(method.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start">
                                  <h3 className="text-lg font-black text-slate-800 truncate pr-2">{method.name}</h3>
                                  
                                  {/*  Smart Toggle Switch */}
                                  <button onClick={() => toggleStatus(index)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none flex-shrink-0 mt-1 ${method.is_active ? 'bg-sky-500' : 'bg-slate-300'}`}>
                                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${method.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                  </button>
                              </div>
                              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1 mb-2">{method.type} Payment</p>
                              {method.details && (
                                  <p className="text-sm text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 whitespace-pre-wrap leading-relaxed mt-2 line-clamp-2">
                                      {method.details}
                                  </p>
                              )}
                              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                                  <Button variant="ghost" size="sm" onClick={() => openEditModal(index)} className="h-8 text-sky-600 hover:bg-sky-50 hover:text-sky-700 font-bold px-3">
                                      <Edit className="h-3.5 w-3.5 mr-1.5"/> Configure
                                  </Button>
                              </div>
                          </div>
                      </div>
                  ))}
              </div>

              {/* Sticky Action Footer */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center sticky bottom-6 z-10">
                  <p className="text-sm text-slate-500 font-medium pl-2">Don't forget to save your configuration changes.</p>
                  <Button onClick={handleSaveAll} disabled={isSaving} className="h-11 px-8 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-lg transition-all active:scale-95">
                      {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Configurations
                  </Button>
              </div>
          </div>
      )}

      {/* ================= EDIT MODAL ================= */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px] bg-white p-0 border-0 shadow-2xl rounded-2xl overflow-hidden">
          <DialogHeader className="p-6 bg-slate-800 border-b border-slate-700">
            <DialogTitle className="text-xl font-black text-white">{editingIndex !== null ? 'Configure Payment Method' : 'Add New Method'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleModalSave} className="p-6 space-y-5">
              <div className="space-y-1.5">
                  <Label className="font-bold text-slate-600">Method Name *</Label>
                  <Input required value={editForm.name} onChange={e=>setEditForm({...editForm, name: e.target.value})} className="h-11 bg-slate-50 font-bold text-slate-800" placeholder="e.g. City Bank" />
              </div>
              <div className="space-y-1.5">
                  <Label className="font-bold text-slate-600">Payment Type *</Label>
                  <select required value={editForm.type} onChange={e=>setEditForm({...editForm, type: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none cursor-pointer">
                      <option value="cash">Cash / Counter</option>
                      <option value="mobile">Mobile Banking (bKash/Nagad)</option>
                      <option value="bank">Bank Transfer</option>
                      <option value="card">Credit / Debit Card</option>
                  </select>
              </div>
              <div className="space-y-1.5">
                  <Label className="font-bold text-slate-600">Details / Instructions</Label>
                  <textarea 
                      value={editForm.details} 
                      onChange={e=>setEditForm({...editForm, details: e.target.value})} 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-sky-500 min-h-[100px] resize-none" 
                      placeholder="Enter account number, merchant info, or payment instructions for cashier..."
                  ></textarea>
              </div>
              <div className="pt-2 flex gap-3">
                  <Button type="button" variant="outline" onClick={()=>setIsModalOpen(false)} className="flex-1 h-11 font-bold rounded-xl border-slate-200">Cancel</Button>
                  <Button type="submit" className="flex-1 h-11 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl">Done</Button>
              </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}