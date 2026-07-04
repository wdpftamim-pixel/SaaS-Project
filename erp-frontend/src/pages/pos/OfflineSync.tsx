import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { WifiOff, RefreshCw, Trash2, CheckCircle2, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function OfflineSync() {
  const [offlineSales, setOfflineSales] = useState<any[]>([])
  const [isSyncing, setIsSyncing] = useState(false)

  // Load offline sales from LocalStorage
  useEffect(() => {
    const loadOfflineSales = () => {
      const storedSales = JSON.parse(localStorage.getItem('offline_sales') || '[]')
      setOfflineSales(storedSales)
    }
    loadOfflineSales()
  }, [])

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  // Sync all offline sales to backend
  const handleSyncAll = async () => {
    if (offlineSales.length === 0) return toast.info("No offline sales to sync.")
    if (!navigator.onLine) return toast.error("You are still offline! Please connect to internet.")

    setIsSyncing(true)
    let successCount = 0
    let failCount = 0
    // Copy the array so we can safely modify it
    const remainingSales = [...offlineSales]

    for (let i = 0; i < offlineSales.length; i++) {
      const sale = offlineSales[i]
      try {
        // Send to backend (backend will ignore the extra offline_id and saved_at fields)
        await axios.post(`/sales`, sale, getAuthHeaders())
        successCount++
        // Remove from local list if successful
        remainingSales.shift() 
      } catch (error: any) {
        failCount++
        console.error("Failed to sync sale:", sale, error)
        // If there's an auth or validation error, it will skip and keep it in the list
      }
    }

    // Update LocalStorage with remaining (failed) items
    localStorage.setItem('offline_sales', JSON.stringify(remainingSales))
    setOfflineSales(remainingSales)
    setIsSyncing(false)

    if (successCount > 0) toast.success(`${successCount} sales synced successfully!`)
    if (failCount > 0) toast.error(`${failCount} sales failed to sync. Ensure Cash Register is open.`)
  }

  // Remove a specific wrong offline sale
  const removeOfflineSale = (id: string) => {
    if (!confirm("Are you sure? This will permanently delete this offline sale record!")) return
    const updatedSales = offlineSales.filter(s => s.offline_id !== id)
    localStorage.setItem('offline_sales', JSON.stringify(updatedSales))
    setOfflineSales(updatedSales)
    toast.success("Offline sale removed.")
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
            <WifiOff size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">Offline Sales Sync</h2>
            <p className="text-sm font-semibold text-slate-500">Sales made without internet are stored here. Sync them when online.</p>
          </div>
        </div>
        <Button 
          onClick={handleSyncAll} 
          disabled={isSyncing || offlineSales.length === 0} 
          className="h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md shadow-emerald-200 transition-all active:scale-95"
        >
          {isSyncing ? <RefreshCw className="mr-2 h-5 w-5 animate-spin" /> : <CheckCircle2 className="mr-2 h-5 w-5" />}
          {isSyncing ? "Syncing..." : "Sync All Now"}
        </Button>
      </div>

      {/* Offline Sales Table */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-extrabold text-slate-600 pl-6 py-4">Saved At</TableHead>
              <TableHead className="font-extrabold text-slate-600">Customer</TableHead>
              <TableHead className="font-extrabold text-slate-600 text-center">Items</TableHead>
              <TableHead className="font-extrabold text-slate-600 text-right">Amount</TableHead>
              <TableHead className="font-extrabold text-slate-600 text-right pr-6">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {offlineSales.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-64 text-center">
                  <CheckCircle2 size={48} className="mx-auto text-emerald-400 mb-3" />
                  <p className="text-slate-500 font-bold text-lg">All caught up!</p>
                  <p className="text-slate-400 text-sm">There are no offline sales pending to be synced.</p>
                </TableCell>
              </TableRow>
            ) : (
              offlineSales.map((sale) => (
                <TableRow key={sale.offline_id} className="hover:bg-slate-50 border-b border-slate-50 last:border-0">
                  <TableCell className="pl-6 py-4">
                    <div className="flex items-center gap-2 font-bold text-slate-700">
                      <Clock size={16} className="text-slate-400"/>
                      {new Date(sale.saved_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-slate-600">
                    {sale.customer_id ? `Customer ID: ${sale.customer_id}` : <span className="bg-slate-100 text-slate-500 px-2 py-1 rounded-md text-xs">Walk-in Guest</span>}
                  </TableCell>
                  <TableCell className="text-center font-bold text-indigo-600">
                    <span className="bg-indigo-50 px-3 py-1 rounded-lg">{sale.items.length} items</span>
                  </TableCell>
                  <TableCell className="text-right font-black text-slate-800 text-lg">
                    ৳ {Number(sale.total_amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <Button variant="ghost" onClick={() => removeOfflineSale(sale.offline_id)} className="text-rose-500 hover:bg-rose-50 hover:text-rose-700 rounded-lg transition-all">
                      <Trash2 size={18} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}