<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\SupplierPayment;
use App\Models\Purchase;
use App\Models\PurchaseItem;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\CashRegister;
use App\Models\CashRegisterTransaction;
use Illuminate\Support\Facades\Auth;


class PurchaseController extends Controller
{
    // Fetch all purchases for the list page
    public function index(Request $request)
    {
        $search = $request->query('search');

        $query = Purchase::with(['supplier', 'items.product']);

        if ($search) {
            $query->where('reference_no', 'like', "%{$search}%")
                  ->orWhereHas('supplier', function ($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%");
                  });

        }
        // Filter only due purchases if requested
        if ($request->query('due_only') == 'true') {
            $query->whereIn('payment_status', ['partial', 'unpaid'])
                  ->where('due_amount', '>', 0);
        }

        $purchases = $query->orderBy('id', 'desc')->paginate(15);
        return response()->json(['success' => true, 'purchases' => $purchases]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'purchase_date' => 'required|date',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit_cost' => 'required|numeric|min:0',
            'paid_amount' => 'nullable|numeric|min:0',
        ]);
        if (strtolower($request->payment_method ?? 'cash') === 'cash' && ($request->paid_amount ?? 0) > 0) {
            $activeRegister = CashRegister::where('user_id', Auth::id() ?: 1)->where('status', 'open')->first();
            if (!$activeRegister) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please open a Cash Register first to make cash purchases!'
                ], 400);
            }
        }

        try {
            DB::beginTransaction();

            $subtotal = 0;
            $itemsData = [];

            // 1. Prepare Items & Calculate Subtotal
            foreach ($request->items as $item) {
                $qty = $item['quantity'];
                $cost = $item['unit_cost'];
                $itemDiscount = $item['discount'] ?? 0;

                $itemSubtotal = ($qty * $cost) - $itemDiscount;
                $subtotal += $itemSubtotal;

                $itemsData[] = [
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'quantity' => $qty,
                    'unit_cost' => $cost,
                    'discount' => $itemDiscount,
                    'subtotal' => $itemSubtotal,
                    'expiry_date' => $item['expiry_date'] ?? null,
                    'batch_no' => $item['batch_no'] ?? null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }

            // 2. Extra Charges & Grand Total
            $discount = $request->discount_amount ?? 0;
            $tax = $request->tax_amount ?? 0;
            $shipping = $request->shipping_cost ?? 0;
            $other = $request->other_charges ?? 0;

            $total_amount = ($subtotal - $discount) + $tax + $shipping + $other;
            $paid_amount = $request->paid_amount ?? 0;
            $due_amount = $total_amount - $paid_amount;

            // 3. Status Determination
            if ($paid_amount >= $total_amount) {
                $payment_status = 'paid';
            } elseif ($paid_amount > 0) {
                $payment_status = 'partial';
            } else {
                $payment_status = 'unpaid';
            }

            // 4. Create Purchase
            $purchase = Purchase::create([
                'reference_no' => $request->reference_no ?? 'PO-' . strtoupper(Str::random(8)),
                'supplier_id' => $request->supplier_id,
                'branch_id' => 1, // Defaulting for now
                'user_id' => 1,   // Defaulting for now
                'purchase_date' => $request->purchase_date,
                'subtotal' => $subtotal,
                'discount_amount' => $discount,
                'tax_amount' => $tax,
                'shipping_cost' => $shipping,
                'other_charges' => $other,
                'total_amount' => $total_amount,
                'paid_amount' => $paid_amount,
                'due_amount' => $due_amount,
                'status' => $request->status ?? 'received',
                'payment_status' => $payment_status,
                'note' => $request->note,
            ]);
            if (strtolower($request->payment_method) === 'cash' && $request->paid_amount > 0) {
            $activeRegister = CashRegister::where('user_id', Auth::id())->where('status', 'open')->first();
            CashRegisterTransaction::create([
                'register_id' => $activeRegister->id,
                'type' => 'cash_out',
                'amount' => $request->paid_amount,
                'reference_id' => $purchase->id,
                'description' => 'Supplier Payment (Cash)',
                'performed_at' => now()
            ]);
        }

            // 5. Save Items & Update Stock (If received)
            foreach ($itemsData as &$itemData) {
                $itemData['purchase_id'] = $purchase->id;

                if ($purchase->status === 'received') {
                    $product = Product::find($itemData['product_id']);
                    $product->stock_qty += $itemData['quantity'];
                    $product->cost_price = $itemData['unit_cost'];
                    $product->save();
                }
            }
            PurchaseItem::insert($itemsData);

           // 6. Update Supplier Ledger & Record Initial Payment
            $supplier = Supplier::find($request->supplier_id);
            if ($supplier) {

                if ($due_amount > 0) {
                    $supplier->current_balance += $due_amount;
                    $supplier->save();
                }

                // Payment History
                if ($paid_amount > 0) {
                    \App\Models\SupplierPayment::create([
                        'supplier_id' => $supplier->id,
                        'user_id' => 1, // Default User
                        'amount' => $paid_amount,
                        'payment_date' => $request->purchase_date,
                        'method' => 'cash', // Default method for initial purchase payment
                        'reference' => 'PO: ' . $purchase->reference_no,
                        'note' => 'Initial payment during purchase creation'
                    ]);

                    // Purchase Payment
                    \App\Models\PurchasePayment::create([
                        'purchase_id' => $purchase->id,
                        'user_id' => 1,
                        'amount' => $paid_amount,
                        'payment_method' => 'cash',
                        'payment_date' => $request->purchase_date,
                        'reference' => 'Initial Payment',
                        'note' => 'Paid while creating purchase',
                    ]);
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Purchase created successfully.',
                'purchase_id' => $purchase->id
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }

    // View specific purchase details
    public function show($id)
    {
        $purchase = Purchase::with(['supplier', 'items.product'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $purchase]);
    }

    // Update an existing Purchase Order
    public function update(Request $request, $id)
    {
        $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'purchase_date' => 'required|date',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|numeric|min:0.01',
            'items.*.unit_cost' => 'required|numeric|min:0',
        ]);

        try {
            DB::beginTransaction();

            $purchase = Purchase::with('items')->findOrFail($id);
            $old_supplier_id = $purchase->supplier_id;
            $old_due_amount = $purchase->due_amount;
            $old_status = $purchase->status;

            // ==========================================
            // 1. REVERT OLD DATA
            // ==========================================


            if ($old_due_amount > 0) {
                $old_supplier = Supplier::find($old_supplier_id);
                if ($old_supplier) {
                    $old_supplier->current_balance -= $old_due_amount;
                    $old_supplier->save();
                }
            }

            if ($old_status === 'received') {
                foreach ($purchase->items as $item) {
                    $product = Product::find($item->product_id);
                    if ($product) {
                        $product->stock_qty -= $item->quantity;
                        $product->save();
                    }
                }
            }

            PurchaseItem::where('purchase_id', $id)->delete();

            // ==========================================
            // 2. CALCULATE NEW DATA
            // ==========================================
            $subtotal = 0;
            $itemsData = [];

            foreach ($request->items as $item) {
                $qty = $item['quantity'];
                $cost = $item['unit_cost'];
                $itemDiscount = $item['discount'] ?? 0;
                $itemSubtotal = ($qty * $cost) - $itemDiscount;
                $subtotal += $itemSubtotal;

                $itemsData[] = [
                    'purchase_id' => $purchase->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'quantity' => $qty,
                    'unit_cost' => $cost,
                    'discount' => $itemDiscount,
                    'subtotal' => $itemSubtotal,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }

            $discount = $request->discount_amount ?? 0;
            $tax = $request->tax_amount ?? 0;
            $shipping = $request->shipping_cost ?? 0;
            $other = $request->other_charges ?? 0;

            $total_amount = ($subtotal - $discount) + $tax + $shipping + $other;
            $paid_amount = $request->paid_amount ?? 0;
            $due_amount = $total_amount - $paid_amount;

            $payment_status = 'unpaid';
            if ($paid_amount >= $total_amount) {
                $payment_status = 'paid';
            } elseif ($paid_amount > 0) {
                $payment_status = 'partial';
            }

            // ==========================================
            // 3. APPLY NEW DATA
            // ==========================================

            $purchase->update([
                'supplier_id' => $request->supplier_id,
                'purchase_date' => $request->purchase_date,
                'subtotal' => $subtotal,
                'discount_amount' => $discount,
                'tax_amount' => $tax,
                'shipping_cost' => $shipping,
                'other_charges' => $other,
                'total_amount' => $total_amount,
                'paid_amount' => $paid_amount,
                'due_amount' => $due_amount,
                'status' => $request->status ?? 'received',
                'payment_status' => $payment_status,
                'reference_no' => $request->reference_no ?? $purchase->reference_no,
                'note' => $request->note,
            ]);


            PurchaseItem::insert($itemsData);


            if ($purchase->status === 'received') {
                foreach ($itemsData as $itemData) {
                    $product = Product::find($itemData['product_id']);
                    if ($product) {
                        $product->stock_qty += $itemData['quantity'];
                        $product->cost_price = $itemData['unit_cost'];
                        $product->save();
                    }
                }
            }


            if ($due_amount > 0) {
                $new_supplier = Supplier::find($request->supplier_id);
                if ($new_supplier) {
                    $new_supplier->current_balance += $due_amount;
                    $new_supplier->save();
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Purchase order updated successfully!'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }
    // ==========================================
    // ADD PURCHASE PAYMENT (DUE COLLECTION)
    // ==========================================
    public function addPayment(Request $request, $id)
    {
        $request->validate([
            'amount' => 'required|numeric|min:0.01',
            'payment_method' => 'required|string',
            'payment_date' => 'required|date',
        ]);
        if (strtolower($request->payment_method) === 'cash') {
            $activeRegister = CashRegister::where('user_id', Auth::id() ?: 1)->where('status', 'open')->first();
            if (!$activeRegister) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please open a Cash Register first to make cash payments!'
                ], 400);
            }
        }


        try {
            DB::beginTransaction();

            $purchase = Purchase::findOrFail($id);

            if ($purchase->due_amount < $request->amount) {
                throw new \Exception('Payment amount cannot exceed the due amount.');
            }

            // 1. Record Payment
            \App\Models\PurchasePayment::create([
                'purchase_id' => $purchase->id,
                'user_id' => 1, // Defaulting to 1 for now
                'amount' => $request->amount,
                'payment_method' => $request->payment_method,
                'payment_date' => $request->payment_date,
                'reference' => $request->reference,
                'note' => $request->note,
            ]);


            // 2. Update Purchase Record
            $purchase->paid_amount += $request->amount;
            $purchase->due_amount -= $request->amount;

            if ($purchase->due_amount <= 0) {
                $purchase->payment_status = 'paid';
            } elseif ($purchase->paid_amount > 0) {
                $purchase->payment_status = 'partial';
            }
            $purchase->save();

           // 3. Update Supplier Ledger (Decrease Payable)
            $supplier = Supplier::find($purchase->supplier_id);
            if ($supplier) {

                $supplier->current_balance -= $request->amount;
                $supplier->save();

                SupplierPayment::create([
                    'supplier_id' => $supplier->id,
                    'user_id' => 1, // Default for now
                    'amount' => $request->amount,
                    'payment_date' => $request->payment_date,
                    'method' => $request->payment_method,
                    'reference' => 'PO: ' . $purchase->reference_no . ($request->reference ? ' | Ref: ' . $request->reference : ''),
                    'note' => $request->note ?? 'Payment against Purchase Order',
                ]);
                 if (strtolower($request->payment_method) === 'cash' && $request->paid_amount > 0) {
            $activeRegister = CashRegister::where('user_id', Auth::id())->where('status', 'open')->first();
            CashRegisterTransaction::create([
                'register_id' => $activeRegister->id,
                'type' => 'cash_out',
                'amount' => $request->paid_amount,
                'reference_id' => $purchase->id,
                'description' => 'Supplier Payment (Cash)',
                'performed_at' => now()
            ]);
        }


            }
            DB::commit();
            return response()->json(['success' => true, 'message' => 'Payment recorded successfully']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 400);
        }
    }
    // ==========================================
    // GOODS RECEIPT NOTE (GRN) / RECEIVE GOODS
    // ==========================================
    public function markAsReceived(Request $request, $id)
    {
        try {
            DB::beginTransaction();

            $purchase = Purchase::with('items.product')->findOrFail($id);

            if ($purchase->status === 'received') {
                return response()->json(['success' => false, 'message' => 'Goods are already received for this order.'], 400);
            }

            // Update Inventory Stock [Logic Ref: 2.2]
            foreach ($purchase->items as $item) {
                if ($item->product) {
                    $item->product->stock_qty += $item->quantity;
                    // Optional: Update cost_price
                    $item->product->cost_price = $item->unit_cost;
                    $item->product->save();
                }
            }

            // Update Purchase Status
            $purchase->status = 'received';
            $purchase->save();

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Goods received successfully. Stock updated!']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }
}
