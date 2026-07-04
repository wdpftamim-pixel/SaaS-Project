<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\DeliveryNote;
use App\Models\DeliveryNoteItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class DeliveryNoteController extends Controller
{
    public function index(Request $request)
    {
        $query = DeliveryNote::with(['customer', 'user', 'sale'])->latest('id');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('delivery_no', 'like', "%{$search}%")
                  ->orWhereHas('customer', function($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                  });
        }

        return response()->json([
            'success' => true,
            'delivery_notes' => $query->paginate(15)
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'items' => 'required|array|min:1',
            'delivery_date' => 'required|date',
        ]);

        try {
            DB::beginTransaction();

            $lastNote = DeliveryNote::latest('id')->first();
            $delivery_no = 'DEL-' . date('Y') . '-' . str_pad(($lastNote ? $lastNote->id + 1 : 1), 4, '0', STR_PAD_LEFT);

            $deliveryNote = DeliveryNote::create([
                'delivery_no' => $delivery_no,
                'sale_id' => $request->sale_id ?: null,
                'customer_id' => $request->customer_id,
                'user_id' => Auth::id() ?: 1,
                'delivery_date' => $request->delivery_date,
                'status' => $request->status ?? 'pending',
                'shipping_address' => $request->shipping_address,
                'note' => $request->note,
            ]);

            $itemsData = [];
            foreach ($request->items as $item) {
                $itemsData[] = [
                    'delivery_note_id' => $deliveryNote->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'product_name' => $item['name'],
                    'quantity' => $item['quantity'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
            DeliveryNoteItem::insert($itemsData);

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Delivery Note created successfully!']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function show($id)
    {
        $deliveryNote = DeliveryNote::with(['customer', 'user', 'items', 'sale'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $deliveryNote]);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:pending,delivered,cancelled']);
        try {
            $deliveryNote = DeliveryNote::findOrFail($id);
            $deliveryNote->update(['status' => $request->status]);
            return response()->json(['success' => true, 'message' => 'Status updated to ' . ucfirst($request->status)]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        $deliveryNote = DeliveryNote::findOrFail($id);
        $deliveryNote->items()->delete();
        $deliveryNote->delete();
        return response()->json(['success' => true, 'message' => 'Delivery Note deleted successfully!']);
    }
}
