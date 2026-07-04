import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Loader2, Globe, Save, Clock, CalendarDays, Languages } from "lucide-react"

export default function LocalizationSettings() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({
      language: "en",
      timezone: "Asia/Dhaka",
      date_format: "Y-m-d",
      time_format: "12h"
  })

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  useEffect(() => {
      axios.get(`/settings/localization`, getAuthHeaders())
          .then(res => { 
              if(res.data.data) {
                  setFormData(res.data.data)
                  localStorage.setItem("app_language", res.data.data.language)
                  localStorage.setItem("app_timezone", res.data.data.timezone)
                  localStorage.setItem("app_date_format", res.data.data.date_format)
                  localStorage.setItem("app_time_format", res.data.data.time_format)
              } 
          })
          .catch(() => toast.error("Failed to load localization settings"))
          .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSaving(true)
      try {
          const res = await axios.post(`/settings/localization`, formData, getAuthHeaders())
          if (res.data.success) {
              toast.success(res.data.message)
            
              localStorage.setItem("app_language", formData.language)
              localStorage.setItem("app_timezone", formData.timezone)
              localStorage.setItem("app_date_format", formData.date_format)
              localStorage.setItem("app_time_format", formData.time_format)

             
              setTimeout(() => {
                  window.location.reload();
              }, 1000);
          }
      } catch (error) { toast.error("Failed to save localization settings") }
      finally { setIsSaving(false) }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
              <Globe size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Language & Timezone</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Configure system-wide language, date, and time formats.</p>
          </div>
        </div>
      </div>

      {/* Main Form Area */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Language Settings */}
              <div>
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                      <Languages size={18} className="text-sky-600" />
                      <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">System Language</h3>
                  </div>
                  <div className="space-y-2 max-w-md">
                      <Label className="font-bold text-slate-600">Default Language *</Label>
                      <select required value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none cursor-pointer">
                          <option value="en">English (US)</option>
                          <option value="bn">Bengali (বাংলা)</option>
                          <option value="es">Spanish (Español)</option>
                          <option value="ar">Arabic (العربية)</option>
                      </select>
                      <p className="text-xs text-slate-400 mt-1">This language will be used across the POS and Admin dashboard.</p>
                  </div>
              </div>

              {/* Date & Time Settings */}
              <div>
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                      <Clock size={18} className="text-sky-600" />
                      <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Date & Time Formats</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600">Timezone *</Label>
                          <select required value={formData.timezone} onChange={e => setFormData({...formData, timezone: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none cursor-pointer">
                              <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
                              <option value="UTC">UTC (Standard)</option>
                              <option value="America/New_York">America/New York (EST)</option>
                              <option value="Europe/London">Europe/London (GMT)</option>
                          </select>
                      </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600 flex items-center gap-2"><CalendarDays size={16} /> Date Format *</Label>
                          <select required value={formData.date_format} onChange={e => setFormData({...formData, date_format: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none cursor-pointer">
                              <option value="Y-m-d">YYYY-MM-DD (2026-04-29)</option>
                              <option value="d/m/Y">DD/MM/YYYY (29/04/2026)</option>
                              <option value="m/d/Y">MM/DD/YYYY (04/29/2026)</option>
                              <option value="d M, Y">DD Mon, YYYY (29 Apr, 2026)</option>
                          </select>
                      </div>
                      
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600 flex items-center gap-2"><Clock size={16} /> Time Format *</Label>
                          <select required value={formData.time_format} onChange={e => setFormData({...formData, time_format: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none cursor-pointer">
                              <option value="12h">12-Hour Format (03:30 PM)</option>
                              <option value="24h">24-Hour Format (15:30)</option>
                          </select>
                      </div>
                  </div>
              </div>

              {/* Submit Button */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                  <Button type="submit" disabled={isSaving} className="h-12 px-8 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-lg transition-all active:scale-95 text-base">
                      {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Localization Settings
                  </Button>
              </div>
          </form>
      </div>
    </div>
  )
}