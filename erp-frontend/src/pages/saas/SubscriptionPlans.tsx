import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, Plus, Edit, Trash2, CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"

export default function SubscriptionPlans() {
  const [plans, setPlans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal States
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  
  // Form Data
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    max_products: "",
    max_users: "",
    max_branches: "",
    can_use_api: false,
    is_active: true
  })

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  //  FETCH PLANS (Leading slash removed)
  const fetchPlans = async () => {
    setLoading(true)
    try {
      const res = await axios.get('saas/plans', getAuthHeaders())
      if (res.data.success) {
        setPlans(res.data.data)
      }
    } catch (error) {
      toast.error("Failed to load subscription plans")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPlans() }, [])

  //  OPEN ADD MODAL
  const openAddModal = () => {
    setEditingId(null)
    setFormData({ name: "", price: "", max_products: "", max_users: "", max_branches: "", can_use_api: false, is_active: true })
    setIsDialogOpen(true)
  }

  //  OPEN EDIT MODAL
  const openEditModal = (plan: any) => {
    setEditingId(plan.id)
    setFormData({
      name: plan.name,
      price: plan.price,
      max_products: plan.max_products,
      max_users: plan.max_users,
      max_branches: plan.max_branches,
      can_use_api: plan.can_use_api === 1 || plan.can_use_api === true,
      is_active: plan.is_active === 1 || plan.is_active === true
    })
    setIsDialogOpen(true)
  }

  //  SUBMIT FORM (ADD/EDIT)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      const url = editingId ? `saas/plans/${editingId}` : `saas/plans`
      const method = editingId ? 'put' : 'post'
      
      const res = await axios[method](url, formData, getAuthHeaders())
      
      if (res.data.success) {
        toast.success(res.data.message)
        setIsDialogOpen(false)
        fetchPlans()
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save plan")
    } finally {
      setIsSubmitting(false)
    }
  }

  //  DELETE PLAN
  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this plan?")) return
    
    try {
      const res = await axios.delete(`saas/plans/${id}`, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message)
        fetchPlans()
      }
    } catch (error: any) {
      toast.error("Failed to delete plan")
    }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Subscription Plans</h2>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Manage pricing tiers and limits for your tenants.</p>
        </div>
        <Button onClick={openAddModal} className="h-11 px-6 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-lg">
          <Plus className="h-5 w-5 mr-2" /> Add New Plan
        </Button>
      </div>

      {/* Plans List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.length === 0 ? (
          <div className="col-span-3 text-center py-12 text-slate-500 bg-white rounded-3xl border border-dashed border-slate-200">
            No plans found. Create one to get started.
          </div>
        ) : (
          plans.map(plan => (
            <div key={plan.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 relative flex flex-col">
              {plan.is_active ? (
                <span className="absolute top-4 right-4 bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">Active</span>
              ) : (
                <span className="absolute top-4 right-4 bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider">Draft</span>
              )}
              
              <h3 className="text-xl font-black text-slate-800 mb-2">{plan.name}</h3>
              <div className="text-3xl font-black text-sky-600 mb-6">৳ {Number(plan.price).toLocaleString('en-IN')} <span className="text-sm text-slate-400 font-medium">/mo</span></div>
              
              <div className="space-y-3 flex-1 mb-8">
                <p className="flex justify-between text-sm font-medium border-b border-slate-50 pb-2"><span className="text-slate-500">Max Products:</span> <span className="text-slate-800 font-bold">{plan.max_products === -1 ? 'Unlimited' : plan.max_products}</span></p>
                <p className="flex justify-between text-sm font-medium border-b border-slate-50 pb-2"><span className="text-slate-500">Max Users:</span> <span className="text-slate-800 font-bold">{plan.max_users === -1 ? 'Unlimited' : plan.max_users}</span></p>
                <p className="flex justify-between text-sm font-medium border-b border-slate-50 pb-2"><span className="text-slate-500">Max Branches:</span> <span className="text-slate-800 font-bold">{plan.max_branches === -1 ? 'Unlimited' : plan.max_branches}</span></p>
                <p className="flex justify-between text-sm font-medium pb-2"><span className="text-slate-500">API Access:</span> {plan.can_use_api ? <CheckCircle2 size={16} className="text-emerald-500"/> : <XCircle size={16} className="text-rose-400"/>}</p>
              </div>

              <div className="flex gap-3 mt-auto">
                <Button onClick={() => openEditModal(plan)} variant="outline" className="flex-1 bg-white border-slate-200 text-slate-600 hover:bg-slate-50">
                  <Edit size={16} className="mr-2"/> Edit
                </Button>
                <Button onClick={() => handleDelete(plan.id)} variant="outline" className="flex-1 bg-white border-rose-100 text-rose-600 hover:bg-rose-50">
                  <Trash2 size={16} className="mr-2"/> Delete
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/*  ADD/EDIT MODAL */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl bg-white border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-slate-800">{editingId ? "Edit Subscription Plan" : "Create New Plan"}</DialogTitle>
            <DialogDescription>Define pricing and feature limits for this plan. Use -1 for unlimited.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <Label className="font-bold text-slate-700">Plan Name</Label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Basic Plan" className="h-11 bg-slate-50" />
              </div>

              <div className="col-span-2 space-y-2">
                <Label className="font-bold text-slate-700">Monthly Price (BDT)</Label>
                <Input required type="number" min="0" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} placeholder="0" className="h-11 bg-slate-50" />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700">Max Products</Label>
                <Input required type="number" min="-1" value={formData.max_products} onChange={e => setFormData({...formData, max_products: e.target.value})} placeholder="-1 for unlimited" className="h-11 bg-slate-50" />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700">Max Users</Label>
                <Input required type="number" min="-1" value={formData.max_users} onChange={e => setFormData({...formData, max_users: e.target.value})} placeholder="-1 for unlimited" className="h-11 bg-slate-50" />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700">Max Branches</Label>
                <Input required type="number" min="-1" value={formData.max_branches} onChange={e => setFormData({...formData, max_branches: e.target.value})} placeholder="-1 for unlimited" className="h-11 bg-slate-50" />
              </div>
            </div>

            <div className="flex gap-6 pt-2 pb-4">
              <div className="flex items-center space-x-2">
                <Checkbox id="api_access" checked={formData.can_use_api} onCheckedChange={(checked) => setFormData({...formData, can_use_api: checked === true})} />
                <Label htmlFor="api_access" className="font-medium cursor-pointer text-slate-700">Allow API Access</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="is_active" checked={formData.is_active} onCheckedChange={(checked) => setFormData({...formData, is_active: checked === true})} />
                <Label htmlFor="is_active" className="font-medium cursor-pointer text-slate-700">Active Plan</Label>
              </div>
            </div>

            <Button disabled={isSubmitting} type="submit" className="w-full h-12 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-lg">
              {isSubmitting ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : (editingId ? "Update Plan" : "Create Plan")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}