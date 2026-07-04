<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductVariantController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search');

        $variants = ProductVariant::with('product')
            ->when($search, function ($query, $search) {
                return $query->where('name', 'like', "%{$search}%")
                             ->orWhere('sku', 'like', "%{$search}%")
                             ->orWhereHas('product', function($q) use ($search) {
                                 $q->where('name', 'like', "%{$search}%");
                             });
            })
            ->orderBy('id', 'desc')
            ->paginate($request->query('per_page', 10));

        return response()->json(['success' => true, 'variants' => $variants]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'name' => 'required|string|max:255',
            'sku' => 'nullable|string|max:100|unique:product_variants,sku',
            'cost_price' => 'required|numeric|min:0',
            'selling_price' => 'required|numeric|min:0',
            'wholesale_price' => 'nullable|numeric|min:0',
            'stock_qty' => 'required|numeric|min:0',
            'alert_qty' => 'required|numeric|min:0',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',

        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imageName = time() . '_' . uniqid() . '.' . $request->image->extension();
            $request->image->move(public_path('uploads/variants'), $imageName);
            $imagePath = 'uploads/variants/' . $imageName;
        }

        ProductVariant::create([
            'product_id' => $request->product_id,
            'name' => $request->name,
            'sku' => $request->sku ?? 'VAR-' . strtoupper(Str::random(6)),
            'barcode' => $request->barcode,
            'cost_price' => $request->cost_price,
            'selling_price' => $request->selling_price,
            'wholesale_price' => $request->wholesale_price,
            'stock_qty' => $request->stock_qty,
            'alert_qty' => $request->alert_qty,
            'image' => $imagePath,
            'sort_order' => $request->sort_order ?? 0,

        ]);

        // Auto-update parent product flag
        Product::where('id', $request->product_id)->update(['has_variants' => true]);

        return response()->json(['success' => true, 'message' => 'Variant created successfully']);
    }

    public function update(Request $request, $id)
    {
        $variant = ProductVariant::findOrFail($id);

        $request->validate([
            'product_id' => 'required|exists:products,id',
            'name' => 'required|string|max:255',
            'sku' => 'nullable|string|max:100|unique:product_variants,sku,' . $id,
            'cost_price' => 'required|numeric|min:0',
            'selling_price' => 'required|numeric|min:0',
            'wholesale_price' => 'nullable|numeric|min:0',
            'stock_qty' => 'required|numeric|min:0',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $imagePath = $variant->image;
        if ($request->hasFile('image')) {
            if ($variant->image && file_exists(public_path($variant->image))) {
                unlink(public_path($variant->image));
            }
            $imageName = time() . '_' . uniqid() . '.' . $request->image->extension();
            $request->image->move(public_path('uploads/variants'), $imageName);
            $imagePath = 'uploads/variants/' . $imageName;
        }

        $variant->update([
            'product_id' => $request->product_id,
            'name' => $request->name,
            'sku' => $request->sku,
            'barcode' => $request->barcode,
            'cost_price' => $request->cost_price,
            'selling_price' => $request->selling_price,
            'wholesale_price' => $request->wholesale_price,
            'stock_qty' => $request->stock_qty,
            'alert_qty' => $request->alert_qty,
            'image' => $imagePath,
            'sort_order' => $request->sort_order ?? 0,
        ]);

        return response()->json(['success' => true, 'message' => 'Variant updated successfully']);
    }

    public function destroy($id)
    {
        $variant = ProductVariant::findOrFail($id);
        $productId = $variant->product_id;

        if ($variant->image && file_exists(public_path($variant->image))) {
            unlink(public_path($variant->image));
        }
        $variant->delete();

        // Check if parent product still has variants, if not, update flag
        if (ProductVariant::where('product_id', $productId)->count() === 0) {
            Product::where('id', $productId)->update(['has_variants' => false]);
        }

        return response()->json(['success' => true, 'message' => 'Variant deleted successfully']);
    }
}
