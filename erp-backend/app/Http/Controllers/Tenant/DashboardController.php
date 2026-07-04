<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Expense;
use App\Models\Customer;
use App\Models\Product;
use App\Models\ProductVariant;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Get Real-time Dashboard Statistics for Tenant
     */
    public function getStats(Request $request)
    {
        $currentMonth = now()->month;
        $currentYear = now()->year;

        $lastMonth = now()->subMonth()->month;
        $lastMonthYear = now()->subMonth()->year;


        //   Low Stock Logic


        // A. Standard Products
        $standardProducts = Product::where('has_variants', 0)
            ->where('is_active', 1)
            ->whereColumn('stock_qty', '<=', 'alert_qty')
            ->get();


        $variantProducts = ProductVariant::with('product')
            ->where('is_active', 1)
            ->whereHas('product', function($q) {
                $q->where('is_active', 1)->where('has_variants', 1);
            })
            ->get()
            ->filter(function($variant) {

                $alertQty = $variant->alert_qty > 0 ? $variant->alert_qty : $variant->product->alert_qty;
                return $variant->stock_qty <= $alertQty;
            });


        $lowStockCount = $standardProducts->count() + $variantProducts->count();



        //   Summary Data & Growth Calculation


        $currentRevenue = Sale::whereYear('sale_date', $currentYear)->whereMonth('sale_date', $currentMonth)->where('status', '!=', 'cancelled')->sum('total_amount');
        $lastRevenue = Sale::whereYear('sale_date', $lastMonthYear)->whereMonth('sale_date', $lastMonth)->where('status', '!=', 'cancelled')->sum('total_amount');
        $totalRevenue = Sale::where('status', '!=', 'cancelled')->sum('total_amount');

        $currentSalesCount = Sale::whereYear('sale_date', $currentYear)->whereMonth('sale_date', $currentMonth)->count();
        $lastSalesCount = Sale::whereYear('sale_date', $lastMonthYear)->whereMonth('sale_date', $lastMonth)->count();
        $totalSales = Sale::count();

        $currentCustomers = Customer::whereYear('created_at', $currentYear)->whereMonth('created_at', $currentMonth)->count();
        $lastCustomers = Customer::whereYear('created_at', $lastMonthYear)->whereMonth('created_at', $lastMonth)->count();
        $totalCustomers = Customer::count();

        $revenueGrowth = $lastRevenue > 0 ? round((($currentRevenue - $lastRevenue) / $lastRevenue) * 100, 1) : 0;
        $salesGrowth = $lastSalesCount > 0 ? round((($currentSalesCount - $lastSalesCount) / $lastSalesCount) * 100, 1) : 0;
        $customerGrowth = $lastCustomers > 0 ? round((($currentCustomers - $lastCustomers) / $lastCustomers) * 100, 1) : 0;

        $summary = [
            'totalRevenue' => (float) $totalRevenue,
            'totalSales' => $totalSales,
            'totalCustomers' => $totalCustomers,
            'lowStockCount' => $lowStockCount,
            'revenueGrowth' => $revenueGrowth,
            'salesGrowth' => $salesGrowth,
            'customerGrowth' => $customerGrowth,
        ];


        //   Area Chart Data (Last 6 Months)

        $revenueExpenseChart = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);

            $monthRevenue = Sale::whereYear('sale_date', $date->year)
                                ->whereMonth('sale_date', $date->month)
                                ->where('status', '!=', 'cancelled')
                                ->sum('total_amount');

            $monthExpense = Expense::whereYear('expense_date', $date->year)
                                 ->whereMonth('expense_date', $date->month)
                                 ->sum('amount');

            $revenueExpenseChart[] = [
                'month' => $date->format('M'),
                'revenue' => (float) $monthRevenue,
                'expenses' => (float) $monthExpense,
            ];
        }


        //   Pie Chart Data

        $categoryPieChart = SaleItem::join('products', 'sale_items.product_id', '=', 'products.id')
            ->join('categories', 'products.category_id', '=', 'categories.id')
            ->selectRaw('categories.name, SUM(sale_items.subtotal) as value')
            ->groupBy('categories.name')
            ->get()
            ->map(function($item) {
                return [
                    'name' => $item->name,
                    'value' => (float) $item->value
                ];
            });


        //  Bar Chart Data (Top 5 Selling Products)

        $topProductsBarChart = SaleItem::selectRaw('product_name as product, SUM(quantity) as sales')
            ->groupBy('product_name')
            ->orderByDesc('sales')
            ->take(5)
            ->get()
            ->map(function($item) {
                return [
                    'product' => Str::limit($item->product, 15),
                    'sales' => (float) $item->sales
                ];
            });


        //   Recent Transactions

        $recentTransactions = Sale::with('customer')
            ->latest('id')
            ->take(4)
            ->get()
            ->map(function($sale) {
                return [
                    'invoice_no' => $sale->invoice_no,
                    'customer' => $sale->customer ? $sale->customer->name : 'Walk-in Customer',
                    'amount' => (float) $sale->total_amount,
                    'status' => ucfirst($sale->payment_status),
                    'date' => $sale->created_at->diffForHumans()
                ];
            });


        //   Low Stock Items

        $standardFormatted = $standardProducts->map(function ($product) {
            return [
                'name' => $product->name,
                'current' => (float) $product->stock_qty,
                'alert' => (float) $product->alert_qty
            ];
        });

        $variantFormatted = $variantProducts->map(function ($variant) {
            $alertQty = $variant->alert_qty > 0 ? $variant->alert_qty : $variant->product->alert_qty;
            return [
                'name' => $variant->product->name . ' - ' . $variant->name,
                'current' => (float) $variant->stock_qty,
                'alert' => (float) $alertQty
            ];
        });

       $lowStockItems = $standardFormatted->merge($variantFormatted)
            ->sortBy('current')
            ->take(5)
            ->values()
            ->all();

        //  Return Final JSON Response

        return response()->json([
            'success' => true,
            'data' => [
                'summary' => $summary,
                'revenueExpenseChart' => $revenueExpenseChart,
                'categoryPieChart' => $categoryPieChart,
                'topProductsBarChart' => $topProductsBarChart,
                'recentTransactions' => $recentTransactions,
                'lowStockItems' => $lowStockItems
            ]
        ]);
    }
}
