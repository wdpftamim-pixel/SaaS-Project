import { useState, useEffect, useRef } from "react"
import axios from "axios"
import { toast } from "sonner"
import Barcode from "react-barcode"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Search, Printer, Trash2, Plus, Minus, ScanBarcode, Loader2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"


interface PrintItem {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  price: number;
  type: string;
  print_qty: number;
}

export default function PrintBarcode() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [printQueue, setPrintQueue] = useState<PrintItem[]>([])
  
  const searchRef = useRef<HTMLDivElement>(null)

  const getAuthHeaders = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      Accept: "application/json"
    }
  })

  // Debounced Search API Call
  useEffect(() => {
    const fetchResults = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([])
        return
      }
      setIsSearching(true)
      try {
        const res = await axios.get(`/barcode/search?search=${searchQuery}`, getAuthHeaders())
        if (res.data.success) {
          setSearchResults(res.data.data)
        }
      } catch (error) {
        console.error("Failed to search barcodes")
      } finally {
        setIsSearching(false)
      }
    }

    const delayDebounce = setTimeout(() => { fetchResults() }, 300)
    return () => clearTimeout(delayDebounce)
  }, [searchQuery])

  // Hide dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchResults([])
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const addToQueue = (item: any) => {
    const exists = printQueue.find(q => q.id === item.id)
    if (exists) {
      setPrintQueue(printQueue.map(q => q.id === item.id ? { ...q, print_qty: q.print_qty + 1 } : q))
    } else {
      setPrintQueue([...printQueue, { ...item, print_qty: 1 }])
    }
    setSearchQuery("")
    setSearchResults([])
    toast.success("Added to print queue")
  }

  const updateQty = (id: string, qty: number) => {
    if (qty < 1) return
    setPrintQueue(printQueue.map(q => q.id === id ? { ...q, print_qty: qty } : q))
  }

  const removeFromQueue = (id: string) => {
    setPrintQueue(printQueue.filter(q => q.id !== id))
  }

  const handlePrint = () => {
    if (printQueue.length === 0) {
      toast.error("Print queue is empty!")
      return
    }
    window.print()
  }

  // Calculate total labels to be printed
  const totalLabels = printQueue.reduce((sum, item) => sum + item.print_qty, 0)

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* This style block hides the normal UI during printing 
        and specifically formats the barcodes for label printers or A4 sheets.
      */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #printable-area, #printable-area * {
              visibility: visible;
            }
            #printable-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              display: flex;
              flex-wrap: wrap;
              gap: 10px;
              justify-content: flex-start;
              align-items: flex-start;
            }
            .barcode-label {
              width: 2in; /* Standard thermal label width */
              height: 1in; /* Standard thermal label height */
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              page-break-inside: avoid;
              border: 1px solid #ccc; /* For visualization on A4, can be removed */
              padding: 4px;
              box-sizing: border-box;
            }
            .barcode-text {
              font-size: 10px;
              font-family: sans-serif;
              text-align: center;
              font-weight: bold;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              max-width: 100%;
            }
          }
        `}
      </style>

      {/* Main UI Container (Hidden during print) */}
      <div className="print:hidden flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            Print Barcode/Labels
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Search products and generate thermal-ready labels.</p>
        </div>

        <Button onClick={handlePrint} disabled={printQueue.length === 0} className="h-12 px-8 rounded-xl bg-[#054451] hover:bg-[#04333d] text-white shadow-lg transition-all text-md font-bold">
          <Printer className="mr-2 h-5 w-5" /> Print {totalLabels > 0 ? `(${totalLabels} Labels)` : ""}
        </Button>
      </div>

      <div className="print:hidden grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Search & Queue */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
            <Label className="text-slate-700 font-bold mb-2 block">Search Product to Add</Label>
            <div className="relative" ref={searchRef}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                <Input 
                  type="text" 
                  placeholder="Enter product name, SKU, or scan barcode..." 
                  value={searchQuery} 
                  onChange={(e) => setSearchQuery(e.target.value)} 
                  className="pl-10 h-14 rounded-xl bg-slate-50 border-slate-200 text-md focus-visible:ring-[#054451]" 
                />
                {isSearching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5 animate-spin" />}
              </div>

              {/* Dropdown Results */}
              {searchResults.length > 0 && (
                <div className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-2xl border border-slate-100 max-h-80 overflow-y-auto custom-scrollbar">
                  {searchResults.map((item) => (
                    <div 
                      key={item.id} 
                      onClick={() => addToQueue(item)}
                      className="p-4 hover:bg-slate-50 cursor-pointer border-b border-slate-50 flex justify-between items-center transition-colors"
                    >
                      <div>
                        <p className="font-bold text-slate-800">{item.name}</p>
                        <p className="text-xs text-slate-500 font-medium">SKU: {item.sku} | Barcode: {item.barcode}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#054451]">৳ {Number(item.price).toFixed(2)}</p>
                        <p className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase font-bold">{item.type}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Queue Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto min-h-[300px]">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="font-bold text-slate-600 py-4 pl-6">PRODUCT DETAILS</TableHead>
                    <TableHead className="font-bold text-slate-600 text-center">NUMBER OF LABELS</TableHead>
                    <TableHead className="text-right font-bold text-slate-600 pr-6">ACTION</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {printQueue.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center h-48 text-slate-500 font-medium">
                        <ScanBarcode className="mx-auto h-10 w-10 text-slate-300 mb-2" />
                        No items in print queue. Search and add products above.
                      </TableCell>
                    </TableRow>
                  ) : (
                    printQueue.map((item) => (
                      <TableRow key={item.id} className="border-b border-slate-50">
                        <TableCell className="pl-6 py-4">
                          <p className="font-bold text-slate-800">{item.name}</p>
                          <p className="text-xs text-slate-500">Barcode: <span className="font-semibold text-slate-700">{item.barcode}</span></p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-3">
                            <Button variant="outline" size="icon" onClick={() => updateQty(item.id, item.print_qty - 1)} className="h-8 w-8 rounded-lg border-slate-200 text-slate-600"><Minus size={14} /></Button>
                            <span className="font-bold text-lg w-8 text-center">{item.print_qty}</span>
                            <Button variant="outline" size="icon" onClick={() => updateQty(item.id, item.print_qty + 1)} className="h-8 w-8 rounded-lg border-slate-200 text-slate-600"><Plus size={14} /></Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <Button variant="ghost" size="icon" onClick={() => removeFromQueue(item.id)} className="h-9 w-9 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600"><Trash2 size={16} /></Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        {/* Right Column: Live Preview */}
        <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6 flex flex-col">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <ScanBarcode className="text-slate-400" /> Live Label Preview
          </h3>
          <div className="flex-1 flex items-center justify-center bg-slate-200/50 rounded-2xl border-2 border-dashed border-slate-300 p-8">
            {printQueue.length > 0 ? (
              <div className="bg-white p-4 rounded shadow-md flex flex-col items-center justify-center" style={{ width: '2in', height: '1in' }}>
                <span className="text-[10px] font-bold text-slate-800 mb-1 text-center leading-tight truncate w-full">{printQueue[0].name}</span>
                <Barcode 
                  value={printQueue[0].barcode} 
                  width={1.2} 
                  height={30} 
                  fontSize={10} 
                  margin={0}
                  displayValue={true} 
                  background="#ffffff"
                />
                <span className="text-[11px] font-extrabold text-slate-800 mt-1">Price: ৳{Number(printQueue[0].price).toFixed(2)}</span>
              </div>
            ) : (
              <p className="text-sm text-slate-400 font-medium text-center">Add an item to preview label</p>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================
        PRINTABLE AREA (Only visible when window.print() is called)
        This loops through the queue and renders X number of labels
        ========================================================
      */}
      <div id="printable-area" className="hidden">
        {printQueue.map((item) => (
          Array.from({ length: item.print_qty }).map((_, index) => (
            <div key={`${item.id}-${index}`} className="barcode-label">
              <div className="barcode-text mb-1">{item.name}</div>
              <Barcode 
                value={item.barcode} 
                width={1.2} 
                height={35} 
                fontSize={11} 
                margin={0}
                displayValue={true} 
              />
              <div className="barcode-text mt-1 text-[12px]">Price: ৳{Number(item.price).toFixed(2)}</div>
            </div>
          ))
        ))}
      </div>

    </div>
  )
}