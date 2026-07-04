import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Mail, MessageSquare, Save, Server, ShieldCheck } from "lucide-react"

export default function CommunicationSettings() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<'email' | 'sms'>('email')
  
  const [formData, setFormData] = useState({
      mail_mailer: "smtp",
      mail_host: "",
      mail_port: "587",
      mail_username: "",
      mail_password: "",
      mail_encryption: "tls",
      mail_from_address: "",
      mail_from_name: "",
      sms_provider: "twilio",
      sms_api_key: "",
      sms_sender_id: ""
  })

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  useEffect(() => {
      axios.get(`/settings/communications`, getAuthHeaders())
          .then(res => { if(res.data.data) setFormData(res.data.data) })
          .catch(() => toast.error("Failed to load communication settings"))
          .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSaving(true)
      try {
          const res = await axios.post(`/settings/communications`, formData, getAuthHeaders())
          if (res.data.success) toast.success(res.data.message)
      } catch (error) { toast.error("Failed to save communication settings") }
      finally { setIsSaving(false) }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/*   Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
              <Mail size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Email & SMS Settings</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Configure SMTP and SMS gateways for system notifications.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
          
          {/*   Left Sidebar Tabs */}
          <div className="lg:w-64 shrink-0 space-y-2">
              <button 
                  onClick={() => setActiveTab('email')}
                  className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold transition-all ${activeTab === 'email' ? 'bg-sky-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
              >
                  <Server size={20} />
                  SMTP (Email) Settings
              </button>
              <button 
                  onClick={() => setActiveTab('sms')}
                  className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold transition-all ${activeTab === 'sms' ? 'bg-sky-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
              >
                  <MessageSquare size={20} />
                  SMS Gateway
              </button>
          </div>

          {/*   Right Content Area */}
          <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
              <form onSubmit={handleSubmit} className="flex flex-col h-full">
                  
                  {/* ====== EMAIL SETTINGS TAB ====== */}
                  {activeTab === 'email' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                          <div className="border-b border-slate-100 pb-4 mb-2">
                              <h3 className="font-black text-slate-800 text-lg">SMTP Configuration</h3>
                              <p className="text-sm text-slate-500">Enter your mail server credentials to send invoices and alerts.</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">Mail Host *</Label>
                                  <Input required value={formData.mail_host} onChange={e => setFormData({...formData, mail_host: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="smtp.gmail.com" />
                              </div>
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">Mail Port *</Label>
                                  <Input required value={formData.mail_port} onChange={e => setFormData({...formData, mail_port: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="587 or 465" />
                              </div>
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">SMTP Username *</Label>
                                  <Input required value={formData.mail_username} onChange={e => setFormData({...formData, mail_username: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="youremail@example.com" />
                              </div>
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">SMTP Password *</Label>
                                  <Input type="password" required value={formData.mail_password} onChange={e => setFormData({...formData, mail_password: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="••••••••" />
                              </div>
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">Encryption</Label>
                                  <select value={formData.mail_encryption} onChange={e => setFormData({...formData, mail_encryption: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium outline-none">
                                      <option value="tls">TLS</option>
                                      <option value="ssl">SSL</option>
                                  </select>
                              </div>
                          </div>

                          <div className="border-t border-slate-100 pt-6 mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">From Address *</Label>
                                  <Input required type="email" value={formData.mail_from_address} onChange={e => setFormData({...formData, mail_from_address: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="noreply@yourcompany.com" />
                              </div>
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">From Name *</Label>
                                  <Input required value={formData.mail_from_name} onChange={e => setFormData({...formData, mail_from_name: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="Company ERP System" />
                              </div>
                          </div>
                      </div>
                  )}

                  {/* ====== SMS SETTINGS TAB ====== */}
                  {activeTab === 'sms' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                          <div className="border-b border-slate-100 pb-4 mb-2">
                              <h3 className="font-black text-slate-800 text-lg">SMS Gateway Configuration</h3>
                              <p className="text-sm text-slate-500">Configure API details to send SMS notifications to customers.</p>
                          </div>

                          <div className="space-y-6">
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">SMS Provider</Label>
                                  <select value={formData.sms_provider} onChange={e => setFormData({...formData, sms_provider: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none">
                                      <option value="twilio">Twilio</option>
                                      <option value="vonage">Vonage (Nexmo)</option>
                                      <option value="local_bd">Local BD Provider (BulkSMS/SSLWireless)</option>
                                  </select>
                              </div>
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">API Key / Auth Token</Label>
                                  <Input value={formData.sms_api_key} onChange={e => setFormData({...formData, sms_api_key: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="Enter API Key provided by SMS gateway" />
                              </div>
                              <div className="space-y-2">
                                  <Label className="font-bold text-slate-600">Sender ID / Phone Number</Label>
                                  <Input value={formData.sms_sender_id} onChange={e => setFormData({...formData, sms_sender_id: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="e.g. YOUR_BRAND or +1234567890" />
                              </div>
                          </div>
                          
                          <div className="bg-sky-50 border border-sky-100 rounded-xl p-4 flex items-start gap-3 mt-4">
                              <ShieldCheck className="text-sky-600 shrink-0 mt-0.5" size={20} />
                              <p className="text-sm text-sky-800 font-medium">Make sure your server IP is whitelisted in your SMS provider's dashboard to ensure successful message delivery.</p>
                          </div>
                      </div>
                  )}

                  {/*   Submit Button */}
                  <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                      <Button type="submit" disabled={isSaving} className="h-12 px-8 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-lg transition-all active:scale-95 text-base">
                          {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Communications
                      </Button>
                  </div>
              </form>
          </div>

      </div>
    </div>
  )
}