import { useState, useEffect, useMemo } from "react"
import axios from "axios"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Search, Loader2, BookOpen, ChevronLeft, ChevronRight, FileText, Printer, RotateCcw } from "lucide-react"
import myLogo from '@/assets/logo_(2).png';

export default function SupplierLedgers() {
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Pagination & Search States
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  // Ledger Dialog States
  const [isLedgerOpen, setIsLedgerOpen] = useState(false)
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null)
  const [allLedgerTransactions, setAllLedgerTransactions] = useState<any[]>([])
  const [isLedgerLoading, setIsLedgerLoading] = useState(false)

  // Real-World Ledger Filtering States
    const getToday = () => {
        const d = new Date();
        return d.getFullYear() + "-" +
            String(d.getMonth() + 1).padStart(2, "0") + "-" +
            String(d.getDate()).padStart(2, "0");
    };


    const [fromDate, setFromDate] = useState(getToday());
    const [toDate, setToDate] = useState(getToday());


  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  const fetchLedgers = async (page = 1, searchQuery = search) => {
    setLoading(true)
    try {
      const res = await axios.get(`/suppliers?page=${page}&search=${searchQuery}`, getAuthHeaders())
      if (res.data.success) {
        setSuppliers(res.data.suppliers.data || res.data.suppliers || [])
        setCurrentPage(res.data.suppliers.current_page || 1)
        setLastPage(res.data.suppliers.last_page || 1)
        setTotalCount(res.data.suppliers.total || 0)
      }
    } catch (error) {
      toast.error("Failed to load suppliers")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLedgers(1, "")
  }, [])

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => { fetchLedgers(1, search) }, search ? 500 : 0)
    return () => clearTimeout(delayDebounceFn)
  }, [search])

  const fetchSupplierLedger = async (supplier: any) => {
    setSelectedSupplier(supplier)
    setIsLedgerOpen(true)
    setIsLedgerLoading(true)
    
    // Reset filters on new open
   const today = getToday();
    setFromDate(today);
    setToDate(today);


    try {
        const res = await axios.get(`/suppliers/${supplier.id}/ledger`, getAuthHeaders())
        if (res.data.success) {
            const { purchases, payments, returns } = res.data;

            let transactions: any[] = [];

            purchases?.forEach((p: any) => {
                transactions.push({ date: p.purchase_date, type: 'Purchase', ref: p.reference_no, added: Number(p.total_amount), deducted: 0 });
            });

            payments?.forEach((p: any) => {
                transactions.push({ date: p.payment_date, type: 'Payment', ref: p.reference || 'PAYMENT', added: 0, deducted: Number(p.amount) });
            });

            returns?.forEach((r: any) => {
                transactions.push({ date: r.return_date, type: 'Return', ref: r.reference_no, added: 0, deducted: Number(r.total_amount) });
            });

            // Sort chronologically (oldest to newest)
            transactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
            setAllLedgerTransactions(transactions);
        }
    } catch (error) {
        toast.error("Failed to load ledger details");
        setIsLedgerOpen(false);
    } finally {
        setIsLedgerLoading(false);
    }
  }

  // --- THE REAL-WORLD ACCOUNTING LOGIC (Dynamic Filtering & Balances) ---
  const { filteredLedger, periodOpeningBalance, periodClosingBalance, totalBilled, totalPaid } = useMemo(() => {
      let currentBal = Number(selectedSupplier?.opening_balance || 0);
      let periodOpenBal = currentBal;
      let totalAdded = 0;
      let totalDeducted = 0;
      const filtered: any[] = [];

      allLedgerTransactions.forEach(tx => {
          const txDate = new Date(tx.date).getTime();
          const from = fromDate ? new Date(fromDate).getTime() : null;
          const to = toDate ? new Date(toDate).getTime() : null;

          if (from && txDate < from) {
              // Occurred before selected period -> Add to Opening Balance
              periodOpenBal = periodOpenBal + tx.added - tx.deducted;
              currentBal = currentBal + tx.added - tx.deducted;
          } else if ((!from || txDate >= from) && (!to || txDate <= to)) {
              // Inside selected period -> Show in Ledger
              currentBal = currentBal + tx.added - tx.deducted;
              filtered.push({ ...tx, balance: currentBal });
              totalAdded += tx.added;
              totalDeducted += tx.deducted;
          } else {
              // After selected period (calculate overall balance if needed, but not shown in this report)
          }
      });

      return {
          filteredLedger: filtered,
          periodOpeningBalance: periodOpenBal,
          periodClosingBalance: periodOpenBal + totalAdded - totalDeducted,
          totalBilled: totalAdded,
          totalPaid: totalDeducted
      };
  }, [allLedgerTransactions, fromDate, toDate, selectedSupplier]);

 const resetFilters = () => {
        const today = getToday();
        setFromDate(today);
        setToDate(today);
    };

  return (
    <div className="max-w-7xl mx-auto space-y-6 print:m-0 print:p-0">
      
      {/* MAIN LIST PAGE */}
      <div className="print:hidden space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                <BookOpen className="text-indigo-600" /> Supplier Ledgers
              </h2>
              <p className="text-sm text-slate-500 mt-1 font-medium">View transaction history, purchases, and payments for each supplier.</p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input 
                type="text" 
                placeholder="Search supplier by name or code..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-9 h-11 bg-white/60 border-white/50 focus:bg-white rounded-xl shadow-sm" 
              />
            </div>
          </div>

          <div className="bg-white/40 backdrop-blur-xl rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto min-h-[400px]">
                <Table>
                <TableHeader className="bg-slate-50 border-b border-slate-200">
                    <TableRow>
                    <TableHead className="font-bold py-4 pl-6 text-slate-600">SUPPLIER</TableHead>
                    <TableHead className="font-bold text-right text-slate-600">OPENING BALANCE</TableHead>
                    <TableHead className="font-bold text-right text-slate-600">CURRENT BALANCE</TableHead>
                    <TableHead className="text-right font-bold pr-6 text-slate-600">ACTION</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? ( <TableRow><TableCell colSpan={4} className="text-center h-64"><Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" /></TableCell></TableRow> ) 
                    : suppliers.length === 0 ? ( <TableRow><TableCell colSpan={4} className="text-center h-64 font-medium text-slate-500">No suppliers found.</TableCell></TableRow> ) 
                    : (
                    suppliers.map((sup) => (
                        <TableRow key={sup.id} className="border-b border-slate-50 hover:bg-white transition-colors">
                        <TableCell className="pl-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-slate-100 p-2.5 rounded-xl">
                                    <BookOpen className="text-slate-500" size={18} />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-800 text-md">{sup.name}</p>
                                    <p className="text-xs font-semibold text-slate-500 mt-0.5">Code: {sup.code || 'N/A'}</p>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell className="text-right">
                            <p className="font-semibold text-slate-600">৳ {Number(sup.opening_balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                        </TableCell>
                        <TableCell className="text-right">
                            <p className={`font-black text-lg ${Number(sup.current_balance) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                                ৳ {Number(sup.current_balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </p>
                            {Number(sup.current_balance) > 0 && <p className="text-[10px] font-bold text-rose-400 uppercase">Payable</p>}
                        </TableCell>
                        <TableCell className="text-right pr-6">
                            <Button size="sm" onClick={() => fetchSupplierLedger(sup)} className="h-10 px-4 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold shadow-md">
                                <FileText className="mr-2 h-4 w-4" /> View Ledger
                            </Button>
                        </TableCell>
                        </TableRow>
                    ))
                    )}
                </TableBody>
                </Table>
            </div>

            {!loading && totalCount > 0 && (
              <div className="flex items-center justify-between px-8 py-5 bg-slate-50/50 border-t border-slate-100">
                <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-800">{(currentPage - 1) * 15 + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * 15, totalCount)}</span> of <span className="font-bold text-slate-800">{totalCount}</span> entries</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => fetchLedgers(currentPage - 1, search)} className="h-9 px-4 rounded-xl bg-white"><ChevronLeft className="h-4 w-4 mr-1" /> Prev</Button>
                  <Button variant="outline" size="sm" disabled={currentPage === lastPage} onClick={() => fetchLedgers(currentPage + 1, search)} className="h-9 px-4 rounded-xl bg-white">Next <ChevronRight className="h-4 w-4 ml-1" /></Button>
                </div>
              </div>
            )}
          </div>
      </div>

      {/* LEDGER DETAILS DIALOG - REAL WORLD ERP FORMAT */}
      <Dialog open={isLedgerOpen} onOpenChange={setIsLedgerOpen}>
        <DialogContent className="sm:max-w-[1000px] bg-slate-50 p-0 overflow-hidden border-0 shadow-2xl rounded-xl">
            {selectedSupplier && (
                <div className="flex flex-col max-h-[90vh]">
                    
                    {/* THE ULTIMATE PRINT CSS */}
                    <style>
                        {`
                            @media print {
                                body * { visibility: hidden; }
                                #root { display: none !important; }
                                [data-radix-portal], [data-state="open"][class*="fixed"] { position: static !important; display: block !important; background: transparent !important; }
                                div[role="dialog"] { position: absolute !important; left: 0 !important; top: 0 !important; margin: 0 !important; padding: 0 !important; transform: none !important; width: 100vw !important; max-width: 100vw !important; box-shadow: none !important; border: none !important; background: white !important; }
                                #ledger-print-area, #ledger-print-area * { visibility: visible; }
                                #ledger-print-area { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; padding: 20px !important; height: auto !important; overflow: visible !important; background: white !important; color: black !important; }
                                table { border-collapse: collapse !important; width: 100% !important; }
                                th, td { border: 1px solid #475569 !important; padding: 6px 8px !important; color: black !important; font-size: 12px !important;}
                                th { background-color: #f1f5f9 !important; -webkit-print-color-adjust: exact; }
                                .print-hidden { display: none !important; }
                                @page { size: landscape; margin: 10mm; }
                            }
                        `}
                    </style>

                    {/* UI Header & Toolbar (Hidden on Print) */}
                    <div className="bg-slate-900 p-4 flex flex-col gap-4 text-white shrink-0 print-hidden">
                        <div className="flex justify-between items-center">
                            <DialogTitle className="text-lg font-bold tracking-wide flex items-center gap-2">
                                <BookOpen size={18} /> Statement of Account: {selectedSupplier.name}
                            </DialogTitle>
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={() => setIsLedgerOpen(false)} className="h-9 border-slate-600 text-slate-300 hover:text-white hover:bg-slate-800">Close</Button>
                                <Button onClick={() => window.print()} disabled={isLedgerLoading} className="h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-bold border-0">
                                    <Printer className="h-4 w-4 mr-2" /> Print Report
                                </Button>
                            </div>
                        </div>

                        {/* Real-World Date Range Filter Toolbar */}
                        <div className="bg-slate-800 p-3 rounded-lg flex flex-wrap items-end gap-4 border border-slate-700">
                            <div>
                                <label className="text-xs text-slate-400 font-bold mb-1 block uppercase">From Date</label>
                                <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="h-9 bg-slate-900 border-slate-700 text-white w-40" />
                            </div>
                            <div>
                                <label className="text-xs text-slate-400 font-bold mb-1 block uppercase">To Date</label>
                                <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="h-9 bg-slate-900 border-slate-700 text-white w-40" />
                            </div>
                            <Button onClick={resetFilters} variant="outline" className="h-9 border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700">
                                <RotateCcw className="h-4 w-4 mr-2" /> Clear Filter
                            </Button>
                        </div>
                    </div>

                    {/* ACTUAL REPORT AREA - THIS WILL PRINT */}
                    <div id="ledger-print-area" className="flex-1 overflow-y-auto bg-white p-8 sm:p-10 custom-scrollbar text-slate-800">
                        
                        {/*  Print Header with Logo */}
                        <div className="flex justify-between items-center pb-6 mb-6 border-b-2 border-slate-800">
                            <div className="flex items-center gap-5">
                                {/* Logo added here */}
                                <img src={myLogo} alt="Company Logo" className="h-16 w-auto object-contain" />
                                <div>
                                    <h1 className="text-2xl font-black uppercase tracking-widest text-slate-900">Multi-tenant SaaS ERP</h1>
                                    <p className="text-xs font-medium mt-1 text-slate-600">123 Corporate Area, Commercial Avenue, Chittagong</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="border-2 border-slate-800 py-2 inline-block px-6 bg-slate-50">
                                    <h2 className="text-lg font-bold uppercase tracking-widest text-slate-900">Supplier Ledger Account</h2>
                                </div>
                            </div>
                        </div>

                        {/* Parties & Date Info */}
                        <div className="flex justify-between items-start mb-6 text-sm">
                            <div className="space-y-1 w-1/2">
                                <p className="font-bold text-slate-500 uppercase tracking-wider text-xs border-b border-slate-200 pb-1 mb-2">Account Details</p>
                                <p className="font-black text-base text-slate-900">{selectedSupplier.name}</p>
                                <p className="font-medium text-slate-600">A/C Code: {selectedSupplier.code || 'N/A'}</p>
                                <p className="font-medium text-slate-600">Phone: {selectedSupplier.phone || 'N/A'}</p>
                            </div>
                            <div className="space-y-1 w-1/2 text-right">
                                <p className="font-bold text-slate-500 uppercase tracking-wider text-xs border-b border-slate-200 pb-1 mb-2">Report Parameters</p>
                                <p className="font-medium"><span className="font-bold text-slate-700">Reporting Period: </span> 
                                    {fromDate ? new Date(fromDate).toLocaleDateString('en-GB') : 'Start'} to {toDate ? new Date(toDate).toLocaleDateString('en-GB') : 'Present'}
                                </p>
                                <p className="font-medium"><span className="font-bold text-slate-700">Date Generated: </span> {new Date().toLocaleDateString('en-GB')} {new Date().toLocaleTimeString()}</p>
                            </div>
                        </div>

                        {/* The Ledger Table - Strict Corporate Accounting Style */}
                        {isLedgerLoading ? (
                            <div className="flex justify-center items-center h-48">
                                <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
                            </div>
                        ) : (
                            <div className="mb-8">
                                <table className="w-full text-sm border-collapse border border-slate-800">
                                    <thead>
                                        <tr className="bg-slate-100">
                                            <th className="border border-slate-800 p-2 text-left font-bold w-24 uppercase text-xs">Date</th>
                                            <th className="border border-slate-800 p-2 text-left font-bold w-24 uppercase text-xs">Vch Type</th>
                                            <th className="border border-slate-800 p-2 text-left font-bold uppercase text-xs">Particulars / Ref</th>
                                            <th className="border border-slate-800 p-2 text-right font-bold w-32 uppercase text-xs bg-rose-50/50">Credit (Cr.)<br/><span className="text-[10px] text-slate-500 font-normal">Bill/Purchase</span></th>
                                            <th className="border border-slate-800 p-2 text-right font-bold w-32 uppercase text-xs bg-emerald-50/50">Debit (Dr.)<br/><span className="text-[10px] text-slate-500 font-normal">Payment/Return</span></th>
                                            <th className="border border-slate-800 p-2 text-right font-black w-32 uppercase text-xs">Balance</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* Opening Balance Row */}
                                        <tr className="bg-slate-50">
                                            <td className="border border-slate-300 p-2 text-xs font-semibold">{fromDate ? new Date(fromDate).toLocaleDateString('en-GB') : '--'}</td>
                                            <td className="border border-slate-300 p-2 text-xs">OP.BAL</td>
                                            <td className="border border-slate-300 p-2 font-bold italic text-xs">Opening Balance Brought Forward (B/F)</td>
                                            <td className="border border-slate-300 p-2 text-right"></td>
                                            <td className="border border-slate-300 p-2 text-right"></td>
                                            <td className="border border-slate-300 p-2 text-right font-bold text-sm bg-slate-100/50">
                                                {periodOpeningBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })} {periodOpeningBalance > 0 ? 'Cr.' : periodOpeningBalance < 0 ? 'Dr.' : ''}
                                            </td>
                                        </tr>

                                        {filteredLedger.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="border border-slate-300 p-6 text-center text-slate-500 italic">No transactions found for this period.</td>
                                            </tr>
                                        ) : (
                                            filteredLedger.map((tx, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50">
                                                    <td className="border border-slate-300 p-2 text-xs font-medium whitespace-nowrap">{new Date(tx.date).toLocaleDateString('en-GB')}</td>
                                                    <td className="border border-slate-300 p-2 text-xs uppercase font-semibold text-slate-600">{tx.type}</td>
                                                    <td className="border border-slate-300 p-2 text-xs">
                                                        <span className="font-semibold block">{tx.ref}</span>
                                                        <span className="text-[10px] text-slate-500 uppercase">
                                                            {tx.type === 'Purchase' && "Goods Received & Billed"}
                                                            {tx.type === 'Payment' && "Amount Paid to Supplier"}
                                                            {tx.type === 'Return' && "Purchase Return / Debit Note"}
                                                        </span>
                                                    </td>
                                                    <td className="border border-slate-300 p-2 text-right font-medium text-rose-700 bg-rose-50/20">
                                                        {tx.added > 0 ? tx.added.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}
                                                    </td>
                                                    <td className="border border-slate-300 p-2 text-right font-medium text-emerald-700 bg-emerald-50/20">
                                                        {tx.deducted > 0 ? tx.deducted.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}
                                                    </td>
                                                    <td className="border border-slate-300 p-2 text-right font-bold text-sm">
                                                        {tx.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })} {tx.balance > 0 ? 'Cr.' : tx.balance < 0 ? 'Dr.' : ''}
                                                    </td>
                                                </tr>
                                            ))
                                        )}

                                        {/* Totals Row */}
                                        <tr className="bg-slate-50 border-t-2 border-slate-800">
                                            <td colSpan={3} className="border border-slate-800 p-2 font-bold text-right uppercase text-xs">Total Transactions for Period:</td>
                                            <td className="border border-slate-800 p-2 text-right font-bold text-rose-700">
                                                {totalBilled.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="border border-slate-800 p-2 text-right font-bold text-emerald-700">
                                                {totalPaid.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="border border-slate-800 p-2 bg-slate-200"></td>
                                        </tr>

                                        {/* Closing Balance Row */}
                                        <tr className="bg-slate-200 border-b-2 border-slate-800">
                                            <td colSpan={5} className="border border-slate-800 p-2 font-black text-right uppercase text-sm">Closing Balance Carried Forward (C/F) :</td>
                                            <td className="border border-slate-800 p-2 text-right font-black text-base text-indigo-900">
                                                {periodClosingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })} {periodClosingBalance > 0 ? 'Cr.' : periodClosingBalance < 0 ? 'Dr.' : ''}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Signatures & Footer (Visible clearly on print) */}
                        <div className="mt-16 pt-4 flex justify-between items-end border-t border-slate-300">
                            <div>
                                <p className="text-[10px] text-slate-500 italic">E. & O.E.</p>
                                <p className="text-[10px] text-slate-500 italic mt-0.5">This is a system generated accounting ledger statement.</p>
                            </div>
                            <div className="w-48 border-t border-slate-800 pt-1 text-center">
                                <p className="font-bold text-xs uppercase">Authorized Signatory</p>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </DialogContent>
      </Dialog>
    </div>
  )
}