<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\StockTransfer;
use App\Models\StockTransferItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class StockTransferController extends Controller
{
    public function index(Request $request)
    {
        $transfers = StockTransfer::with(['fromBranch', 'toBranch', 'sentBy', 'items.product', 'items.variant'])
            ->orderBy('id', 'desc')
            ->paginate(10);

        return response()->json(['success' => true, 'transfers' => $transfers]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'from_branch_id' => 'required|exists:branches,id',
            'to_branch_id' => 'required|exists:branches,id|different:from_branch_id',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|numeric|min:0.01',
        ]);

        DB::beginTransaction();

        try {
            $transfer = StockTransfer::create([
                'reference_no' => 'TRF-' . date('Ymd') . '-' . rand(1000, 9999),
                'from_branch_id' => $request->from_branch_id,
                'to_branch_id' => $request->to_branch_id,
                'status' => 'pending',
                'note' => $request->note,
                'sent_by' => Auth::id() ?? 1,
            ]);

            foreach ($request->items as $item) {
                StockTransferItem::create([
                    'transfer_id' => $transfer->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'] ?? null,
                    'quantity' => $item['quantity'],
                ]);
            }

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Stock transfer created successfully']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => 'Failed to create transfer: ' . $e->getMessage()], 500);
        }
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:in_transit,completed,cancelled',
        ]);

        $transfer = StockTransfer::findOrFail($id);

        $updateData = ['status' => $request->status];

        if ($request->status === 'in_transit') {
            $updateData['shipped_at'] = now();
        } elseif ($request->status === 'completed') {
            $updateData['received_at'] = now();
            $updateData['received_by'] = Auth::id() ?? 1;
        }

        $transfer->update($updateData);

        return response()->json(['success' => true, 'message' => 'Transfer status updated to ' . $request->status]);
    }
}
