<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Sale;
use App\Models\Purchase;
use App\Models\Product;
use App\Models\Expense;
use App\Models\Payroll;
use App\Models\Customer;
use App\Models\Supplier;
class ReportController extends Controller
{
    // --- 1. SALES REPORT ---
    public function salesReport(Request $request)
    {
        $query = Sale::with(['customer', 'user', 'branch'])
                     ->whereIn('status', ['completed', 'returned']);

        // Date Range Filter
        if ($request->filled('from_date') && $request->filled('to_date')) {
            $query->whereBetween('sale_date', [$request->from_date, $request->to_date]);
        }

        // Aggregation for Summary Cards (Clone query to keep filters intact)
        $summary = [
            'total_sales' => (clone $query)->sum('total_amount'),
            'total_profit' => (clone $query)->sum('profit'),
            'total_tax' => (clone $query)->sum('tax_amount'),
            'total_discount' => (clone $query)->sum('item_discount') + (clone $query)->sum('cart_discount'),
            'total_due' => (clone $query)->sum('due_amount'),
        ];

        return response()->json([
            'success' => true,
            'summary' => $summary,
            'sales' => $query->orderBy('sale_date', 'desc')->paginate($request->query('per_page', 15))
        ]);
    }
    // --- 2. PURCHASE REPORT ---
    public function purchaseReport(Request $request)
    {

        $query = Purchase::with(['supplier', 'user', 'branch'])
                         ->whereIn('status', ['received', 'partial']);

        // Date Range Filter
        if ($request->filled('from_date') && $request->filled('to_date')) {
            $query->whereBetween('purchase_date', [$request->from_date, $request->to_date]);
        }

        // Aggregation for Summary Cards
        $summary = [
            'total_purchases' => (clone $query)->sum('total_amount'),
            'total_paid' => (clone $query)->sum('paid_amount'),
            'total_due' => (clone $query)->sum('due_amount'),
        ];

        return response()->json([
            'success' => true,
            'summary' => $summary,
            'purchases' => $query->orderBy('purchase_date', 'desc')->paginate($request->query('per_page', 15))
        ]);
    }

  // --- 3. STOCK / INVENTORY REPORT ---
    public function stockReport(Request $request)
    {
        $query = Product::with(['category', 'brand', 'variants']);

        // Category Filter
        if ($request->filled('category_id') && $request->category_id !== 'all') {
            $query->where('category_id', $request->category_id);
        }

        // Search Filter
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        // 1. Calculate Summary (Variant-level calculation)
        $allProducts = $query->get();
        $total_stock_value = 0;
        $low_stock = 0;
        $out_of_stock = 0;
        $total_items = 0; // Total SKUs (Variants + Simple products)

        foreach($allProducts as $p) {
            if ($p->has_variants && $p->variants->count() > 0) {
                foreach($p->variants as $v) {
                    $total_items++;
                    $val = $v->stock_qty * ($v->cost_price ?? $p->cost_price);
                    $total_stock_value += $val;
                    if ($v->stock_qty <= 0) $out_of_stock++;
                    elseif ($v->stock_qty <= ($v->alert_qty ?? $p->alert_qty)) $low_stock++;
                }
            } else {
                $total_items++;
                $val = $p->stock_qty * $p->cost_price;
                $total_stock_value += $val;
                if ($p->stock_qty <= 0) $out_of_stock++;
                elseif ($p->stock_qty <= $p->alert_qty) $low_stock++;
            }
        }

        // 2. Pagination
        $paginated = $query->paginate($request->query('per_page', 15));

        // 3.   Expand Variants into separate rows
        $products = collect();
        foreach ($paginated->items() as $product) {
            if ($product->has_variants && $product->variants->count() > 0) {

                foreach ($product->variants as $variant) {
                    $stock_value = $variant->stock_qty * ($variant->cost_price ?? $product->cost_price);
                    $alert_qty = $variant->alert_qty ?? $product->alert_qty;

                    $status = 'in_stock';
                    if ($variant->stock_qty <= 0) $status = 'out_of_stock';
                    elseif ($variant->stock_qty <= $alert_qty) $status = 'low_stock';


                    $variant_name = $variant->name ?? $variant->variant_name;

                    $products->push([
                        'id' => 'v_'.$variant->id,
                        'name' => $product->name . ' (' . $variant_name . ')',
                        'sku' => $variant->sku ?? $product->sku,
                        'category' => $product->category ? $product->category->name : 'N/A',
                        'brand' => $product->brand ? $product->brand->name : 'N/A',
                        'stock_qty' => round($variant->stock_qty, 2),
                        'alert_qty' => round($alert_qty, 2),
                        'stock_value' => round($stock_value, 2),
                        'status' => $status
                    ]);
                }
            } else {

                $stock_value = $product->stock_qty * $product->cost_price;
                $status = 'in_stock';
                if ($product->stock_qty <= 0) $status = 'out_of_stock';
                elseif ($product->stock_qty <= $product->alert_qty) $status = 'low_stock';

                $products->push([
                    'id' => 'p_'.$product->id,
                    'name' => $product->name,
                    'sku' => $product->sku,
                    'category' => $product->category ? $product->category->name : 'N/A',
                    'brand' => $product->brand ? $product->brand->name : 'N/A',
                    'stock_qty' => round($product->stock_qty, 2),
                    'alert_qty' => round($product->alert_qty, 2),
                    'stock_value' => round($stock_value, 2),
                    'status' => $status
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'summary' => [
                'total_items' => $total_items,
                'total_stock_value' => $total_stock_value,
                'low_stock_items' => $low_stock,
                'out_of_stock_items' => $out_of_stock,
            ],
            'data' => $products,
            'current_page' => $paginated->currentPage(),
            'last_page' => $paginated->lastPage(),
            'total' => $paginated->total(),
        ]);
    }
    // --- 4. PROFIT & LOSS REPORT ---
    public function profitLossReport(Request $request)
    {
        $fromDate = $request->query('from_date', date('Y-m-01'));
        $toDate = $request->query('to_date', date('Y-m-d'));

        // 1. Sales & Gross Profit (PDF Rule: Revenue - Cost = Gross Profit)
        $sales = Sale::whereIn('status', ['completed'])->whereBetween('sale_date', [$fromDate, $toDate])->get();
        $total_revenue = $sales->sum('total_amount');
        $gross_profit = $sales->sum('profit'); // Snapshot profit from Sales table

        // 2. Expenses (PDF Rule: Gross Profit - Expenses = Net Profit)
        $expenses = Expense::whereBetween('expense_date', [$fromDate, $toDate])->sum('amount');

        // 3. Payroll (Salaries Paid)
        $payroll = Payroll::where('status', 'paid')
                    ->whereBetween('paid_at', [$fromDate . ' 00:00:00', $toDate . ' 23:59:59'])
                    ->sum('net_salary');

        $total_operating_expenses = $expenses + $payroll;
        $net_profit = $gross_profit - $total_operating_expenses;

        return response()->json([
            'success' => true,
            'summary' => [
                'total_revenue' => $total_revenue,
                'gross_profit' => $gross_profit,
                'total_expenses' => $expenses,
                'total_payroll' => $payroll,
                'total_operating_expenses' => $total_operating_expenses,
                'net_profit' => $net_profit
            ]
        ]);
    }
    // --- 5. CUSTOMER REPORT (Receivables) ---
    public function customerReport(Request $request)
    {
        $query = Customer::with('group');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
            });
        }

        $all = $query->get();
        $summary = [
            'total_customers' => $all->count(),

            'total_receivable' => $all->where('current_balance', '>', 0)->sum('current_balance'),
            'total_advance' => abs($all->where('current_balance', '<', 0)->sum('current_balance')),
        ];

        $paginated = $query->orderBy('current_balance', 'desc')->paginate($request->query('per_page', 15));

        return response()->json([
            'success' => true,
            'summary' => $summary,
            'data' => $paginated->items(),
            'current_page' => $paginated->currentPage(),
            'last_page' => $paginated->lastPage(),
            'total' => $paginated->total(),
        ]);
    }

    // --- 6. SUPPLIER REPORT (Payables) ---
    public function supplierReport(Request $request)
    {
        $query = Supplier::with('group');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
            });
        }

        $all = $query->get();
        $summary = [
            'total_suppliers' => $all->count(),
            'total_payable' => $all->where('current_balance', '>', 0)->sum('current_balance'),

            'total_advance' => abs($all->where('current_balance', '<', 0)->sum('current_balance')),
        ];

        $paginated = $query->orderBy('current_balance', 'desc')->paginate($request->query('per_page', 15));

        return response()->json([
            'success' => true,
            'summary' => $summary,
            'data' => $paginated->items(),
            'current_page' => $paginated->currentPage(),
            'last_page' => $paginated->lastPage(),
            'total' => $paginated->total(),
        ]);
    }
  // --- 7. TAX / VAT REPORT ---
    public function taxReport(Request $request)
    {
        $fromDate = $request->query('from_date', date('Y-m-01'));
        $toDate = $request->query('to_date', date('Y-m-d'));

        $query = Sale::with('customer')
            ->whereIn('status', ['completed'])
            ->whereBetween('sale_date', [$fromDate, $toDate])
            ->where('tax_amount', '>', 0)
            ->orderBy('sale_date', 'desc');

        // Summary Calculation
        $allSales = $query->get();
        $summary = [
            'total_taxable_amount' => $allSales->sum(fn($s) => $s->total_amount - $s->tax_amount),
            'total_tax_collected' => $allSales->sum('tax_amount'),
            'total_transactions' => $allSales->count(),
        ];

        // Pagination
        $paginated = $query->paginate($request->query('per_page', 15));

        return response()->json([
            'success' => true,
            'summary' => $summary,
            'data' => $paginated->items(),
            'current_page' => $paginated->currentPage(),
            'last_page' => $paginated->lastPage(),
            'total' => $paginated->total(),
        ]);
    }
    // --- 8. TOP PRODUCTS REPORT ---
    public function topProductsReport(Request $request)
    {
        $fromDate = $request->query('from_date', date('Y-m-01'));
        $toDate = $request->query('to_date', date('Y-m-d'));

        // Query SaleItems joined with Sales
        $topProducts = \Illuminate\Support\Facades\DB::table('sale_items')
            ->join('sales', 'sale_items.sale_id', '=', 'sales.id')
            ->whereIn('sales.status', ['completed'])
            ->whereBetween('sales.sale_date', [$fromDate, $toDate])
            ->select(
                'sale_items.product_name',
                \Illuminate\Support\Facades\DB::raw('SUM(sale_items.quantity) as total_qty'),
                \Illuminate\Support\Facades\DB::raw('SUM(sale_items.subtotal) as total_revenue'),
                \Illuminate\Support\Facades\DB::raw('SUM(sale_items.profit) as total_profit')
            )
            ->groupBy('sale_items.product_name')
            ->orderBy('total_qty', 'desc')
            ->limit(20) // Top 20 Items
            ->get();

        $summary = [
            'total_products_sold' => $topProducts->sum('total_qty'),
            'total_revenue_from_top' => $topProducts->sum('total_revenue'),
        ];

        return response()->json(['success' => true, 'summary' => $summary, 'data' => $topProducts]);
    }
   // --- 9. CASH FLOW REPORT ---
    public function cashFlowReport(Request $request)
    {
        try {
            $fromDate = $request->query('from_date', date('Y-m-01'));
            $toDate = $request->query('to_date', date('Y-m-d'));

            // 1. Sale Payments (Cash In)
            $salePayments = \Illuminate\Support\Facades\DB::table('sale_payments')
                ->whereBetween('paid_at', [$fromDate . ' 00:00:00', $toDate . ' 23:59:59'])
                ->get()
                ->map(function($item) {
                    return [
                        'type' => 'Cash In',
                        'category' => 'Sale Payment',
                        'amount' => (float) $item->amount,
                        'date' => date('Y-m-d', strtotime($item->paid_at)),
                        'reference' => $item->method ?? 'N/A'
                    ];
                });

            // 2. Expenses (Cash Out)
            $expenses = \Illuminate\Support\Facades\DB::table('expenses')
                ->leftJoin('expense_categories', 'expenses.category_id', '=', 'expense_categories.id')
                ->whereBetween('expense_date', [$fromDate, $toDate])
                ->select('expenses.*', 'expense_categories.name as cat_name')
                ->get()
                ->map(function($item) {
                    return [
                        'type' => 'Cash Out',
                        'category' => 'Expense: ' . ($item->cat_name ?? 'General'),
                        'amount' => (float) $item->amount,
                        'date' => $item->expense_date,
                        'reference' => $item->description ?? 'N/A'
                    ];
                });

            // 3. Purchase Payments (Cash Out)
            $purchasePayments = \Illuminate\Support\Facades\DB::table('purchase_payments')
                ->whereBetween('payment_date', [$fromDate, $toDate])
                ->get()
                ->map(function($item) {
                    return [
                        'type' => 'Cash Out',
                        'category' => 'Purchase Payment',
                        'amount' => (float) $item->amount,
                        'date' => $item->payment_date,
                        //   FIXED: Changed $item->method to $item->payment_method
                        'reference' => $item->payment_method ?? 'N/A'
                    ];
                });

            // 4. Payrolls (Cash Out)
            $payrolls = \Illuminate\Support\Facades\DB::table('payrolls')
                ->where('status', 'paid')
                ->whereNotNull('paid_at')
                ->whereBetween('paid_at', [$fromDate . ' 00:00:00', $toDate . ' 23:59:59'])
                ->get()
                ->map(function($item) {
                    return [
                        'type' => 'Cash Out',
                        'category' => 'Salary / Payroll',
                        'amount' => (float) $item->net_salary,
                        'date' => date('Y-m-d', strtotime($item->paid_at)),
                        'reference' => $item->payment_method ?? 'N/A'
                    ];
                });

            // Combine all safely
            $allTxns = collect()
                        ->concat($salePayments)
                        ->concat($expenses)
                        ->concat($purchasePayments)
                        ->concat($payrolls)
                        ->sortByDesc('date')
                        ->values();

            $inflows = $allTxns->where('type', 'Cash In')->sum('amount');
            $outflows = $allTxns->where('type', 'Cash Out')->sum('amount');

            return response()->json([
                'success' => true,
                'summary' => [
                    'total_inflow' => round($inflows, 2),
                    'total_outflow' => round($outflows, 2),
                    'net_cash_flow' => round($inflows - $outflows, 2)
                ],
                'data' => $allTxns
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'CashFlow Error: ' . $e->getMessage()], 500);
        }
    }

    // --- 10. AUDIT LOGS (BULLETPROOF) ---
    public function auditLogsReport(Request $request)
    {
        try {
            //   FIXED: Check if table exists first to prevent SQL crashes
            if (!\Illuminate\Support\Facades\Schema::hasTable('activity_log')) {
                return response()->json([
                    'success' => true,
                    'data' => [],
                    'current_page' => 1,
                    'last_page' => 1,
                    'total' => 0,
                ]);
            }

            $query = \Illuminate\Support\Facades\DB::table('activity_log')->orderBy('created_at', 'desc');
            $paginated = $query->paginate($request->query('per_page', 20));

            $userIds = collect($paginated->items())->pluck('causer_id')->filter()->unique();

            //   FIXED: Convert collection to array to avoid ArrayAccess exceptions
            $users = \Illuminate\Support\Facades\DB::table('users')->whereIn('id', $userIds)->pluck('name', 'id')->toArray();

            $mappedLogs = collect($paginated->items())->map(function($log) use ($users) {
                $causerId = $log->causer_id ?? null;
                // Safely assign user name
                $log->user_name = $causerId && isset($users[$causerId]) ? $users[$causerId] : 'System Auto';

                // Safely assign properties
                $log->event = $log->event ?? $log->log_name ?? 'System Action';
                $log->description = $log->description ?? 'No description provided';

                return $log;
            });

            return response()->json([
                'success' => true,
                'data' => $mappedLogs,
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'total' => $paginated->total(),
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'AuditLog Error: ' . $e->getMessage()], 500);
        }
    }
}

