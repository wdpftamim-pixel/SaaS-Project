<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ProformaInvoice;
use App\Models\ProformaInvoiceItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class ProformaInvoiceController extends Controller
{
    public function index(Request $request)
    {
        $query = ProformaInvoice::with(['customer', 'user'])->latest('id');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('proforma_no', 'like', "%{$search}%")
                  ->orWhereHas('customer', function($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                  });
        }

        return response()->json([
            'success' => true,
            'proforma_invoices' => $query->paginate(15)
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'issue_date' => 'required|date',
        ]);

        try {
            DB::beginTransaction();

            $lastInvoice = ProformaInvoice::latest('id')->first();
            $proforma_no = 'PRO-' . date('Y') . '-' . str_pad(($lastInvoice ? $lastInvoice->id + 1 : 1), 4, '0', STR_PAD_LEFT);

            $proforma = ProformaInvoice::create([
                'proforma_no' => $proforma_no,
                'customer_id' => $request->customer_id ?: null,
                'user_id' => Auth::id() ?: 1,
                'issue_date' => $request->issue_date,
                'expiry_date' => $request->expiry_date,
                'subtotal' => $request->subtotal,
                'discount_amount' => $request->discount_amount ?? 0,
                'tax_amount' => $request->tax_amount ?? 0,
                'shipping_cost' => $request->shipping_cost ?? 0,
                'total_amount' => $request->total_amount,
                'status' => $request->status ?? 'draft',
                'note' => $request->note,
            ]);

            $itemsData = [];
            foreach ($request->items as $item) {
                $itemsData[] = [
                    'proforma_id' => $proforma->id,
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
            ProformaInvoiceItem::insert($itemsData);

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Proforma Invoice created successfully!']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function show($id)
    {
        $proforma = ProformaInvoice::with(['customer', 'user', 'items'])->findOrFail($id);
        return response()->json(['success' => true, 'data' => $proforma]);
    }

    public function destroy($id)
    {
        $proforma = ProformaInvoice::findOrFail($id);
        $proforma->items()->delete();
        $proforma->delete();
        return response()->json(['success' => true, 'message' => 'Proforma Invoice deleted successfully!']);
    }
    // Status Change Logic
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:draft,sent,accepted,cancelled'
        ]);

        try {
            $proforma = ProformaInvoice::findOrFail($id);
            $proforma->update(['status' => $request->status]);

            return response()->json([
                'success' => true,
                'message' => 'Proforma Invoice marked as ' . ucfirst($request->status)
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
