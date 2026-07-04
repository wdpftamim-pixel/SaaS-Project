import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Loader2, CreditCard, Search, CheckCircle2, XCircle, AlertCircle, ChevronLeft, ChevronRight, Check, X, Settings, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function BillingPayments() {
  const [billings, setBillings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  //  Payment Methods Modal States
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false)
  const [paymentAccounts, setPaymentAccounts] = useState<any[]>([])
  const [newAccount, setNewAccount] = useState({ name: "", details: "" })
  const [isSubmittingAccount, setIsSubmittingAccount] = useState(false)

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchBillings = async (page: number) => {
    setLoading(true)
    try {
      const res = await axios.get(`saas/billing?page=${page}`, getAuthHeaders())
      if (res.data.success) {
        setBillings(res.data.data)
        setCurrentPage(res.data.pagination.current_page)
        setTotalPages(res.data.pagination.last_page)
      }
    } catch (error) {
      toast.error("Failed to load billing records")
    } finally {
      setLoading(false)
    }
  }

  //  Fetch Admin Accounts
  const fetchPaymentAccounts = async () => {
    try {
      const res = await axios.get(`saas/payment-methods`, getAuthHeaders())
      if (res.data.success) setPaymentAccounts(res.data.data)
    } catch (error) {
      toast.error("Failed to load payment accounts")
    }
  }

  useEffect(() => {
    fetchBillings(currentPage)
    fetchPaymentAccounts()
  }, [currentPage])

  //  Save New Account
  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    if(!newAccount.name || !newAccount.details) return toast.error("Fill all fields")
    setIsSubmittingAccount(true)
    try {
      const res = await axios.post(`saas/payment-methods`, newAccount, getAuthHeaders())
      if(res.data.success) {
        toast.success(res.data.message)
        setNewAccount({ name: "", details: "" })
        fetchPaymentAccounts()
      }
    } catch (error) {
      toast.error("Failed to save account")
    } finally {
      setIsSubmittingAccount(false)
    }
  }

  //  Delete Account
  const handleDeleteAccount = async (id: number) => {
    if(!window.confirm("Delete this account?")) return;
    try {
      const res = await axios.delete(`saas/payment-methods/${id}`, getAuthHeaders())
      if(res.data.success) {
        toast.success(res.data.message)
        fetchPaymentAccounts()
      }
    } catch (error) {
      toast.error("Failed to delete account")
    }
  }

  const handlePaymentAction = async (id: number, status: 'Approved' | 'Rejected') => {
    const isConfirmed = window.confirm(`Are you sure you want to mark this payment as ${status}?`);
    if (!isConfirmed) return;

    try {
      const res = await axios.patch(`saas/billing/${id}/status`, { status }, getAuthHeaders())
      if (res.data.success) {
        toast.success(res.data.message)
        fetchBillings(currentPage)
      }
    } catch (error) {
      toast.error("Failed to update payment status")
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'approved':
        return <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border border-emerald-200 w-fit"><CheckCircle2 size={12}/> {status}</span>
      case 'pending':
        return <span className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border border-amber-200 w-fit"><AlertCircle size={12}/> Pending</span>
      case 'expired':
      case 'rejected':
      case 'cancelled':
        return <span className="flex items-center gap-1 bg-rose-50 text-rose-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border border-rose-200 w-fit"><XCircle size={12}/> {status}</span>
      default:
        return <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider w-fit">{status}</span>
    }
  }

  const filteredBillings = billings.filter(b => 
    b.tenant_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.transaction_id.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading && billings.length === 0) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 relative">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
            <CreditCard size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Billing & Payments</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Track tenant subscriptions, verify payments, and manage revenue.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input 
              placeholder="Search tenant or Txn ID..." 
              className="pl-9 h-11 bg-slate-50 border-slate-200 rounded-xl focus-visible:ring-sky-500" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {/*  Setup Accounts Button */}
          <Button 
            onClick={() => setIsAccountModalOpen(true)}
            className="h-11 bg-slate-800 hover:bg-slate-900 text-white rounded-xl shadow-sm flex items-center gap-2 px-4"
          >
            <Settings size={18} /> <span className="hidden sm:inline">Setup Accounts</span>
          </Button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-6 py-4">Tenant / Business</th>
                <th className="px-6 py-4">Plan Details</th>
                <th className="px-6 py-4">Payment Info</th>
                <th className="px-6 py-4">Cycle / Period</th>
                <th className="px-6 py-4 text-center">Status / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBillings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-medium">No billing records found.</td>
                </tr>
              ) : (
                filteredBillings.map((billing) => (
                  <tr key={billing.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800 text-base">{billing.tenant_name}</div>
                      <div className="text-[11px] text-slate-500 mt-1 font-medium">Requested: {billing.created_at}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                        {billing.plan_name}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-sky-600 text-base">৳ {Number(billing.amount_paid).toLocaleString('en-IN')}</div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase mt-1">
                        {billing.payment_method} &bull; <span className="text-slate-700">TrxID: {billing.transaction_id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium text-xs">
                      <div className="flex flex-col gap-1">
                        <span><span className="text-slate-400">Start:</span> {billing.starts_at}</span>
                        <span><span className="text-slate-400">End:</span> {billing.ends_at}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-center gap-2">
                        {getStatusBadge(billing.status)}
                        
                        {billing.status === 'Pending' && (
                          <div className="flex gap-2 mt-1">
                            <button 
                              onClick={() => handlePaymentAction(billing.id, 'Approved')}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white p-1.5 rounded-md transition-colors"
                              title="Approve Payment"
                            >
                              <Check size={14} strokeWidth={3} />
                            </button>
                            <button 
                              onClick={() => handlePaymentAction(billing.id, 'Rejected')}
                              className="bg-rose-500 hover:bg-rose-600 text-white p-1.5 rounded-md transition-colors"
                              title="Reject Payment"
                            >
                              <X size={14} strokeWidth={3} />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 p-4 bg-slate-50/50">
            <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors shadow-sm"><ChevronLeft size={16} /> Previous</button>
            <span className="text-sm font-bold text-slate-500">Page <span className="text-slate-800">{currentPage}</span> of {totalPages}</span>
            <button onClick={() => setCurrentPage(prev => Math.max(prev + 1, totalPages))} disabled={currentPage === totalPages} className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors shadow-sm">Next <ChevronRight size={16} /></button>
          </div>
        )}
      </div>

      {/*  ACCOUNTS SETUP MODAL */}
      {isAccountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50 shrink-0">
              <h3 className="font-black text-lg text-slate-800">Manage Payment Accounts</h3>
              <button onClick={() => setIsAccountModalOpen(false)} className="text-slate-400 hover:text-rose-500 transition-colors p-1"><X size={20}/></button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar">
              
              {/* Add New Account Form */}
              <form onSubmit={handleSaveAccount} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6 space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Add New Account</h4>
                <div className="grid grid-cols-2 gap-3">
                  <Input 
                    placeholder="Method (e.g. bKash, DBBL)" 
                    className="h-10 bg-white border-slate-200 text-sm"
                    value={newAccount.name}
                    onChange={e => setNewAccount({...newAccount, name: e.target.value})}
                  />
                  <Input 
                    placeholder="Details / Ac. Number" 
                    className="h-10 bg-white border-slate-200 text-sm"
                    value={newAccount.details}
                    onChange={e => setNewAccount({...newAccount, details: e.target.value})}
                  />
                </div>
                <Button type="submit" disabled={isSubmittingAccount} className="w-full h-10 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl text-sm">
                  {isSubmittingAccount ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Account"}
                </Button>
              </form>

              {/* List of Accounts */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Active Accounts</h4>
                {paymentAccounts.length === 0 && <p className="text-sm text-slate-500 italic text-center py-4 border border-dashed rounded-xl">No accounts configured yet.</p>}
                {paymentAccounts.map((acc) => (
                  <div key={acc.id} className="flex items-center justify-between p-3 border border-slate-200 rounded-xl hover:border-slate-300 transition-colors">
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{acc.name}</p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">{acc.details}</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteAccount(acc.id)}
                      className="p-2 text-rose-400 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-colors"
                      title="Delete Account"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}