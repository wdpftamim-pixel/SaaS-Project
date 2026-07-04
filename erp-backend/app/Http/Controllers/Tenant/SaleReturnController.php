<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Sale;
use App\Models\SaleReturn;
use App\Models\SaleReturnItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Customer;
use App\Models\CashRegister;
use App\Models\CashRegisterTransaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class SaleReturnController extends Controller
{
    public function store(Request $request)
    {
        // 1. Validation Rules
        $request->validate([
            'sale_id' => 'required|exists:sales,id',
            'refund_method' => 'required|string|in:cash,credit',
            'total_return_amount' => 'required|numeric|min:0',
            'items' => 'required|array|min:1',
            'items.*.sale_item_id' => 'required|exists:sale_items,id',
            'items.*.return_qty' => 'required|numeric|min:0.01',
        ]);

        // 2. GUARD: Cash Refund Cash Register Open
        if ($request->refund_method === 'cash' && $request->total_return_amount > 0) {
            $activeRegister = CashRegister::where('user_id', Auth::id() ?: 1)->where('status', 'open')->first();
            if (!$activeRegister) {
                return response()->json(['success' => false, 'message' => 'Please open a Cash Register first to refund cash!'], 400);
            }
        }

        try {
            DB::beginTransaction();

            $sale = Sale::with('items')->findOrFail($request->sale_id);

            // Auto generate Reference No (RET-YYYYMMDD-0001)
            $reference_no = 'RET-' . now()->format('Ymd') . '-' . str_pad(SaleReturn::count() + 1, 4, '0', STR_PAD_LEFT);

            // 3. Create Return Header
            $saleReturn = SaleReturn::create([
                'reference_no' => $reference_no,
                'sale_id' => $sale->id,
                'customer_id' => $sale->customer_id,
                'user_id' => Auth::id() ?: 1,
                'return_date' => now()->format('Y-m-d'),
                'total_amount' => $request->total_return_amount,
                'refund_method' => $request->refund_method,
                'status' => 'completed',
                'reason' => $request->reason ?? 'POS Return/Exchange'
            ]);

            // 4. Cash Register-এ Transaction Entry (Cash Refund হলে)
            if ($request->refund_method === 'cash' && $request->total_return_amount > 0) {
                $activeRegister = CashRegister::where('user_id', Auth::id() ?: 1)->where('status', 'open')->first();
                CashRegisterTransaction::create([
                    'register_id' => $activeRegister->id,
                    'type' => 'return_out',
                    'amount' => $request->total_return_amount,
                    'reference_id' => $saleReturn->id,
                    'description' => 'Sale Return Refund (Cash) - Ref: ' . $reference_no,
                    'performed_at' => now()
                ]);
            }

            // 5. Process Items & Update Stock
            $returnItemsData = [];
            foreach ($request->items as $item) {
                if ($item['return_qty'] > 0) {
                    $originalItem = $sale->items->where('id', $item['sale_item_id'])->first();
                    if (!$originalItem) continue;

                    $returnItemsData[] = [
                        'return_id' => $saleReturn->id,
                        'sale_item_id' => $originalItem->id,
                        'product_id' => $originalItem->product_id,
                        'variant_id' => $originalItem->variant_id,
                        'quantity' => $item['return_qty'],
                        'unit_price' => $originalItem->unit_price,
                        'subtotal' => $item['return_qty'] * $originalItem->unit_price,
                        'restock' => $item['restock'] ? 1 : 0,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];

                    // Stock Increment (Restock = Yes হলে)
                    if ($item['restock']) {
                        if ($originalItem->variant_id) {
                            ProductVariant::where('id', $originalItem->variant_id)->increment('stock_qty', $item['return_qty']);
                        } else {
                            Product::where('id', $originalItem->product_id)->increment('stock_qty', $item['return_qty']);
                        }
                    }
                }
            }
            SaleReturnItem::insert($returnItemsData);

            // 6. Update Customer Ledger (Credit Refund )
            if ($sale->customer_id && $request->refund_method === 'credit' && $request->total_return_amount > 0) {
                $customer = Customer::find($sale->customer_id);
                if ($customer) {
                    $customer->decrement('current_balance', $request->total_return_amount); // দেনা কমবে
                }
            }

            // 7. Update Original Sale Status
            $sale->update(['status' => 'returned']);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Sales return processed and stock updated successfully!'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Failed to process return: ' . $e->getMessage()], 500);
        }
    }
}
