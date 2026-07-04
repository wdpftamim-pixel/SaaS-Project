import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Loader2, AlertTriangle, AlertOctagon, RefreshCw, ShoppingCart } from "lucide-react"
import { useNavigate } from "react-router-dom" // <-- NEW IMPORT

export default function LowStockAlerts() {
  const navigate = useNavigate() // <-- HOOK INITIALIZED
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchLowStock = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`/inventory/low-stock`, getAuthHeaders())
      if (res.data.success) {
        setItems(res.data.data)
      }
    } catch (error) {
      toast.error("Failed to load low stock alerts")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLowStock()
  }, [])

  // Local search filtering
  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    (item.sku && item.sku.toLowerCase().includes(search.toLowerCase()))
  )

  // Determine exactly how critical the stock is
  const getStockBadge = (stock: number, alert: number) => {
    if (stock <= 0) {
        return <span className="bg-rose-100 text-rose-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 w-fit"><AlertOctagon size={14}/> Out of Stock</span>
    }
    if (stock <= alert / 2) {
        return <span className="bg-orange-100 text-orange-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 w-fit"><AlertTriangle size={14}/> Critically Low</span>
    }
    return <span className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 w-fit"><AlertTriangle size={14}/> Low Stock</span>
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Low Stock Alerts
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Products that need to be restocked immediately.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input 
              type="text" 
              placeholder="Filter by name or SKU..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" 
            />
          </div>
          <Button variant="outline" onClick={fetchLowStock} className="h-11 px-4 rounded-xl bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table>
            <TableHeader className="bg-white/40 border-b border-slate-200">
              <TableRow>
                <TableHead className="font-bold pl-6 py-4">PRODUCT / VARIANT</TableHead>
                <TableHead className="font-bold">CATEGORY</TableHead>
                <TableHead className="font-bold text-center">CURRENT STOCK</TableHead>
                <TableHead className="font-bold">STATUS</TableHead>
                <TableHead className="text-right font-bold pr-6">ACTION</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( 
                <TableRow><TableCell colSpan={5} className="text-center h-64"><Loader2 className="mx-auto h-8 w-8 animate-spin text-rose-500 mb-2" /> <span className="text-slate-500 font-medium">Checking inventory...</span></TableCell></TableRow>
              ) : filteredItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-64">
                    <div className="flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-3">
                            <span className="text-green-500 text-2xl">🎉</span>
                        </div>
                        <p className="text-slate-800 font-bold text-lg">Inventory is healthy!</p>
                        <p className="text-slate-500 text-sm mt-1">No products are currently low on stock.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredItems.map((item) => (
                  <TableRow key={item.id} className="border-b border-slate-50 hover:bg-rose-50/30 transition-colors">
                    <TableCell className="pl-6 py-4">
                      <p className="font-bold text-slate-800">{item.name}</p>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">SKU: {item.sku || 'N/A'} • <span className="uppercase">{item.type}</span></p>
                    </TableCell>
                    <TableCell>
                      <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-semibold">{item.category}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className="text-lg font-extrabold text-slate-800">{item.stock_qty} <span className="text-sm font-medium text-slate-500">{item.unit}</span></span>
                        <span className="text-[10px] text-slate-400 font-semibold">Alert at: {item.alert_qty}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStockBadge(item.stock_qty, item.alert_qty)}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      {/* ACTION ADDED HERE */}
                      <Button onClick={() => navigate('/purchase/create')} size="sm" className="h-9 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold shadow-sm">
                        <ShoppingCart className="mr-1.5 h-3.5 w-3.5" /> Order More
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}