import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, CreditCard, CheckCircle2, Zap, CalendarDays, Wallet, X, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function SubscriptionBilling() {
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // States for Data
  const [currentPlan, setCurrentPlan] = useState<any>(null)
  const [availablePlans, setAvailablePlans] = useState<any[]>([])
  const [billingHistory, setBillingHistory] = useState<any[]>([])
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]) // Admin's bKash/Nagad accounts

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<any>(null)
  const [paymentData, setPaymentData] = useState({
    method_id: "",
    sender_number: "",
    trx_id: ""
  })

  // Token and Tenant ID
  const token = localStorage.getItem("auth_token")

  // Fetch Real Data from API
  const fetchBillingData = async () => {
    setLoading(true)
    try {
      const res = await axios.get('/billing', {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      if (res.data.success) {
        setCurrentPlan(res.data.current_plan)
        setAvailablePlans(res.data.available_plans)
        setBillingHistory(res.data.billing_history)
        setPaymentMethods(res.data.payment_methods) 
      }
    } catch (error) {
      toast.error("Failed to load billing data from server.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBillingData()
  }, [])

  // Open Payment Modal
  const handleUpgradeClick = (plan: any) => {
    setSelectedPlan(plan)
    setIsModalOpen(true)
    setPaymentData({ method_id: "", sender_number: "", trx_id: "" })
  }

  // Submit Payment Proof to Backend
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!paymentData.method_id || !paymentData.sender_number || !paymentData.trx_id) {
      toast.error("Please fill in all payment details.")
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        plan_id: selectedPlan.id,
        ...paymentData
      }

      const res = await axios.post('/billing/pay', payload, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (res.data.success) {
        toast.success("Payment proof submitted successfully! Waiting for admin approval.")
        setIsModalOpen(false)
        fetchBillingData() // Refresh history
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || "Payment submission failed."
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-[#054451]" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 relative">
      
      {/* Header */}
      <div className="flex items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
          <CreditCard size={28} strokeWidth={2.5} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Subscription & Billing</h2>
          <p className="text-sm text-slate-500 font-medium mt-0.5">Manage your current plan, view billing history, and upgrade.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Current Plan & Billing History */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Current Plan Card */}
          {currentPlan && (
            <div className="bg-[#054451] rounded-3xl shadow-lg p-6 sm:p-8 text-white relative overflow-hidden">
              <div className="absolute -right-10 -top-10 opacity-10"><Zap size={200} /></div>
              
              <div className="relative z-10 flex flex-col sm:flex-row justify-between sm:items-center gap-6">
                <div>
                  <p className="text-sky-200 font-bold tracking-wider text-xs uppercase mb-1">Current Subscription</p>
                  <h3 className="text-3xl font-black text-white mb-2">{currentPlan.name}</h3>
                  <div className="flex flex-wrap items-center gap-4 mt-4">
                    <span className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg text-sm font-medium">
                      <Wallet size={16} className="text-sky-300"/> ৳{currentPlan.price} / month
                    </span>
                    <span className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg text-sm font-medium">
                      <CalendarDays size={16} className="text-sky-300"/> Expires: {currentPlan.expires_at}
                    </span>
                  </div>
                </div>
                
                <div className="text-left sm:text-right">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
                    <CheckCircle2 size={14}/> {currentPlan.status}
                  </span>
                  <p className="text-sky-100 text-sm font-medium max-w-[200px] sm:ml-auto">
                    Your plan automatically renews on the expiry date.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Billing History Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-black text-slate-800 mb-4">Billing History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Trx / Inv ID</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {billingHistory.length === 0 && <tr><td colSpan={5} className="text-center py-4 text-slate-500">No payment history found.</td></tr>}
                  {billingHistory.map((invoice, index) => (
                    <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-4 font-bold text-slate-700">#{invoice.id}</td>
                      <td className="px-4 py-4 text-slate-600 font-medium">{invoice.date}</td>
                      <td className="px-4 py-4 text-slate-800 font-bold">৳{invoice.amount}</td>
                      <td className="px-4 py-4 text-slate-500 font-medium uppercase text-xs">{invoice.method}</td>
                      <td className="px-4 py-4">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                          invoice.status === 'Paid' || invoice.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                          invoice.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                          'bg-rose-50 text-rose-600 border-rose-200'
                        }`}>
                          {invoice.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Available Plans to Upgrade */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-lg font-black text-slate-800 ml-2">Upgrade Plan</h3>
          
          <div className="space-y-4">
            {availablePlans.map((plan) => (
              <div key={plan.id} className={`bg-white rounded-2xl border-2 p-5 shadow-sm transition-all ${plan.is_current ? "border-[#054451]/20 bg-[#054451]/5" : "border-slate-200 hover:border-[#054451]/30"}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-black text-slate-800 text-lg">{plan.name}</h4>
                    <div className="text-[#054451] font-black text-xl mt-1">৳{plan.price} <span className="text-sm font-medium text-slate-500">/mo</span></div>
                  </div>
                  {plan.is_current && <span className="bg-[#054451] text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Current</span>}
                </div>

                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-600 font-medium">
                      <CheckCircle2 size={16} className="text-[#054451] shrink-0 mt-0.5"/>
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button 
                  onClick={() => handleUpgradeClick(plan)}
                  disabled={plan.is_current}
                  className={`w-full h-11 font-bold rounded-xl ${plan.is_current ? "bg-slate-100 text-slate-400 hover:bg-slate-100" : "bg-[#054451] hover:bg-[#04333d] text-white shadow-md"}`}
                >
                  {plan.is_current ? "Active Plan" : "Upgrade Now"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/*  PAYMENT MODAL */}
      {isModalOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="font-black text-lg text-slate-800">Complete Payment</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-rose-500 transition-colors p-1"><X size={20}/></button>
            </div>
            
            <form onSubmit={handlePaymentSubmit} className="p-6 space-y-5">
              
              <div className="bg-sky-50 text-sky-800 p-4 rounded-xl border border-sky-100 flex items-start gap-3">
                <Info className="shrink-0 mt-0.5 text-sky-500" size={18} />
                <div className="text-sm font-medium">
                  You are upgrading to <strong className="font-black">{selectedPlan.name}</strong>. 
                  Please send <strong className="font-black">৳{selectedPlan.price}</strong> to one of the accounts below.
                </div>
              </div>

              {/* 1. Select Payment Method */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Select Payment Method *</label>
                <select 
                  className="w-full h-11 bg-slate-50 border border-slate-200 rounded-xl px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#054451] font-medium"
                  value={paymentData.method_id}
                  onChange={(e) => setPaymentData({...paymentData, method_id: e.target.value})}
                  required
                >
                  <option value="">-- Select an option --</option>
                  {paymentMethods.map(method => (
                    <option key={method.id} value={method.name}>{method.name}</option>
                  ))}
                </select>
              </div>

              {/* Show Admin's Account Info Dynamically */}
              {paymentData.method_id && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Send Money To:</p>
                  <p className="text-base font-black text-[#054451]">
                    {paymentMethods.find(m => m.name === paymentData.method_id)?.details}
                  </p>
                </div>
              )}

              {/* 2. Sender Account Number */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Your Account / Phone Number *</label>
                <Input 
                  placeholder="e.g., 017XXXXX..." 
                  className="bg-slate-50 h-11 border-slate-200"
                  value={paymentData.sender_number}
                  onChange={e => setPaymentData({...paymentData, sender_number: e.target.value})}
                  required
                />
              </div>

              {/* 3. Transaction ID */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-700">Transaction ID (TrxID) *</label>
                <Input 
                  placeholder="Enter TrxID after sending money" 
                  className="bg-slate-50 h-11 border-slate-200 uppercase"
                  value={paymentData.trx_id}
                  onChange={e => setPaymentData({...paymentData, trx_id: e.target.value.toUpperCase()})}
                  required
                />
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full h-12 bg-[#054451] hover:bg-[#04333d] text-white font-bold rounded-xl text-base mt-2">
                {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Verify & Submit Payment"}
              </Button>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}