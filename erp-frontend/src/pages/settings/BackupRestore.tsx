import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, DatabaseBackup, Save, Clock, Mail, Download, HardDriveDownload } from "lucide-react"

export default function BackupRestore() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  
  const [formData, setFormData] = useState({
      auto_backup: 1,
      backup_frequency: "daily",
      notification_email: ""
  })

 
  const [recentBackups, setRecentBackups] = useState<any[]>([])

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchSettings = () => {
      setLoading(true)
      axios.get(`/settings/backup`, getAuthHeaders())
          .then(res => { 
              if(res.data.data) {
                  setFormData({
                      auto_backup: res.data.data.auto_backup,
                      backup_frequency: res.data.data.backup_frequency,
                      notification_email: res.data.data.notification_email
                  })
                  setRecentBackups(res.data.data.recent_backups || [])
              }
          })
          .catch(() => toast.error("Failed to load backup settings"))
          .finally(() => setLoading(false))
  }

  useEffect(() => { fetchSettings() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSaving(true)
      try {
          const res = await axios.post(`/settings/backup`, formData, getAuthHeaders())
          if (res.data.success) toast.success(res.data.message)
      } catch (error) { toast.error("Failed to save backup settings") }
      finally { setIsSaving(false) }
  }

  const handleManualBackup = async () => {
      setIsGenerating(true)
      try {
          const res = await axios.post(`/settings/backup/generate`, {}, getAuthHeaders())
          if (res.data.success) {
              toast.success(res.data.message)
              fetchSettings() 
          }
      } catch (error) { toast.error("Failed to trigger manual backup") }
      finally { setIsGenerating(false) }
  }

  const handleDownload = (fileName: string) => {
    
      axios.get(`/settings/backup/download/${fileName}`, {
          ...getAuthHeaders(),
          responseType: 'blob', // Important for file download
      }).then((response) => {
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', fileName);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      }).catch(() => toast.error("Failed to download backup file"));
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/*   Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
              <DatabaseBackup size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Backup & Restore</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Manage automated database backups and download your data securely.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* ================= LEFT: AUTO-BACKUP SETTINGS ================= */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 h-full">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-6">
                  <Clock size={18} className="text-sky-600" />
                  <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Automated Backup Settings</h3>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                  <Label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                      <input type="checkbox" checked={formData.auto_backup === 1} onChange={e => setFormData({...formData, auto_backup: e.target.checked?1:0})} className="w-5 h-5 text-sky-600 rounded border-slate-300" />
                      <div>
                          <span className="text-sm font-bold text-slate-800 block">Enable Automated Backups</span>
                          <span className="text-xs text-slate-500 font-medium mt-0.5">System will automatically create database snapshots.</span>
                      </div>
                  </Label>
                  
                  <div className={`space-y-6 transition-opacity ${formData.auto_backup === 0 ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600">Backup Frequency *</Label>
                          <select value={formData.backup_frequency} onChange={e => setFormData({...formData, backup_frequency: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none cursor-pointer">
                              <option value="daily">Daily (At 02:00 AM Server Time)</option>
                              <option value="weekly">Weekly (Every Sunday)</option>
                              <option value="monthly">Monthly (1st of every month)</option>
                          </select>
                      </div>
                      
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600 flex items-center gap-2"><Mail size={16} /> Notification Email</Label>
                          <Input type="email" value={formData.notification_email} onChange={e => setFormData({...formData, notification_email: e.target.value})} className="h-11 bg-slate-50" placeholder="admin@yourbusiness.com" />
                      </div>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-100">
                      <Button type="submit" disabled={isSaving} className="w-full h-11 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-lg transition-all active:scale-95 text-base">
                          {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Backup Settings
                      </Button>
                  </div>
              </form>
          </div>

          {/* ================= RIGHT: REAL MANUAL BACKUP & HISTORY ================= */}
          <div className="space-y-6">
              
              <div className="bg-sky-50 border border-sky-100 rounded-3xl p-6 md:p-8 flex flex-col items-center text-center">
                  <div className="bg-white p-4 rounded-full text-sky-600 shadow-sm mb-4">
                      <HardDriveDownload size={32} />
                  </div>
                  <h3 className="font-black text-slate-800 text-lg mb-2">Create Manual Backup</h3>
                  <p className="text-sm text-slate-600 mb-6">Need a backup right now before making major changes? Click below to start the database export.</p>
                  
                  <Button onClick={handleManualBackup} disabled={isGenerating} className="w-full max-w-xs h-12 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black shadow-md transition-all active:scale-95 text-base">
                      {isGenerating ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <DatabaseBackup className="h-5 w-5 mr-2" />} Generate Backup Now
                  </Button>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                      <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Real Backups History</h3>
                      <span className="text-xs font-bold text-sky-600 bg-sky-50 px-2 py-1 rounded-md">Last 30 Days</span>
                  </div>

                  <div className="space-y-3">
                      {recentBackups.length === 0 ? (
                          <div className="text-center py-6 text-slate-500 border border-dashed border-slate-200 rounded-xl">No backups found yet. Click 'Generate' to create one!</div>
                      ) : (
                          recentBackups.map(backup => (
                              <div key={backup.id} className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl hover:border-slate-200 transition-colors">
                                  <div className="overflow-hidden pr-4">
                                      <h4 className="font-bold text-slate-700 text-sm truncate">{backup.name}</h4>
                                      <p className="text-xs text-slate-500 font-medium mt-1">{backup.date} • <span className="text-slate-400">{backup.size}</span></p>
                                  </div>
                                  <Button onClick={() => handleDownload(backup.name)} variant="outline" size="sm" className="shrink-0 text-sky-600 border-sky-200 hover:bg-sky-50 hover:text-sky-700">
                                      <Download size={16} />
                                  </Button>
                              </div>
                          ))
                      )}
                  </div>
              </div>
              
          </div>

      </div>
    </div>
  )
}