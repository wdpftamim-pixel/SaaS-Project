<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;
use App\Models\Customer;
use App\Models\Supplier;
use App\Models\Product;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Expense;
use App\Models\CashRegister;
use App\Models\Setting;

class ChartOfAccountController extends Controller
{
    public function getSummary()
    {
        // 1. Assets
        $accountsReceivable = Customer::where('current_balance', '>', 0)->sum('current_balance');
        $inventoryValue = Product::sum(DB::raw('stock_qty * cost_price'));

        // Calculate Cash & Bank
        $cashInTills = CashRegister::sum('closing_balance') ?? CashRegister::sum('expected_balance');
        $banks = Setting::where('group', 'banks')->get()->map(function($setting) {
            return json_decode($setting->value, true)['opening_balance'] ?? 0;
        })->sum();
        $totalCashAndBank = $cashInTills + $banks;

        // 2. Liabilities
        $accountsPayable = Supplier::where('current_balance', '>', 0)->sum('current_balance');
        $taxPayable = Sale::whereNotIn('status', ['cancelled'])->sum('tax_amount');

        // 3. Income
        $salesRevenue = Sale::where('status', 'completed')->sum('subtotal');
        $shippingIncome = Sale::where('status', 'completed')->sum(DB::raw('total_amount - subtotal - tax_amount'));

        // 4. Expenses 
        $cogs = SaleItem::join('sales', 'sale_items.sale_id', '=', 'sales.id')
                ->where('sales.status', 'completed')
                ->sum(DB::raw('sale_items.cost_price * sale_items.quantity'));
        $operatingExpenses = Expense::sum('amount');
        $discountsGiven = Sale::where('status', 'completed')->sum(DB::raw('item_discount + cart_discount'));

        return response()->json([
            'success' => true,
            'data' => [
                'assets' => [
                    'cash_bank' => $totalCashAndBank,
                    'accounts_receivable' => $accountsReceivable,
                    'inventory_asset' => $inventoryValue
                ],
                'liabilities' => [
                    'accounts_payable' => $accountsPayable,
                    'tax_payable' => $taxPayable
                ],
                'income' => [
                    'sales_revenue' => $salesRevenue,
                    'shipping_income' => max(0, $shippingIncome)
                ],
                'expenses' => [
                    'cogs' => $cogs,
                    'operating_expenses' => $operatingExpenses,
                    'discounts_given' => $discountsGiven
                ]
            ]
        ]);
    }
}
