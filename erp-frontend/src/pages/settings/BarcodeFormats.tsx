import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Barcode, Save, Settings2, Printer } from "lucide-react"

export default function BarcodeFormats() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({
      barcode_type: "CODE128",
      label_width: "40",
      label_height: "20",
      show_business_name: 1,
      show_product_name: 1,
      show_price: 1
  })

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  useEffect(() => {
      axios.get(`/settings/barcode-formats`, getAuthHeaders())
          .then(res => { if(res.data.data) setFormData(res.data.data) })
          .catch(() => toast.error("Failed to load barcode settings"))
          .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSaving(true)
      try {
          const res = await axios.post(`/settings/barcode-formats`, formData, getAuthHeaders())
          if (res.data.success) toast.success(res.data.message)
      } catch (error) { toast.error("Failed to save barcode settings") }
      finally { setIsSaving(false) }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/*   Top Header (Consistent with previous modules) */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
              <Barcode size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Barcode Formats</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Configure default barcode generation standard and printing layouts.</p>
          </div>
        </div>
      </div>

      {/*   Main Form Area */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Type Settings */}
              <div>
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                      <Settings2 size={18} className="text-sky-600" />
                      <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Encoding Standard</h3>
                  </div>
                  <div className="space-y-2 max-w-md">
                      <Label className="font-bold text-slate-600">Default Barcode Type *</Label>
                      <select required value={formData.barcode_type} onChange={e => setFormData({...formData, barcode_type: e.target.value})} className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none cursor-pointer">
                          <option value="CODE128">Code 128 (Standard - Letters & Numbers)</option>
                          <option value="EAN13">EAN-13 (Retail Standard - 13 Digits)</option>
                          <option value="UPCA">UPC-A (North American Standard)</option>
                      </select>
                      <p className="text-xs text-slate-400 mt-1">This format will be used to automatically generate barcodes for new products.</p>
                  </div>
              </div>

              {/* Layout Settings */}
              <div>
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                      <Printer size={18} className="text-sky-600" />
                      <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Label Print Defaults</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600">Label Width (mm) *</Label>
                          <Input required type="number" value={formData.label_width} onChange={e => setFormData({...formData, label_width: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="40" />
                      </div>
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600">Label Height (mm) *</Label>
                          <Input required type="number" value={formData.label_height} onChange={e => setFormData({...formData, label_height: e.target.value})} className="h-11 bg-slate-50 font-medium" placeholder="20" />
                      </div>
                  </div>

                  {/* Toggle Switches (Consistent with Invoice Templates) */}
                  <div className="space-y-3">
                      <Label className="flex items-center gap-3 cursor-pointer p-3.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                          <input type="checkbox" checked={formData.show_business_name === 1} onChange={e => setFormData({...formData, show_business_name: e.target.checked?1:0})} className="w-4.5 h-4.5 text-sky-600 rounded border-slate-300" />
                          <span className="text-sm font-semibold text-slate-700">Print Business Name on Label</span>
                      </Label>
                      <Label className="flex items-center gap-3 cursor-pointer p-3.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                          <input type="checkbox" checked={formData.show_product_name === 1} onChange={e => setFormData({...formData, show_product_name: e.target.checked?1:0})} className="w-4.5 h-4.5 text-sky-600 rounded border-slate-300" />
                          <span className="text-sm font-semibold text-slate-700">Print Product Name on Label</span>
                      </Label>
                      <Label className="flex items-center gap-3 cursor-pointer p-3.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                          <input type="checkbox" checked={formData.show_price === 1} onChange={e => setFormData({...formData, show_price: e.target.checked?1:0})} className="w-4.5 h-4.5 text-sky-600 rounded border-slate-300" />
                          <span className="text-sm font-semibold text-slate-700">Print Selling Price on Label</span>
                      </Label>
                  </div>
              </div>

              {/* Submit Button */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                  <Button type="submit" disabled={isSaving} className="h-12 px-8 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-lg transition-all active:scale-95 text-base">
                      {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Barcode Formats
                  </Button>
              </div>
          </form>
      </div>
    </div>
  )
}