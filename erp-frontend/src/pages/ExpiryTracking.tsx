import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Loader2, Calendar, AlertTriangle, ShieldAlert, CheckCircle2, RefreshCw, Trash2, ChevronLeft, ChevronRight } from "lucide-react"

export default function ExpiryTracking() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Search & Pagination States
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10 // প্রতি পেজে ১০টি করে আইটেম দেখাবে

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchExpiryData = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`/inventory/expiring-soon`, getAuthHeaders())
      if (res.data.success) {
        setItems(res.data.data)
      }
    } catch (error) {
      toast.error("Failed to load expiry data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExpiryData()
  }, [])

  // যখনই সার্চ করবে, তখন পেজ নাম্বার আবার ১ এ চলে আসবে
  useEffect(() => {
    setCurrentPage(1)
  }, [search])

  // ১. প্রথমে সার্চ অনুযায়ী ডেটা ফিল্টার করা
  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    (item.sku && item.sku.toLowerCase().includes(search.toLowerCase()))
  )

  // ২. ফিল্টার করা ডেটা থেকে পেজিনেশনের হিসাব করা
  const totalCount = filteredItems.length
  const lastPage = Math.ceil(totalCount / itemsPerPage) || 1
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  
  // ৩. শুধুমাত্র বর্তমান পেজের ডেটাগুলো বের করা
  const currentItems = filteredItems.slice(indexOfFirstItem, indexOfLastItem)

  // Logic to determine visual warning level based on days left
  const getExpiryBadge = (daysLeft: number) => {
    if (daysLeft < 0) {
        return <span className="bg-red-100 text-red-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 w-fit"><ShieldAlert size={14}/> Expired</span>
    }
    if (daysLeft <= 15) {
        return <span className="bg-orange-100 text-orange-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 w-fit"><AlertTriangle size={14}/> Critical (≤ 15 days)</span>
    }
    if (daysLeft <= 30) {
        return <span className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 w-fit"><Calendar size={14}/> Expiring Soon</span>
    }
    return <span className="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 w-fit"><CheckCircle2 size={14}/> Safe</span>
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Expiry Date Tracking
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Track perishable goods and prevent expired sales.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input 
              type="text" 
              placeholder="Search product..." 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" 
            />
          </div>
          <Button variant="outline" onClick={fetchExpiryData} className="h-11 px-4 rounded-xl bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto min-h-[400px]">
          <Table>
            <TableHeader className="bg-white/40 border-b border-slate-200">
              <TableRow>
                <TableHead className="font-bold pl-6 py-4">PRODUCT DETAILS</TableHead>
                <TableHead className="font-bold">CURRENT STOCK</TableHead>
                <TableHead className="font-bold">EXPIRY DATE</TableHead>
                <TableHead className="font-bold">DAYS LEFT</TableHead>
                <TableHead className="font-bold">STATUS</TableHead>
                <TableHead className="text-right font-bold pr-6">ACTION</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( 
                <TableRow><TableCell colSpan={6} className="text-center h-64"><Loader2 className="mx-auto h-8 w-8 animate-spin text-[#054451] mb-2" /> <span className="text-slate-500 font-medium">Loading expiry data...</span></TableCell></TableRow>
              ) : currentItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-64">
                    <div className="flex flex-col items-center justify-center">
                        <Calendar className="h-12 w-12 text-slate-300 mb-3" />
                        <p className="text-slate-800 font-bold text-lg">No Perishable Items Found</p>
                        <p className="text-slate-500 text-sm mt-1">Try adjusting your search or add products with expiry dates.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                currentItems.map((item) => (
                  <TableRow key={item.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <TableCell className="pl-6 py-4">
                      <p className="font-bold text-slate-800">{item.name}</p>
                      <p className="text-[11px] text-slate-500 font-semibold mt-0.5">SKU: {item.sku || 'N/A'} • {item.category}</p>
                    </TableCell>
                    <TableCell>
                      <span className="font-extrabold text-slate-700">{item.stock_qty} <span className="text-xs font-medium text-slate-500">{item.unit}</span></span>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-slate-800 bg-slate-100 px-3 py-1 rounded-lg">
                        {new Date(item.expiry_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </TableCell>
                    <TableCell>
                      {item.days_left < 0 ? (
                          <span className="font-extrabold text-red-600 text-lg">Expired</span>
                      ) : (
                          <span className="font-extrabold text-slate-800 text-lg">{item.days_left} <span className="text-sm font-medium text-slate-500">Days</span></span>
                      )}
                    </TableCell>
                    <TableCell>
                      {getExpiryBadge(item.days_left)}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button size="icon" variant="ghost" className="h-9 w-9 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg shadow-sm" title="Remove Expired Stock">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Block */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * itemsPerPage, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => setCurrentPage(currentPage + 1)} className="h-9 px-4 rounded-xl bg-white border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}