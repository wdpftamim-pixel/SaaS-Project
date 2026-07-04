import { useState, useEffect } from "react"
import axios from "axios"
import { toast } from "sonner"
import { FolderTree, Wallet, TrendingUp, ShoppingCart, Briefcase, Loader2 } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts"

export default function ChartOfAccounts() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const getAuthHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}`, Accept: "application/json" }
  })

  useEffect(() => {
    const fetchCOA = async () => {
      try {
        const res = await axios.get(`/chart-of-accounts/summary`, getAuthHeaders())
        if (res.data.success) {
          setData(res.data.data)
        }
      } catch (error) {
        toast.error("Failed to load Chart of Accounts data")
      } finally {
        setLoading(false)
      }
    }
    fetchCOA()
  }, [])

  if (loading) {
    return <div className="flex justify-center items-center h-[80vh]"><Loader2 className="animate-spin text-indigo-600 h-10 w-10" /></div>
  }

  // Calculate Totals for Charts
  const totalAssets = Number(data?.assets?.cash_bank || 0) + Number(data?.assets?.accounts_receivable || 0) + Number(data?.assets?.inventory_asset || 0);
  const totalLiabilities = Number(data?.liabilities?.accounts_payable || 0) + Number(data?.liabilities?.tax_payable || 0);
  const totalIncome = Number(data?.income?.sales_revenue || 0) + Number(data?.income?.shipping_income || 0);
  const totalExpenses = Number(data?.expenses?.cogs || 0) + Number(data?.expenses?.operating_expenses || 0) + Number(data?.expenses?.discounts_given || 0);

  // Chart Data Preparation
  const barChartData = [
    { name: 'Assets', amount: totalAssets, fill: '#10b981' },      // Emerald
    { name: 'Liabilities', amount: totalLiabilities, fill: '#f43f5e' }, // Rose
    { name: 'Revenue', amount: totalIncome, fill: '#6366f1' },      // Indigo
    { name: 'Expenses', amount: totalExpenses, fill: '#f97316' },     // Orange
  ];

  // Prevent crash if pie chart is completely empty
  const hasPieData = totalIncome > 0 || totalExpenses > 0;
  const pieChartData = hasPieData ? [
    { name: 'Total Revenue', value: totalIncome, fill: '#6366f1' },
    { name: 'Total Expenses', value: totalExpenses, fill: '#f97316' },
  ] : [{ name: 'No Data Yet', value: 1, fill: '#e2e8f0' }];

  const accounts = [
    {
      type: "Assets (সম্পদ)",
      icon: <Wallet className="h-5 w-5 text-emerald-600" />,
      color: "bg-emerald-50 border-emerald-200",
      total: totalAssets,
      items: [
        { name: "Cash & Cash Equivalents", desc: "Cash in Tills, Banks, Mobile Banking", balance: data?.assets?.cash_bank },
        { name: "Accounts Receivable", desc: "Customer Due Balances", balance: data?.assets?.accounts_receivable },
        { name: "Inventory Asset", desc: "Current value of stock in warehouse", balance: data?.assets?.inventory_asset }
      ]
    },
    {
      type: "Liabilities (দায়)",
      icon: <Briefcase className="h-5 w-5 text-rose-600" />,
      color: "bg-rose-50 border-rose-200",
      total: totalLiabilities,
      items: [
        { name: "Accounts Payable", desc: "Supplier Due Balances", balance: data?.liabilities?.accounts_payable },
        { name: "Tax / VAT Payable", desc: "Collected VAT to be paid to Govt.", balance: data?.liabilities?.tax_payable }
      ]
    },
    {
      type: "Revenue / Income (আয়)",
      icon: <TrendingUp className="h-5 w-5 text-indigo-600" />,
      color: "bg-indigo-50 border-indigo-200",
      total: totalIncome,
      items: [
        { name: "Sales Revenue", desc: "Income from POS and Manual Invoices", balance: data?.income?.sales_revenue },
        { name: "Delivery / Shipping Income", desc: "Revenue from delivery charges", balance: data?.income?.shipping_income }
      ]
    },
    {
      type: "Expenses (ব্যয়)",
      icon: <ShoppingCart className="h-5 w-5 text-orange-600" />,
      color: "bg-orange-50 border-orange-200",
      total: totalExpenses,
      items: [
        { name: "Cost of Goods Sold (COGS)", desc: "Cost of purchased products sold", balance: data?.expenses?.cogs },
        { name: "Operating Expenses", desc: "Office Rent, Salaries, Utilities, etc.", balance: data?.expenses?.operating_expenses },
        { name: "Sales Discounts", desc: "Discounts given to customers", balance: data?.expenses?.discounts_given }
      ]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 backdrop-blur-xl border border-white/50 p-6 rounded-3xl shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <FolderTree className="text-indigo-600" /> Chart of Accounts (COA)
          </h2>
          <p className="text-sm text-slate-500 mt-1 font-medium">Live financial structure and visual overview of your ERP.</p>
        </div>
      </div>

      {/* --- VISUAL CHARTS SECTION --- */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Bar Chart: Overall Comparison */}
        <div className="lg:col-span-3 bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <h3 className="text-lg font-extrabold text-slate-800 mb-8 flex items-center gap-2">
            Financial Overview
          </h3>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: 20, bottom: 0 }}>
                {/* Lighter, dashed grid lines */}
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 13, fontWeight: 700}} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 600}} dx={-10} tickFormatter={(value) => `৳${value >= 1000 ? (value/1000)+'k' : value}`} />
                <Tooltip 
                  cursor={{fill: '#f8fafc', opacity: 0.6}} 
                  contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '10px 15px'}} 
                  labelStyle={{fontWeight: 'bold', color: '#1e293b', marginBottom: '4px'}}
                  formatter={(value: any) => [`৳ ${Number(value).toLocaleString('en-IN', {minimumFractionDigits: 2})}`, 'Total Balance']} 
                />
                {/* Beautiful rounded tops, flat bottoms */}
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={60}>
                  {barChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Income vs Expenses */}
        <div className="lg:col-span-2 bg-white/60 backdrop-blur-xl p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col transition-all hover:shadow-md">
          <h3 className="text-lg font-extrabold text-slate-800 mb-4 flex items-center gap-2">
            Revenue vs Expenses
          </h3>
          <div className="flex-1 w-full min-h-[260px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={pieChartData} 
                  cx="50%" cy="50%" 
                  innerRadius={75} 
                  outerRadius={105} 
                  paddingAngle={8} 
                  dataKey="value" 
                  stroke="none"
                  cornerRadius={12} //  Premium Rounded Edges
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                {hasPieData && (
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '10px 15px'}} 
                    formatter={(value: any) => [`৳ ${Number(value).toLocaleString('en-IN', {minimumFractionDigits: 2})}`, 'Amount']} 
                  />
                )}
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontSize: '13px', fontWeight: 700, color: '#475569', paddingTop: '20px'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* --- DETAILED CARDS SECTION --- */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {accounts.map((acc, index) => (
          <div key={index} className={`p-6 rounded-3xl border shadow-sm bg-white/60 backdrop-blur-xl transition-all duration-300 hover:shadow-lg hover:border-${acc.color.split(' ')[1]}`}>
            <div className={`flex justify-between items-center pb-4 mb-4 border-b border-slate-200`}>
                <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${acc.color}`}>{acc.icon}</div>
                    <h3 className="text-xl font-black text-slate-800">{acc.type}</h3>
                </div>
                <div className="text-right">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Total Balance</span>
                    <span className="text-2xl font-black text-slate-800">৳ {acc.total.toLocaleString('en-IN', {minimumFractionDigits: 2})}</span>
                </div>
            </div>
            
            <div className="space-y-3">
              {acc.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-3.5 rounded-2xl bg-white border border-slate-100 hover:border-slate-300 hover:shadow-sm transition-all group">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-bold text-slate-700 text-base group-hover:text-slate-900 transition-colors">{item.name}</span>
                    <span className="text-[11px] font-semibold text-slate-400">{item.desc}</span>
                  </div>
                  <span className="font-black text-slate-700 text-lg bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">
                    ৳ {Number(item.balance || 0).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}