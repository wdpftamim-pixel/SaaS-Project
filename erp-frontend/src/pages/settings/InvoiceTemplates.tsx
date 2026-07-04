import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, FileText, Palette, Save, CheckCircle2, Building2 } from "lucide-react"

export default function InvoiceTemplates() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  // 1. State for Invoice Settings
  const [formData, setFormData] = useState({
      invoice_prefix: "INV-",
      invoice_template: "standard",
      invoice_footer: "Thank you for your business!",
      show_tax_summary: 1,
      show_watermark: 0
  })

  // 2. State for Business Profile Data (Dynamic Preview)
  const [profileData, setProfileData] = useState<any>({})

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  useEffect(() => {
      // 3. Fetching BOTH Invoice Settings and Business Profile simultaneously
      Promise.all([
          axios.get(`/settings/invoice-templates`, getAuthHeaders()),
          axios.get(`/settings/profile`, getAuthHeaders()) // Fetch profile
      ])
      .then(([invoiceRes, profileRes]) => {
          if (invoiceRes.data.data) setFormData(invoiceRes.data.data)
          if (profileRes.data.data) setProfileData(profileRes.data.data)
      })
      .catch(() => toast.error("Failed to load settings data"))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSaving(true)
      try {
          const res = await axios.post(`/settings/invoice-templates`, formData, getAuthHeaders())
          if (res.data.success) toast.success(res.data.message)
      } catch (error) { toast.error("Failed to save template settings") }
      finally { setIsSaving(false) }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>
  const tenantId = localStorage.getItem('tenant_id');
  const baseUrl = tenantId ? `http://${tenantId}.erp-backend.test` : 'http://erp-backend.test';
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
              <FileText size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Invoice Templates</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Customize your invoice appearance, prefixes, and footer notes.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Settings Form */}
          <div className="lg:col-span-5 space-y-6">
              <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 flex flex-col h-full">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-6">
                      <Palette size={18} className="text-sky-600" />
                      <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Design & Format</h3>
                  </div>

                  <div className="space-y-6 flex-1">
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600">Invoice Prefix *</Label>
                          <Input required value={formData.invoice_prefix} onChange={e => setFormData({...formData, invoice_prefix: e.target.value})} className="h-11 bg-slate-50 font-bold text-slate-800" placeholder="e.g. INV-" />
                          <p className="text-xs text-slate-400 font-medium">Next invoice will be: <span className="text-slate-700 font-bold">{formData.invoice_prefix}2026-0001</span></p>
                      </div>

                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600">Template Style *</Label>
                          <div className="grid grid-cols-2 gap-3">
                              {['standard', 'minimal'].map(style => (
                                  <div 
                                      key={style} 
                                      onClick={() => setFormData({...formData, invoice_template: style})}
                                      className={`border-2 p-3 rounded-xl cursor-pointer flex items-center justify-between transition-all ${formData.invoice_template === style ? 'border-sky-500 bg-sky-50/50' : 'border-slate-100 hover:border-slate-200'}`}
                                  >
                                      <span className="font-bold text-sm text-slate-700 capitalize">{style}</span>
                                      {formData.invoice_template === style && <CheckCircle2 size={16} className="text-sky-600" />}
                                  </div>
                              ))}
                          </div>
                      </div>

                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600">Footer Text / Terms</Label>
                          <textarea 
                              value={formData.invoice_footer} 
                              onChange={e => setFormData({...formData, invoice_footer: e.target.value})} 
                              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-sky-500 min-h-[90px] resize-none" 
                              placeholder="Thank you for shopping with us..."
                          ></textarea>
                      </div>

                      <div className="space-y-3 pt-2">
                          <Label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                              <input type="checkbox" checked={formData.show_tax_summary === 1} onChange={e => setFormData({...formData, show_tax_summary: e.target.checked?1:0})} className="w-4.5 h-4.5 text-sky-600 rounded border-slate-300" />
                              <span className="text-sm font-semibold text-slate-700">Show Tax/VAT Summary</span>
                          </Label>
                          <Label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                              <input type="checkbox" checked={formData.show_watermark === 1} onChange={e => setFormData({...formData, show_watermark: e.target.checked?1:0})} className="w-4.5 h-4.5 text-sky-600 rounded border-slate-300" />
                              <span className="text-sm font-semibold text-slate-700">Show "PAID" Watermark</span>
                          </Label>
                      </div>
                  </div>

                  <div className="mt-8 pt-5 border-t border-slate-100">
                      <Button type="submit" disabled={isSaving} className="w-full h-12 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-lg transition-all active:scale-95 text-base">
                          {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Template Settings
                      </Button>
                  </div>
              </form>
          </div>

          {/* Right Column: Live Preview */}
          <div className="lg:col-span-7 bg-slate-100 rounded-3xl p-6 md:p-10 flex items-center justify-center border border-slate-200 shadow-inner overflow-hidden relative">
              
              <div className={`bg-white w-full max-w-md mx-auto shadow-2xl relative transition-all duration-500 ${formData.invoice_template === 'minimal' ? 'rounded-md p-8 border-t-8 border-slate-800' : 'rounded-sm p-10 border border-slate-200'}`}>
                  
                  {/* Watermark Preview */}
                  {formData.show_watermark === 1 && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] rotate-[-30deg]">
                          <span className="text-8xl font-black">PAID</span>
                      </div>
                  )}

                  {/* Header (Dynamic Profile Injection) */}
                  <div className={`flex justify-between items-start border-b ${formData.invoice_template === 'minimal' ? 'border-slate-100 pb-6 mb-6' : 'border-slate-200 pb-4 mb-4'}`}>
                      <div>
                          {/* 4. Display Actual Logo if exists, else Icon */}
                         <div className="flex items-center gap-2 mb-1">
                                {profileData?.logo ? (
                                    <img src={`${baseUrl}${profileData.logo}`} alt="Logo" className="h-8 object-contain" />
                                ) : (
                                    <Building2 size={24} className="text-slate-400" />
                                )}

                                {/* 5. Display Actual Company Name */}
                                <h1 className="text-xl font-black text-slate-800 tracking-tight">
                                    {profileData?.company_name || 'YOUR COMPANY'}
                                </h1>
                            </div>
                          
                          {/* 6. Display Actual Registered Address */}
                          <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">
                              {profileData?.address || '123 Business Avenue, City'}
                          </p>
                      </div>
                      <div className="text-right">
                          <h2 className="text-2xl font-black text-slate-200 uppercase tracking-widest">Invoice</h2>
                          <p className="text-xs font-bold text-slate-700 mt-1">{formData.invoice_prefix}2026-0001</p>
                          <p className="text-[10px] text-slate-500">Date: {new Date().toLocaleDateString()}</p>
                      </div>
                  </div>

                  {/* Table */}
                  <div className="mb-6">
                      <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2 mb-2">
                          <span>Description</span>
                          <span>Amount</span>
                      </div>
                      <div className="flex justify-between text-sm font-semibold text-slate-700 py-1.5">
                          <span>Premium Wireless Mouse</span>
                          <span>$45.00</span>
                      </div>
                      <div className="flex justify-between text-sm font-semibold text-slate-700 py-1.5">
                          <span>Mechanical Keyboard</span>
                          <span>$120.00</span>
                      </div>
                  </div>

                  {/* Totals */}
                  <div className="border-t border-slate-100 pt-3 space-y-1.5">
                      <div className="flex justify-end gap-8 text-xs font-medium text-slate-500">
                          <span>Subtotal</span><span>$165.00</span>
                      </div>
                      {formData.show_tax_summary === 1 && (
                          <div className="flex justify-end gap-8 text-xs font-medium text-slate-500">
                              <span>VAT (15%)</span><span>$24.75</span>
                          </div>
                      )}
                      <div className="flex justify-end gap-8 text-sm font-black text-slate-800 pt-2 border-t border-slate-100 mt-2">
                          <span>Total</span><span>${formData.show_tax_summary === 1 ? '189.75' : '165.00'}</span>
                      </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-12 text-center">
                      <p className="text-[11px] font-medium text-slate-500 whitespace-pre-wrap">{formData.invoice_footer || 'Thank you!'}</p>
                  </div>

              </div>
          </div>
      </div>
    </div>
  )
}