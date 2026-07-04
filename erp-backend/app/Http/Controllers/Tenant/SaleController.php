<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SalePayment;
use App\Models\Product;
use App\Models\Customer;
use Illuminate\Support\Facades\DB;
use App\Models\ProductVariant;
use App\Models\CashRegister;
use App\Models\CashRegisterTransaction;

class SaleController extends Controller
{
   public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'sale_date' => 'required|date',
            'payment_method' => 'required|string',
            'redeemed_points' => 'nullable|numeric|min:0' //  Loyalty points validation
        ]);

        // GUARD: Register Open
        if (strtolower($request->payment_method) === 'cash' && $request->paid_amount > 0) {
            $activeRegister = \App\Models\CashRegister::where('user_id', \Illuminate\Support\Facades\Auth::id() ?: 1)->where('status', 'open')->first();
            if (!$activeRegister) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please open a Cash Register first to accept cash payments!'
                ], 400);
            }
        }

        try {
            DB::beginTransaction();


           $invoice_no = 'INV-' . date('Y') . '-' . strtoupper(Str::random(6));

            $total_profit = 0;
            $item_discount_total = 0;

            //  $sale
            $sale = Sale::create([
                'invoice_no' => $invoice_no,
                'customer_id' => $request->customer_id ?: null,
                'branch_id' => 1,
                'user_id' => \Illuminate\Support\Facades\Auth::id() ?: 1,
                'sale_date' => $request->sale_date,
                'subtotal' => $request->subtotal,
                'item_discount' => 0,
                'cart_discount' => $request->discount_amount ?? 0,
                'taxable_amount' => $request->subtotal - ($request->discount_amount ?? 0),
                'tax_amount' => $request->tax_amount ?? 0,
                'total_amount' => $request->total_amount,
                'paid_amount' => $request->paid_amount ?? 0,
                'due_amount' => max($request->due_amount, 0),
                'change_amount' => $request->due_amount < 0 ? abs($request->due_amount) : 0,
                'profit' => 0,
                'status' => $request->status,
                'payment_status' => $request->payment_status,
                'note' => $request->note,
            ]);

            $itemsData = [];

            foreach ($request->items as $item) {
                $qty = $item['quantity'];
                $unit_price = $item['unit_price'];
                $cost_price = $item['cost_price'] ?? 0;
                $discount = $item['discount'] ?? 0;

                $subtotal = ($qty * $unit_price) - $discount;
                $item_profit = (($unit_price - $cost_price) * $qty) - $discount;

                $total_profit += $item_profit;
                $item_discount_total += $discount;

                $itemsData[] = [
                    'sale_id' => $sale->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'product_name' => $item['name'],
                    'quantity' => $qty,
                    'unit_price' => $unit_price,
                    'cost_price' => $cost_price,
                    'discount' => $discount,
                    'discount_type' => 'fixed',
                    'tax_amount' => 0,
                    'subtotal' => $subtotal,
                    'profit' => $item_profit,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];

                // Stock Deduction Logic
                if ($request->status === 'completed') {
                    $product = Product::find($item['product_id']);
                    if ($product) {
                        $product->stock_qty -= $qty;
                        $product->save();
                    }
                }
            }

            SaleItem::insert($itemsData);

            $sale->update([
                'item_discount' => $item_discount_total,
                'profit' => $total_profit - ($request->discount_amount ?? 0)
            ]);

            // Save Payment
            if ($request->paid_amount > 0) {
                SalePayment::create([
                    'sale_id' => $sale->id,
                    'amount' => $request->paid_amount,
                    'method' => $request->payment_method,
                    'paid_at' => now(),
                    'note' => 'Initial payment at POS',
                ]);
            }

            //  ADD TO REGISTER
            if ($request->paid_amount > 0 && strtolower($request->payment_method) === 'cash') {
                $activeRegister = CashRegister::where('user_id', \Illuminate\Support\Facades\Auth::id() ?: 1)->where('status', 'open')->first();

                if ($activeRegister) {
                    $sale->update(['cash_register_id' => $activeRegister->id]);

                    CashRegisterTransaction::create([
                        'register_id' => $activeRegister->id,
                        'type' => 'sale_in',
                        'amount' => $request->paid_amount,
                        'reference_id' => $sale->id,
                        'description' => 'Cash Sale - Inv: ' . $sale->invoice_no,
                        'performed_at' => now()
                    ]);
                }
            }

            //  Customer Ledger & Loyalty Points Logic
            if ($request->customer_id && $request->status === 'completed') {
                $customer = Customer::find($request->customer_id);
                if ($customer) {

                    // 1. Update Due Balance
                    if ($request->due_amount > 0) {
                        $customer->current_balance += $request->due_amount;
                    }

                    // 2. Deduct Redeemed Points
                    $redeemed = $request->redeemed_points ?? 0;
                    if ($redeemed > 0 && $customer->loyalty_points >= $redeemed) {
                        $customer->loyalty_points -= $redeemed;
                    }

                    // 3. Add Earned Points
                    // 1 point per 100tk spent
                    $earned = floor($request->total_amount / 100);
                    if ($earned > 0) {
                        $customer->loyalty_points += $earned;
                    }

                    $customer->save();
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Invoice ' . $invoice_no . ' created successfully!',
                'sale_id' => $sale->id
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }

    public function index(Request $request)
    {
       $query = Sale::with(['customer', 'user'])
        ->withExists(['items as has_returns' => function($q) {
            $q->join('sale_return_items', 'sale_items.id', '=', 'sale_return_items.sale_item_id');
        }])->latest('id');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('invoice_no', 'like', "%{$search}%")
                  ->orWhereHas('customer', function($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                  });
        }
        if ($request->filled('due_only') && $request->due_only == 'true') {
            $query->where('due_amount', '>', 0);
        }

        return response()->json([
            'success' => true,
            'sales' => $query->paginate(15)
        ]);
    }

  //Return Calculation
    public function show($id)
    {
        $sale = Sale::with([
            'customer',
            'user',
            'items',
            'payments'
        ])->findOrFail($id);

        // Calculate how many items are already returned
        $returnedItems = DB::table('sale_return_items')
            ->whereIn('sale_item_id', $sale->items->pluck('id'))
            ->select('sale_item_id', DB::raw('SUM(quantity) as total_returned'))
            ->groupBy('sale_item_id')
            ->pluck('total_returned', 'sale_item_id');

        // Add 'available_for_return' field to each item
        $sale->items->each(function ($item) use ($returnedItems) {
            $alreadyReturned = $returnedItems[$item->id] ?? 0;
            $item->already_returned = $alreadyReturned;
            $item->available_for_return = $item->quantity - $alreadyReturned;
        });

        return response()->json([
            'success' => true,
            'data' => $sale
        ]);
    }
    //  Due Collection
    public function addPayment(Request $request, $id)
    {
        $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|string',
        ]);
         if (strtolower($request->payment_method) === 'cash' && $request->paid_amount > 0) {
            $activeRegister = \App\Models\CashRegister::where('user_id', \Illuminate\Support\Facades\Auth::id() ?: 1)->where('status', 'open')->first();
            if (!$activeRegister) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please open a Cash Register first to accept cash payments!'
                ], 400);
            }

        }
        try {
            DB::beginTransaction();

            $sale = Sale::findOrFail($id);

            if ($request->amount > $sale->due_amount) {
                throw new \Exception("Payment amount cannot exceed the due amount of ৳" . $sale->due_amount);
            }

            //  Sale
            $sale->paid_amount += $request->amount;
            $sale->due_amount -= $request->amount;

            if ($sale->due_amount <= 0) {
                $sale->payment_status = 'paid';
                $sale->due_amount = 0; // Safety fallback
            } else {
                $sale->payment_status = 'partial';
            }
            $sale->save();

            //  Payment
            SalePayment::create([
                'sale_id' => $sale->id,
                'amount' => $request->amount,
                'method' => $request->payment_method,
                'reference' => $request->reference,
                'note' => $request->note,
                'paid_at' => now(),
            ]);
              if ($request->paid_amount > 0 && strtolower($request->payment_method) === 'cash') {
            $sale->update(['cash_register_id' => $activeRegister->id]);
            CashRegisterTransaction::create([
                'register_id' => $activeRegister->id,
                'type' => 'sale_in',
                'amount' => $request->paid_amount,
                'reference_id' => $sale->id,
                'description' => 'Cash Sale - Inv: ' . $sale->invoice_no,
                'performed_at' => now()
            ]);
        }


            // Customer Ledger
            if ($sale->customer_id) {
                $customer = Customer::find($sale->customer_id);
                if ($customer) {
                    $customer->current_balance -= $request->amount;
                    $customer->save();
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Payment of ৳' . number_format($request->amount, 2) . ' collected successfully!'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
    // Sale Delete / Void (PDF Logic: Reverse Stock & Customer Ledger)
    public function destroy($id)
    {
        try {
            DB::beginTransaction();
            $sale = Sale::with('items')->findOrFail($id);

            if ($sale->status === 'completed') {
                foreach ($sale->items as $item) {
                    if ($item->variant_id) {
                        ProductVariant::where('id', $item->variant_id)->increment('stock_qty', $item->quantity);
                    } else {
                        Product::where('id', $item->product_id)->increment('stock_qty', $item->quantity);
                    }
                }
            }

            if ($sale->customer_id && $sale->status === 'completed' && $sale->due_amount > 0) {
                $customer = Customer::find($sale->customer_id);
                if ($customer) {
                    $customer->decrement('current_balance', $sale->due_amount);
                }
            }

            $sale->items()->delete();
            $sale->payments()->delete();
            $sale->delete();

            DB::commit();
            return response()->json([
                'success' => true,
                'message' => 'Sale deleted and stock restored successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete sale: ' . $e->getMessage()
            ], 500);
        }
    }
    // Sale Update Logic (Revert old stock/balance -> Apply new stock/balance)
    public function update(Request $request, $id)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'sale_date' => 'required|date',
        ]);

        try {
            DB::beginTransaction();

            $sale = Sale::with('items')->findOrFail($id);

            //  Revert Old Data
            if ($sale->status === 'completed') {
                foreach ($sale->items as $item) {
                    if ($item->variant_id) {
                        ProductVariant::where('id', $item->variant_id)->increment('stock_qty', $item->quantity);
                    } else {
                        Product::where('id', $item->product_id)->increment('stock_qty', $item->quantity);
                    }
                }
            }
            if ($sale->customer_id && $sale->status === 'completed' && $sale->due_amount > 0) {
                Customer::where('id', $sale->customer_id)->decrement('current_balance', $sale->due_amount);
            }

            //  Delete Old Items
            $sale->items()->delete();

            //  Process New Data
            $total_profit = 0;
            $item_discount_total = 0;
            $itemsData = [];

            foreach ($request->items as $item) {
                $qty = $item['quantity'];
                $unit_price = $item['unit_price'];
                $cost_price = $item['cost_price'] ?? 0;
                $discount = $item['discount'] ?? 0;

                $subtotal = ($qty * $unit_price) - $discount;
                $item_profit = (($unit_price - $cost_price) * $qty) - $discount;

                $total_profit += $item_profit;
                $item_discount_total += $discount;

                $itemsData[] = [
                    'sale_id' => $sale->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'product_name' => $item['name'] ?? $item['product_name'],
                    'quantity' => $qty,
                    'unit_price' => $unit_price,
                    'cost_price' => $cost_price,
                    'discount' => $discount,
                    'discount_type' => 'fixed',
                    'tax_amount' => 0,
                    'subtotal' => $subtotal,
                    'profit' => $item_profit,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];

                // Deduct New Stock
                if ($request->status === 'completed') {
                    if (!empty($item['variant_id'])) {
                        ProductVariant::where('id', $item['variant_id'])->decrement('stock_qty', $qty);
                    } else {
                        Product::where('id', $item['product_id'])->decrement('stock_qty', $qty);
                    }
                }
            }

            SaleItem::insert($itemsData);

            //  Update Sale Record
            $due_amount = max($request->due_amount, 0);

            $sale->update([
                'customer_id' => $request->customer_id ?: null,
                'sale_date' => $request->sale_date,
                'subtotal' => $request->subtotal,
                'item_discount' => $item_discount_total,
                'cart_discount' => $request->discount_amount ?? 0,
                'taxable_amount' => $request->subtotal - ($request->discount_amount ?? 0),
                'tax_amount' => $request->tax_amount ?? 0,
                'total_amount' => $request->total_amount,
                'paid_amount' => $request->paid_amount ?? 0,
                'due_amount' => $due_amount,
                'change_amount' => $request->due_amount < 0 ? abs($request->due_amount) : 0,
                'profit' => $total_profit - ($request->discount_amount ?? 0),
                'status' => $request->status,
                'payment_status' => $request->payment_status,
                'note' => $request->note,
            ]);

            //  Update Customer Ledger
            if ($sale->customer_id && $sale->status === 'completed' && $due_amount > 0) {
                Customer::where('id', $sale->customer_id)->increment('current_balance', $due_amount);
            }

            DB::commit();
            return response()->json([
                'success' => true,
                'message' => 'Invoice updated successfully!'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }
}
