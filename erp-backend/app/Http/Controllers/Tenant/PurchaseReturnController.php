<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\PurchaseReturn;
use App\Models\PurchaseReturnItem;
use App\Models\Purchase;
use App\Models\Product;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PurchaseReturnController extends Controller
{
    public function index(Request $request)
    {
        $returns = PurchaseReturn::with(['supplier', 'purchase', 'items.product'])
            ->orderBy('id', 'desc')
            ->paginate(15);

        return response()->json(['success' => true, 'data' => $returns]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'purchase_id' => 'required|exists:purchases,id',
            'return_date' => 'required|date',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.return_qty' => 'required|numeric|min:0.01',
        ]);

        try {
            DB::beginTransaction();

            $purchase = Purchase::findOrFail($request->purchase_id);
            $totalReturnAmount = 0;
            $itemsData = [];

            foreach ($request->items as $item) {
                if ($item['return_qty'] <= 0) continue;

                $subtotal = $item['return_qty'] * $item['unit_cost'];
                $totalReturnAmount += $subtotal;

                $itemsData[] = [
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'quantity' => $item['return_qty'],
                    'unit_cost' => $item['unit_cost'],
                    'subtotal' => $subtotal,
                ];

                // 1. Decrease Stock [Logic Ref: 2.2]
                $product = Product::find($item['product_id']);
                if ($product) {
                    $product->stock_qty -= $item['return_qty'];
                    $product->save();
                }
            }

            if ($totalReturnAmount <= 0) {
                throw new \Exception("Total return amount must be greater than zero.");
            }

            // 2. Create Return Record
            $purchaseReturn = PurchaseReturn::create([
                'reference_no' => 'PRN-' . strtoupper(Str::random(6)),
                'purchase_id' => $purchase->id,
                'supplier_id' => $purchase->supplier_id,
                'user_id' => 1, // Defaulting for now
                'return_date' => $request->return_date,
                'total_amount' => $totalReturnAmount,
                'status' => 'completed',
                'note' => $request->note,
            ]);

            // Save Items
            foreach ($itemsData as &$data) {
                $data['return_id'] = $purchaseReturn->id;
                $data['created_at'] = now();
                $data['updated_at'] = now();
            }
            PurchaseReturnItem::insert($itemsData);

            // 3. Decrease Supplier Payable Balance [Logic Ref: 2.4]
            $supplier = Supplier::find($purchase->supplier_id);
            if ($supplier) {
                $supplier->current_balance -= $totalReturnAmount;
                $supplier->save();
            }

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Purchase return processed successfully.']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
