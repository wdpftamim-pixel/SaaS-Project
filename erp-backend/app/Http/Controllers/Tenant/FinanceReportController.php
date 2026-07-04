<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Sale;
use App\Models\Purchase;
use App\Models\Expense;
use App\Models\CashRegister;
use Carbon\Carbon;

class FinanceReportController extends Controller
{
    // Cash Flow Statement
    public function getCashFlow(Request $request)
    {
        $startDate = $request->start_date ?? Carbon::now()->startOfMonth()->toDateString();
        $endDate = $request->end_date ?? Carbon::now()->endOfMonth()->toDateString();

        $salesInflow = Sale::whereBetween('sale_date', [$startDate, $endDate])->sum('paid_amount');
        $expensesOutflow = Expense::whereBetween('expense_date', [$startDate, $endDate])->sum('amount');
        $purchasesOutflow = Purchase::whereBetween('purchase_date', [$startDate, $endDate])->sum('paid_amount');

        $netCashFlow = $salesInflow - ($expensesOutflow + $purchasesOutflow);

        return response()->json([
            'success' => true,
            'data' => [
                'inflows' => [
                    ['name' => 'Customer Payments (Sales)', 'amount' => $salesInflow]
                ],
                'outflows' => [
                    ['name' => 'Supplier Payments (Purchases)', 'amount' => $purchasesOutflow],
                    ['name' => 'Operating Expenses', 'amount' => $expensesOutflow]
                ],
                'summary' => [
                    'total_inflow' => $salesInflow,
                    'total_outflow' => $expensesOutflow + $purchasesOutflow,
                    'net_cash_flow' => $netCashFlow
                ],
                'period' => ['start' => $startDate, 'end' => $endDate]
            ]
        ]);
    }

    //  Day-End Closing Report
    public function getDayEndReports(Request $request)
    {
        $date = $request->date ?? date('Y-m-d');

        $sales = Sale::whereDate('sale_date', $date)->get();
        $expenses = Expense::whereDate('expense_date', $date)->get();

        // only Closed
        $registers = CashRegister::with(['user', 'branch'])
                        ->whereDate('closed_at', $date)
                        ->where('status', 'closed')
                        ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'date' => $date,
                'sales_summary' => [
                    'total_sales' => $sales->sum('total_amount'),
                    'cash_collected' => $sales->sum('paid_amount'),
                    'total_discount' => $sales->sum('item_discount') + $sales->sum('cart_discount'),
                ],
                'total_expenses' => $expenses->sum('amount'),
                'registers' => $registers
            ]
        ]);
    }
}
