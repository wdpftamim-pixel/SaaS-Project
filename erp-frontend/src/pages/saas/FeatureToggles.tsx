import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, ToggleRight, CheckCircle2, ShieldAlert } from "lucide-react"

export default function FeatureToggles() {
  const [plans, setPlans] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchPlans = async () => {
    setLoading(true)
    try {
      const res = await axios.get('saas/plans', getAuthHeaders())
      if (res.data.success) {
        setPlans(res.data.data)
      }
    } catch (error) {
      toast.error("Failed to load feature configurations")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlans()
  }, [])

  //  Helper: Strictly check if a feature is ON (Handles 1, "1", true, "true")
  const isFeatureOn = (val: any) => {
    return val === 1 || val === "1" || val === true || val === "true";
  }

  // Handle Toggle Action
  const handleToggle = async (planId: number, featureKey: string, currentStatus: any) => {
    const currentlyOn = isFeatureOn(currentStatus);
    const newStatus = !currentlyOn; // Reverse the current status
    
    setProcessingId(`${planId}-${featureKey}`);

    try {
      const res = await axios.patch(`saas/plans/${planId}/toggle-feature`, {
        feature: featureKey,
        status: newStatus
      }, getAuthHeaders())

      if (res.data.success) {
        toast.success(res.data.message)
        //  Update React State explicitly
        setPlans(prevPlans => prevPlans.map(p => 
          p.id === planId ? { ...p, [featureKey]: newStatus ? 1 : 0 } : p
        ))
      }
    } catch (error) {
      toast.error("Failed to update feature")
    } finally {
      setProcessingId(null)
    }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
            <ToggleRight size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Feature Toggles</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Enable or disable specific features across different subscription plans.</p>
          </div>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-500 bg-white rounded-3xl border border-dashed border-slate-200">
            No plans found. Please create plans first to manage features.
          </div>
        ) : (
          plans.map(plan => (
            <div key={plan.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="bg-slate-50 p-5 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-lg font-black text-slate-800">{plan.name}</h3>
                <span className="text-sm font-bold text-sky-600">৳{Number(plan.price).toLocaleString('en-IN')}/mo</span>
              </div>
              
              <div className="p-5 flex-1 space-y-5">
                
                {/* Toggle: API Access */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-700 text-sm flex items-center gap-2">
                      <ShieldAlert size={16} className="text-slate-400"/> API Access
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">Allow REST API integrations</p>
                  </div>
                  <ToggleSwitch 
                    isOn={isFeatureOn(plan.can_use_api)} 
                    isLoading={processingId === `${plan.id}-can_use_api`}
                    onToggle={() => handleToggle(plan.id, 'can_use_api', plan.can_use_api)} 
                  />
                </div>

                {/* Toggle: Export Feature */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-700 text-sm flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-slate-400"/> Export to PDF/Excel
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">Enable reports export feature</p>
                  </div>
                  <ToggleSwitch 
                    isOn={isFeatureOn(plan.can_export)} 
                    isLoading={processingId === `${plan.id}-can_export`}
                    onToggle={() => handleToggle(plan.id, 'can_export', plan.can_export)} 
                  />
                </div>

                {/* Toggle: Active Status */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div>
                    <h4 className="font-bold text-slate-700 text-sm">Plan Visibility</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">Show this plan to new tenants</p>
                  </div>
                  <ToggleSwitch 
                    isOn={isFeatureOn(plan.is_active)} 
                    isLoading={processingId === `${plan.id}-is_active`}
                    onToggle={() => handleToggle(plan.id, 'is_active', plan.is_active)} 
                  />
                </div>

              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

//  Reusable React Button Toggle (Replaces problematic HTML checkbox)
function ToggleSwitch({ isOn, isLoading, onToggle }: { isOn: boolean, isLoading: boolean, onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      disabled={isLoading}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-2 ${
        isOn ? 'bg-emerald-500' : 'bg-slate-200'
      } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          isOn ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}