<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\HeldOrder;
use App\Models\HeldOrderItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class HeldOrderController extends Controller
{
    //  Hold Order
    public function index()
    {
        $orders = HeldOrder::with(['customer', 'user'])
                    ->withCount('items')
                    ->latest()
                    ->get();
        return response()->json(['success' => true, 'data' => $orders]);
    }

    // Order Hold
    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'subtotal' => 'required|numeric'
        ]);

        try {
            DB::beginTransaction();

            $order = HeldOrder::create([
                'reference' => 'HLD-' . strtoupper(substr(uniqid(), -6)),
                'customer_id' => $request->customer_id,
                'user_id' => Auth::id() ?: 1,
                'branch_id' => 1,
                'note' => $request->note,
                'subtotal' => $request->subtotal,
            ]);

            $items = [];
            foreach($request->items as $item) {
                $items[] = [
                    'held_order_id' => $order->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'discount' => $item['discount'] ?? 0,
                    'created_at' => now(),
                    'updated_at' => now()
                ];
            }
            HeldOrderItem::insert($items);

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Order parked successfully!']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // Recall  Order
    public function show($id)
    {
        $order = HeldOrder::with(['customer', 'items.product', 'items.variant'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $order]);
    }

    //  Hold Order
    public function destroy($id)
    {
        $order = HeldOrder::findOrFail($id);
        $order->items()->delete();
        $order->delete();
        return response()->json(['success' => true, 'message' => 'Draft order removed!']);
    }
}
