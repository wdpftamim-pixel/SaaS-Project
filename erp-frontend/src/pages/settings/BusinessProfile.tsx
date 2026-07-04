import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Building2, Save, MapPin, Phone, Mail, Globe, DollarSign, Camera, Briefcase } from "lucide-react"

export default function BusinessProfile() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState<any>({
      company_name: "", phone: "", email: "", address: "", currency: "BDT", timezone: "Asia/Dhaka"
  })

  //   Image Upload States
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const currencies = [
      { code: "BDT", name: "Bangladeshi Taka (৳)" },
      { code: "USD", name: "US Dollar ($)" },
      { code: "EUR", name: "Euro (€)" },
      { code: "GBP", name: "British Pound (£)" },
      { code: "INR", name: "Indian Rupee (₹)" },
  ]

  const timezones = [
      "Asia/Dhaka", "Asia/Kolkata", "Asia/Karachi", "Asia/Dubai", "Asia/Riyadh", 
      "Asia/Singapore", "Asia/Tokyo", "Europe/London", "America/New_York", "UTC"
  ]

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  useEffect(() => {
     axios.get(`/settings/profile`, getAuthHeaders())
    .then(res => { 
        if(res.data.data) {
            setFormData(res.data.data)
            
            // Load existing logo if available
            if(res.data.data.logo) {
                //  Local Storage 
                const tenantId = localStorage.getItem('tenant_id');
                
                //  Tenant ID Base URL 
                const baseUrl = tenantId 
                    ? `http://${tenantId}.erp-backend.test` 
                    : `http://erp-backend.test`; //  SaaS Admin 
                
                setLogoPreview(`${baseUrl}${res.data.data.logo}`);
            }
        }
    })
          .catch(() => toast.error("Failed to load profile data"))
          .finally(() => setLoading(false))
  }, [])

  //   Handle Image Selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0]
          setLogoFile(file)
          setLogoPreview(URL.createObjectURL(file)) // Local Preview
      }
  }

  //   Use FormData for File Upload
  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSaving(true)
      try {
          const submitData = new FormData()
          Object.entries(formData).forEach(([key, value]) => {
              if (key !== 'logo') submitData.append(key, value as string)
          })
          
          if (logoFile) {
              submitData.append("logo", logoFile)
          }

          const res = await axios.post(`/settings/profile`, submitData, {
              headers: { 
                  ...getAuthHeaders().headers, 
                  "Content-Type": "multipart/form-data" 
              }
          })
          if (res.data.success) toast.success(res.data.message)
      } catch (error) { toast.error("Failed to save profile") }
      finally { setIsSaving(false) }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-indigo-600" /></div>

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      <div className="flex items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-2xl text-white shadow-lg shadow-indigo-200">
            <Building2 size={28} strokeWidth={2} />
        </div>
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Business Profile</h2>
          <p className="text-sm text-slate-500 font-medium mt-1">Manage your company's core identity, branding, and regional settings.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="h-32 bg-gradient-to-r from-indigo-100 via-purple-50 to-sky-100"></div>
              <div className="px-8 pb-8">
                  <div className="relative flex justify-between items-end -mt-12 mb-6">
                      
                      {/*   Clickable Logo Upload UI */}
                      <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                          <input 
                              type="file" 
                              className="hidden" 
                              accept="image/png, image/jpeg, image/jpg, image/webp" 
                              ref={fileInputRef} 
                              onChange={handleImageChange} 
                          />
                          <div className="w-24 h-24  rounded-2xl border-4 border-white shadow-md flex items-center justify-center overflow-hidden bg-slate-50">
                              {logoPreview ? (
                                  <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
                              ) : (
                                  <Briefcase size={40} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
                              )}
                          </div>
                          <button type="button" className="absolute bottom-[-8px] right-[-8px] bg-indigo-600 text-white p-2 rounded-full shadow-lg hover:bg-indigo-700 transition-colors">
                              <Camera size={14} />
                          </button>
                      </div>

                      <div className="text-right">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tenant ID</p>
                          <p className="text-sm font-black text-slate-700">SHOP-001</p>
                      </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                      {/* Left Column: Core Info */}
                      <div className="space-y-5">
                          <div className="flex items-center gap-2 border-b border-slate-100 pb-2 mb-4">
                              <Building2 size={16} className="text-indigo-500" />
                              <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Core Information</h3>
                          </div>
                          
                          <div className="space-y-1.5">
                              <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Company Name *</Label>
                              <Input required value={formData.company_name} onChange={e => setFormData({...formData, company_name: e.target.value})} className="h-11 bg-slate-50 border-slate-200 font-bold text-slate-800 focus-visible:ring-indigo-500 rounded-xl" placeholder="e.g. ABC Corporation Ltd." />
                          </div>

                          <div className="space-y-1.5">
                              <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Contact Number</Label>
                              <div className="relative">
                                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                  <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="pl-10 h-11 bg-slate-50 border-slate-200 font-medium rounded-xl" placeholder="+880 1..." />
                              </div>
                          </div>

                          <div className="space-y-1.5">
                              <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Official Email</Label>
                              <div className="relative">
                                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                  <Input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="pl-10 h-11 bg-slate-50 border-slate-200 font-medium rounded-xl" placeholder="contact@company.com" />
                              </div>
                          </div>
                      </div>

                      {/* Right Column: Region & Address */}
                      <div className="space-y-5">
                          <div className="flex items-center gap-2 border-b border-slate-100 pb-2 mb-4">
                              <Globe size={16} className="text-indigo-500" />
                              <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Regional & Location</h3>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><DollarSign size={14}/> Currency *</Label>
                                  <select required value={formData.currency} onChange={e => setFormData({...formData, currency: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer">
                                      {currencies.map(c => <option key={c.code} value={c.code}>{c.code} - {c.name}</option>)}
                                  </select>
                              </div>
                              <div className="space-y-1.5">
                                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><Globe size={14}/> Timezone *</Label>
                                  <select required value={formData.timezone} onChange={e => setFormData({...formData, timezone: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:border-indigo-500 cursor-pointer">
                                      {timezones.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                                  </select>
                              </div>
                          </div>

                          <div className="space-y-1.5">
                              <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5"><MapPin size={14}/> Registered Address</Label>
                              <textarea 
                                  value={formData.address} 
                                  onChange={e => setFormData({...formData, address: e.target.value})} 
                                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-indigo-500 min-h-[105px] resize-none" 
                                  placeholder="Enter full corporate address here..."
                              ></textarea>
                          </div>
                      </div>
                  </div>
              </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center sticky bottom-6 z-10">
              <p className="text-xs text-slate-500 font-medium pl-2">Last updated: Just now</p>
              <div className="flex gap-3">
                  <Button type="button" variant="outline" className="h-11 px-6 font-bold rounded-xl border-slate-300 text-slate-600 hover:bg-slate-50">Discard</Button>
                  <Button type="submit" disabled={isSaving} className="h-11 px-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md transition-all active:scale-95">
                      {isSaving ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />} Save Changes
                  </Button>
              </div>
          </div>
      </form>
    </div>
  )
}