<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\StockAdjustment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StockAdjustmentController extends Controller
{
    public function index(Request $request)
    {
        $adjustments = StockAdjustment::with(['product', 'variant', 'branch', 'user'])
            ->orderBy('id', 'desc')
            ->paginate(10);

        return response()->json(['success' => true, 'adjustments' => $adjustments]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'branch_id' => 'required|exists:branches,id',
            'product_id' => 'required|exists:products,id',
            'variant_id' => 'nullable|exists:product_variants,id',
            'type' => 'required|in:addition,deduction',
            'quantity' => 'required|numeric|min:0.01',
            'reason' => 'required|string',
        ]);

        StockAdjustment::create([
            'reference_no' => 'ADJ-' . date('Ymd') . '-' . rand(1000, 9999),
            'branch_id' => $request->branch_id,
            'product_id' => $request->product_id,
            'variant_id' => $request->variant_id,
            'type' => $request->type,
            'quantity' => $request->quantity,
            'reason' => $request->reason,
            'user_id' => Auth::id() ?? 1, // Get logged in user
        ]);

        return response()->json(['success' => true, 'message' => 'Stock adjusted successfully']);
    }
}
