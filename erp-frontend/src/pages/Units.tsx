import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus, Trash2, Edit, Search, Loader2, ChevronLeft, ChevronRight, Scale } from "lucide-react"

export default function Units() {
  const [units, setUnits] = useState<any[]>([])
  const [allUnits, setAllUnits] = useState<any[]>([]) // For base unit dropdown
  const [loading, setLoading] = useState(true)
  
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  
  // Form States
  const [name, setName] = useState("")
  const [shortName, setShortName] = useState("")
  const [baseUnitId, setBaseUnitId] = useState<number | "">("")
  const [conversionFactor, setConversionFactor] = useState<number | "">("")
  const [isSaving, setIsSaving] = useState(false)

  const getAuthHeaders = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      Accept: "application/json"
    }
  })

  // Fetch paginated data for table
  const fetchUnits = async (page = 1, searchQuery = search) => {
    try {
      const res = await axios.get(`/units?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setUnits(res.data.units.data)
        setCurrentPage(res.data.units.current_page)
        setLastPage(res.data.units.last_page)
        setTotalCount(res.data.units.total)
      }
    } catch (error) {
      toast.error("Failed to load units")
    } finally {
      setLoading(false)
    }
  }

  // Fetch all units for dropdown selection
  const fetchAllUnitsDropdown = async () => {
    try {
      const res = await axios.get(`/units?all=true`, getAuthHeaders())
      if (res.data.success) {
        setAllUnits(res.data.data)
      }
    } catch (error) {
      console.error("Could not fetch base units dropdown data")
    }
  }

  // Initial Load
  useEffect(() => {
    fetchUnits(1, "")
    fetchAllUnitsDropdown()
  }, [])

  // Background Load on Search
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { 
      fetchUnits(1, search) 
    }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const handleSaveUnit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const payload = {
      name,
      short_name: shortName,
      base_unit_id: baseUnitId || null,
      conversion_factor: conversionFactor || 1,
    }

    try {
      if (editId) {
        await axios.put(`/units/${editId}`, payload, getAuthHeaders())
        toast.success("Unit updated successfully!")
      } else {
        await axios.post("/units", payload, getAuthHeaders())
        toast.success("Unit created successfully!")
      }
      setIsDialogOpen(false)
      fetchUnits(currentPage, search)
      fetchAllUnitsDropdown() // Refresh dropdown options silently
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || "Failed to save unit"
      toast.error(errorMsg)
    } finally {
      setIsSaving(false)
    }
  }

  const openAddDialog = () => {
    setEditId(null)
    setName("")
    setShortName("")
    setBaseUnitId("")
    setConversionFactor("")
    setIsDialogOpen(true)
  }

  const openEditDialog = (unit: any) => {
    setEditId(unit.id)
    setName(unit.name)
    setShortName(unit.short_name)
    setBaseUnitId(unit.base_unit_id || "")
    setConversionFactor(unit.conversion_factor || "")
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this unit?")) return
    try {
      await axios.delete(`/units/${id}`, getAuthHeaders())
      toast.success("Unit deleted successfully!")
      fetchUnits(currentPage, search)
      fetchAllUnitsDropdown()
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || "Failed to delete unit"
      toast.error(errorMsg)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Units of Measurement
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Total <span className="text-[oklch(67.3%_0.182_276.935)] font-bold">{totalCount}</span> units configured.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input type="text" placeholder="Search units..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm transition-all focus-visible:ring-[oklch(67.3%_0.182_276.935)]" />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={openAddDialog} className="h-11 px-6 rounded-xl bg-gradient-to-r from-[oklch(67.3%_0.182_276.935)] to-[oklch(62.3%_0.214_259.815)] hover:shadow-lg hover:shadow-[oklch(67.3%_0.182_276.935)]/20 text-white border-0 transition-all">
                <Plus className="mr-2 h-5 w-5" /> Add Unit
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-white/90 backdrop-blur-2xl border-white/50 rounded-3xl shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold text-slate-800">{editId ? "Edit Unit" : "Create New Unit"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSaveUnit} className="grid gap-5 py-4">
                
                <div className="grid gap-2">
                  <Label htmlFor="name" className="text-slate-700 font-semibold">Unit Name *</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Kilogram, Piece, Dozen" required className="h-12 rounded-xl bg-white/50 focus:bg-white border-slate-200" />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="shortName" className="text-slate-700 font-semibold">Short Name *</Label>
                  <Input id="shortName" value={shortName} onChange={(e) => setShortName(e.target.value)} placeholder="e.g. kg, pcs, dz" required className="h-12 rounded-xl bg-white/50 focus:bg-white border-slate-200" />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="baseUnit" className="text-slate-700 font-semibold">Base Unit (Optional)</Label>
                  <select 
                    id="baseUnit" 
                    value={baseUnitId} 
                    onChange={(e) => setBaseUnitId(Number(e.target.value) || "")} 
                    className="h-12 px-3 rounded-xl bg-white/50 focus:bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[oklch(67.3%_0.182_276.935)] text-sm"
                  >
                    <option value="">-- Select Base Unit --</option>
                    {allUnits.filter(u => u.id !== editId).map(unit => (
                      <option key={unit.id} value={unit.id}>{unit.name} ({unit.short_name})</option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-500">Leave empty if this is a base unit.</p>
                </div>

                {baseUnitId && (
                  <div className="grid gap-2">
                    <Label htmlFor="factor" className="text-slate-700 font-semibold">Conversion Factor</Label>
                    <Input id="factor" type="number" step="0.0001" value={conversionFactor} onChange={(e) => setConversionFactor(Number(e.target.value))} placeholder="e.g. 12 (1 Dozen = 12 Pcs)" className="h-12 rounded-xl bg-white/50 focus:bg-white border-slate-200" />
                  </div>
                )}
                
                <Button type="submit" disabled={isSaving} className="mt-4 h-12 text-md rounded-xl bg-gradient-to-r from-[oklch(67.3%_0.182_276.935)] to-[oklch(62.3%_0.214_259.815)] text-white hover:shadow-lg">
                  {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : (editId ? "Update Unit" : "Save Unit")}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 overflow-hidden">
        <div className="overflow-x-auto min-h-[300px]">
          <Table>
            <TableHeader className="bg-white/40 border-b border-white/50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[80px] font-bold text-slate-600 py-5">SL</TableHead>
                <TableHead className="font-bold text-slate-600">UNIT NAME</TableHead>
                <TableHead className="font-bold text-slate-600">SHORT NAME</TableHead>
                <TableHead className="font-bold text-slate-600">CONVERSION DETAILS</TableHead>
                <TableHead className="text-right font-bold text-slate-600 pr-8">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? ( 
                <TableRow><TableCell colSpan={5} className="text-center h-48 text-slate-500"><Loader2 className="mx-auto h-8 w-8 animate-spin mb-3 text-[oklch(67.3%_0.182_276.935)]" /> Loading units data...</TableCell></TableRow>
              ) : units.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center h-48 text-slate-500 font-medium">No units found.</TableCell></TableRow>
              ) : (
                units.map((unit, index) => (
                  <TableRow key={unit.id} className="hover:bg-white/60 transition-colors border-b border-white/30">
                    <TableCell className="font-bold text-slate-400 py-4">{(currentPage - 1) * 10 + index + 1}</TableCell>
                    
                    <TableCell className="font-bold text-slate-800 text-md flex items-center gap-2">
                      <Scale size={16} className="text-slate-400" />
                      {unit.name}
                    </TableCell>
                    
                    <TableCell>
                      <span className="bg-white/80 border border-slate-200 px-3 py-1 rounded-lg text-xs font-bold text-slate-600 shadow-sm uppercase">
                        {unit.short_name}
                      </span>
                    </TableCell>
                    
                    <TableCell className="text-slate-500 font-medium text-sm">
                      {unit.base_unit_id && unit.base_unit ? (
                         <span>1 {unit.short_name} = <strong className="text-slate-700">{Number(unit.conversion_factor)} {unit.base_unit.short_name}</strong></span>
                      ) : (
                         <span className="text-slate-400 italic">Base Unit</span>
                      )}
                    </TableCell>

                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(unit)} className="h-9 w-9 rounded-lg bg-white/50 text-[oklch(62.3%_0.214_259.815)] hover:bg-white shadow-sm border border-white/50"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(unit.id)} className="h-9 w-9 rounded-lg bg-white/50 text-red-500 hover:text-red-600 hover:bg-red-50 shadow-sm border border-white/50"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between px-8 py-5 bg-white/30 border-t border-white/50">
            <span className="text-sm font-medium text-slate-500">
              Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 10 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 10, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchUnits(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white/50 border-white/50 hover:bg-white text-slate-700 font-semibold shadow-sm">
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchUnits(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white/50 border-white/50 hover:bg-white text-slate-700 font-semibold shadow-sm">
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}