<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\ProductSerial;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductSerialController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search');

        $serials = ProductSerial::with(['product', 'variant', 'branch'])
            ->when($search, function ($query, $search) {
                return $query->where('serial_number', 'like', "%{$search}%")
                             ->orWhereHas('product', function($q) use ($search) {
                                 $q->where('name', 'like', "%{$search}%");
                             });
            })
            ->orderBy('id', 'desc')
            ->paginate(15);

        return response()->json(['success' => true, 'serials' => $serials]);
    }

    // Only fetch products that have track_serial = true
    public function trackableProducts()
    {
        $products = Product::with(['variants'])
            ->where('track_serial', true)
            ->get();

        return response()->json(['success' => true, 'data' => $products]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'branch_id' => 'required|exists:branches,id',
            'serials' => 'required|array|min:1', // Can add multiple serials at once
            'serials.*' => 'required|string|unique:product_serials,serial_number',
        ]);

        $inserted = 0;
        foreach ($request->serials as $serialNumber) {
            ProductSerial::create([
                'product_id' => $request->product_id,
                'variant_id' => $request->variant_id,
                'branch_id' => $request->branch_id,
                'serial_number' => $serialNumber,
                'status' => 'available',
            ]);
            $inserted++;
        }

        return response()->json(['success' => true, 'message' => "Successfully added {$inserted} serial number(s)"]);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:available,sold,returned,damaged']);
        $serial = ProductSerial::findOrFail($id);
        $serial->update(['status' => $request->status]);

        return response()->json(['success' => true, 'message' => 'Status updated successfully']);
    }

    public function destroy($id)
    {
        ProductSerial::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Serial removed successfully']);
    }
}
