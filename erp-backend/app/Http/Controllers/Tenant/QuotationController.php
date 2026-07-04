<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Quotation;
use App\Models\QuotationItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class QuotationController extends Controller
{

    public function index(Request $request)
    {
        $query = Quotation::with(['customer', 'user'])->latest('id');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('quotation_no', 'like', "%{$search}%")
                  ->orWhereHas('customer', function($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                  });
        }

        return response()->json([
            'success' => true,
            'quotations' => $query->paginate(15)
        ]);
    }

    // No Stock/Balance Deduction
    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'quotation_date' => 'required|date',
        ]);

        try {
            DB::beginTransaction();

            $lastQuotation = Quotation::latest('id')->first();
            $quotation_no = 'QTN-' . date('Y') . '-' . str_pad(($lastQuotation ? $lastQuotation->id + 1 : 1), 4, '0', STR_PAD_LEFT);

            $quotation = Quotation::create([
                'quotation_no' => $quotation_no,
                'customer_id' => $request->customer_id ?: null,
                'user_id' => Auth::id() ?: 1,
                'quotation_date' => $request->quotation_date,
                'expiry_date' => $request->expiry_date,
                'subtotal' => $request->subtotal,
                'discount_amount' => $request->discount_amount ?? 0,
                'tax_amount' => $request->tax_amount ?? 0,
                'total_amount' => $request->total_amount,
                'status' => $request->status ?? 'pending',
                'note' => $request->note,
            ]);

            $itemsData = [];
            foreach ($request->items as $item) {
                $itemsData[] = [
                    'quotation_id' => $quotation->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'product_name' => $item['name'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'discount' => $item['discount'] ?? 0,
                    'subtotal' => ($item['quantity'] * $item['unit_price']) - ($item['discount'] ?? 0),
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
            QuotationItem::insert($itemsData);

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Quotation created successfully!']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }


    public function show($id)
    {
        $quotation = Quotation::with(['customer', 'user', 'items'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $quotation]);
    }

    public function destroy($id)
    {
        $quotation = Quotation::findOrFail($id);
        $quotation->items()->delete();
        $quotation->delete();
        return response()->json(['success' => true, 'message' => 'Quotation deleted successfully!']);
    }
    // Status Change Logic for Quotation
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,sent,accepted,rejected'
        ]);

        try {
            $quotation = Quotation::findOrFail($id);
            $quotation->update(['status' => $request->status]);

            return response()->json([
                'success' => true,
                'message' => 'Quotation marked as ' . ucfirst($request->status)
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
