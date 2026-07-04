import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, Megaphone, Plus, Trash2, Info, AlertTriangle, BellRing, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function SystemAnnouncements() {
  const [announcements, setAnnouncements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({ title: "", message: "", type: "info" })

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchAnnouncements = async () => {
    setLoading(true)
    try {
      const res = await axios.get('saas/announcements', getAuthHeaders())
      if (res.data.success) {
        setAnnouncements(res.data.data)
      }
    } catch (error) {
      toast.error("Failed to load announcements")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAnnouncements() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const res = await axios.post('saas/announcements', formData, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message)
        setIsModalOpen(false)
        setFormData({ title: "", message: "", type: "info" })
        fetchAnnouncements()
      }
    } catch (error) {
      toast.error("Failed to publish announcement")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if(!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      const res = await axios.delete(`saas/announcements/${id}`, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message)
        fetchAnnouncements()
      }
    } catch (error) {
      toast.error("Failed to delete")
    }
  }

  // Helper for icons and colors
  const getTypeStyles = (type: string) => {
    switch(type) {
      case 'warning': return { icon: <AlertTriangle size={20}/>, bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' }
      case 'update': return { icon: <BellRing size={20}/>, bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200' }
      default: return { icon: <Info size={20}/>, bg: 'bg-sky-50', text: 'text-sky-600', border: 'border-sky-200' }
    }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 relative">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-600 border border-indigo-100 shadow-inner">
            <Megaphone size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">System Announcements</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Broadcast updates and notices to all your tenants.</p>
          </div>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg font-bold">
          <Plus className="mr-2 h-5 w-5" /> Publish New
        </Button>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {announcements.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-white rounded-3xl border border-dashed border-slate-200 font-medium">
            No announcements broadcasted yet.
          </div>
        ) : (
          announcements.map(item => {
            const styles = getTypeStyles(item.type);
            return (
              <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-5 group">
                <div className={`p-3 rounded-xl border ${styles.bg} ${styles.text} ${styles.border}`}>
                  {styles.icon}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-black text-slate-800">{item.title}</h3>
                  <p className="text-slate-600 mt-1 text-sm leading-relaxed">{item.message}</p>
                  <div className="text-xs font-bold text-slate-400 mt-3 uppercase tracking-wide">
                    Published: {new Date(item.created_at).toLocaleString('en-GB')}
                  </div>
                </div>
                <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                  <Trash2 size={20} />
                </button>
              </div>
            )
          })
        )}
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-black text-slate-800">Publish Announcement</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-rose-500"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Notice Title</label>
                <Input required placeholder="e.g. Scheduled Server Maintenance" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="bg-slate-50 h-11" />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Message</label>
                <textarea required placeholder="Write your announcement here..." rows={4} value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500" />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Announcement Type</label>
                <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                  <option value="info">Information (Blue)</option>
                  <option value="update">Feature Update (Green)</option>
                  <option value="warning">Warning / Maintenance (Orange)</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl font-bold border-slate-200 text-slate-600">Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold w-32">
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Publish Now"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}