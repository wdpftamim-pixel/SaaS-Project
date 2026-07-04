import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Code2, Webhook, KeyRound, Copy, Trash2, Plus, AlertTriangle, CheckCircle2, Save, ChevronLeft, ChevronRight } from "lucide-react"

export default function ApiWebhooks() {
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  
  // Data States
  const [tokens, setTokens] = useState<any[]>([])
  const [webhookData, setWebhookData] = useState({ webhook_url: "", webhook_secret: "" })
  
  // New Token State
  const [newTokenName, setNewTokenName] = useState("")
  const [generatedToken, setGeneratedToken] = useState<string | null>(null)

  //  Pagination States
  const [currentPage, setCurrentPage] = useState(1)
  const tokensPerPage = 5

  const getAuthHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` } })

  const fetchSettings = () => {
      setLoading(true)
      axios.get(`settings/api-webhooks`, getAuthHeaders())
          .then(res => {
              if (res.data.data) {
                  setTokens(res.data.data.tokens || [])
                  setWebhookData({
                      webhook_url: res.data.data.webhook_url || "",
                      webhook_secret: res.data.data.webhook_secret || ""
                  })
              }
          })
          .catch(() => toast.error("Failed to load API settings"))
          .finally(() => setLoading(false))
  }

  useEffect(() => { fetchSettings() }, [])

  // Generate Token
  const handleGenerateToken = async (e: React.FormEvent) => {
      e.preventDefault()
      if (!newTokenName.trim()) return toast.error("Token name is required")
      
      setIsGenerating(true)
      try {
          const res = await axios.post(`settings/api-tokens`, { name: newTokenName }, getAuthHeaders())
          if (res.data.success) {
              setGeneratedToken(res.data.token)
              setNewTokenName("")
              fetchSettings() // Refresh token list
              toast.success("New API Key generated!")
          }
      } catch (error) { toast.error("Failed to generate token") }
      finally { setIsGenerating(false) }
  }
 // Revoke Token
  const handleRevokeToken = async (id: number) => {
      if (!confirm("Are you sure you want to revoke this API Key? Any application using it will lose access immediately.")) return
      try {
          const res = await axios.delete(`settings/api-tokens/${id}`, getAuthHeaders())
          if (res.data.success) {
              const updatedTokens = tokens.filter(t => t.id !== id);
              setTokens(updatedTokens);
              
              const totalPagesAfterDelete = Math.ceil(updatedTokens.length / tokensPerPage);
              if (currentPage > totalPagesAfterDelete && totalPagesAfterDelete > 0) {
                  setCurrentPage(totalPagesAfterDelete);
              }
              
              toast.success("Token revoked successfully")
          }
      } catch (error) { toast.error("Failed to revoke token") }
  }

  // Save Webhooks
  const handleSaveWebhooks = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsSaving(true)
      try {
          const res = await axios.post(`settings/webhooks`, webhookData, getAuthHeaders())
          if (res.data.success) toast.success(res.data.message)
      } catch (error) { toast.error("Failed to save webhook settings") }
      finally { setIsSaving(false) }
  }
  const copyToClipboard = (text: string) => {
      navigator.clipboard.writeText(text)
      toast.success("Copied to clipboard!")
  }

  //  Pagination Logic
  const indexOfLastToken = currentPage * tokensPerPage;
  const indexOfFirstToken = indexOfLastToken - tokensPerPage;
  const currentTokens = tokens.slice(indexOfFirstToken, indexOfLastToken);
  const totalPages = Math.ceil(tokens.length / tokensPerPage);

  if (loading) return <div className="h-[80vh] flex justify-center items-center"><Loader2 className="animate-spin h-10 w-10 text-sky-600" /></div>

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-sky-50 p-4 rounded-2xl text-sky-600 border border-sky-100 shadow-inner">
              <Code2 size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">API & Webhooks</h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Manage API keys and external integrations for your tenant.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* ================= LEFT: API KEYS ================= */}
          <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-6">
                      <KeyRound size={18} className="text-sky-600" />
                      <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">REST API Keys</h3>
                  </div>

                  {/* Show newly generated token clearly */}
                  {generatedToken && (
                      <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-5 animate-in fade-in slide-in-from-top-2">
                          <div className="flex items-center gap-2 text-emerald-800 font-bold mb-2">
                              <CheckCircle2 size={18} />
                              Please copy your new API Key!
                          </div>
                          <p className="text-sm text-emerald-600 mb-3">You won't be able to see it again after you leave this page.</p>
                          <div className="flex items-center gap-2">
                              <code className="flex-1 bg-white border border-emerald-200 p-2.5 rounded-lg text-sm text-slate-800 break-all select-all font-mono">
                                  {generatedToken}
                              </code>
                              <Button onClick={() => copyToClipboard(generatedToken)} variant="outline" className="shrink-0 bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-100">
                                  <Copy size={16} />
                              </Button>
                          </div>
                          <Button onClick={() => setGeneratedToken(null)} variant="ghost" className="w-full mt-3 text-emerald-700 hover:bg-emerald-100/50">I have copied it safely</Button>
                      </div>
                  )}

                  <form onSubmit={handleGenerateToken} className="flex items-end gap-3 mb-8">
                      <div className="flex-1 space-y-2">
                          <Label className="font-bold text-slate-600">Create New Token</Label>
                          <Input required value={newTokenName} onChange={e => setNewTokenName(e.target.value)} className="h-11 bg-slate-50" placeholder="e.g. WooCommerce Store" />
                      </div>
                      <Button type="submit" disabled={isGenerating} className="h-11 px-6 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold shadow-md">
                          {isGenerating ? <Loader2 className="animate-spin h-5 w-5" /> : <Plus className="h-5 w-5 mr-1" />} Generate
                      </Button>
                  </form>

                  <div className="space-y-3">
                      <Label className="font-bold text-slate-600 mb-2 block">Active API Keys ({tokens.length})</Label>
                      
                      {/*  Render Paginated Tokens */}
                      <div className="min-h-[350px] space-y-3">
                          {tokens.length === 0 ? (
                              <div className="text-center py-8 text-slate-500 border border-dashed border-slate-200 rounded-xl">No active API keys found.</div>
                          ) : (
                              currentTokens.map(token => (
                                  <div key={token.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl group hover:border-sky-200 transition-colors">
                                      <div>
                                          <h4 className="font-bold text-slate-800">{token.name}</h4>
                                          <p className="text-xs text-slate-500 mt-0.5">
                                              Created: {new Date(token.created_at).toLocaleDateString()}
                                          </p>
                                      </div>
                                      <Button onClick={() => handleRevokeToken(token.id)} variant="ghost" size="sm" className="text-red-500 hover:bg-red-50 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <Trash2 size={16} />
                                      </Button>
                                  </div>
                              ))
                          )}
                      </div>

                      {/*  Pagination Controls */}
                      {totalPages > 1 && (
                          <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                              <p className="text-xs text-slate-500 font-medium">
                                  Showing {indexOfFirstToken + 1} to {Math.min(indexOfLastToken, tokens.length)} of {tokens.length}
                              </p>
                              <div className="flex gap-2">
                                  <Button 
                                      variant="outline" 
                                      size="sm" 
                                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                      disabled={currentPage === 1}
                                      className="h-8 px-2"
                                  >
                                      <ChevronLeft size={16} />
                                  </Button>
                                  <div className="flex items-center justify-center min-w-[2rem] text-sm font-bold text-slate-700">
                                      {currentPage} / {totalPages}
                                  </div>
                                  <Button 
                                      variant="outline" 
                                      size="sm" 
                                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                      disabled={currentPage === totalPages}
                                      className="h-8 px-2"
                                  >
                                      <ChevronRight size={16} />
                                  </Button>
                              </div>
                          </div>
                      )}
                  </div>
              </div>
          </div>

          {/* ================= RIGHT: WEBHOOKS ================= */}
          <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-6">
                      <Webhook size={18} className="text-sky-600" />
                      <h3 className="font-black text-slate-800 uppercase tracking-widest text-sm">Webhook Endpoints</h3>
                  </div>

                  <div className="mb-6 bg-amber-50 border border-amber-200 p-4 rounded-xl flex gap-3 text-amber-800">
                      <AlertTriangle size={20} className="shrink-0 mt-0.5" />
                      <p className="text-sm">Webhooks allow external services to be notified when certain events happen (like a new sale or stock update).</p>
                  </div>

                  <form onSubmit={handleSaveWebhooks} className="space-y-6">
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600">Payload URL</Label>
                          <Input value={webhookData.webhook_url} onChange={e => setWebhookData({...webhookData, webhook_url: e.target.value})} className="h-11 bg-slate-50 font-mono text-sm" placeholder="https://yourwebsite.com/webhook-receiver" />
                      </div>
                      
                      <div className="space-y-2">
                          <Label className="font-bold text-slate-600">Webhook Secret (Optional)</Label>
                          <Input value={webhookData.webhook_secret} onChange={e => setWebhookData({...webhookData, webhook_secret: e.target.value})} className="h-11 bg-slate-50 font-mono text-sm" placeholder="Enter a random secret key for validation" />
                          <p className="text-xs text-slate-400">Used to create a hash signature with each payload so your server can verify the request.</p>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex justify-end">
                          <Button type="submit" disabled={isSaving} className="h-11 px-8 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-lg transition-all active:scale-95">
                              {isSaving ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Save className="h-5 w-5 mr-2" />} Save Webhook
                          </Button>
                      </div>
                  </form>
              </div>
          </div>

      </div>
    </div>
  )
}