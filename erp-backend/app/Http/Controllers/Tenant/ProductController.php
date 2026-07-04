<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search');
        $fetchAll = $request->query('all');

        // 'variants' relation added for fetching variant details along with product
        $query = Product::with(['category', 'brand', 'unit', 'variants']);

        if ($search) {
            $query->where('name', 'like', "%{$search}%")
                ->orWhere('sku', 'like', "%{$search}%")
                ->orWhere('barcode', 'like', "%{$search}%");
        }

        if ($fetchAll) {
            return response()->json(['success' => true, 'data' => $query->get()]);
        }

        $products = $query->orderBy('id', 'desc')->paginate(10);
        return response()->json(['success' => true, 'products' => $products]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'unit_id' => 'required|exists:units,id',
            'featured_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $imagePath = null;
        if ($request->hasFile('featured_image')) {
            $imageName = time() . '_' . uniqid() . '.' . $request->featured_image->extension();
            $request->featured_image->move(public_path('uploads/products'), $imageName);
            $imagePath = 'uploads/products/' . $imageName;
        }

        $sku = $request->sku ?? 'SKU-' . strtoupper(Str::random(6));

        Product::create([
            'name' => $request->name,
            'slug' => Str::slug($request->name) . '-' . time(),
            'sku' => $sku,
            'barcode' => $request->barcode,
            'category_id' => $request->category_id,
            'brand_id' => $request->brand_id,
            'unit_id' => $request->unit_id,

            // Pricing & Stock
            'cost_price' => $request->cost_price ?? 0,
            'selling_price' => $request->selling_price ?? 0,
            'wholesale_price' => $request->wholesale_price,
            'stock_qty' => $request->stock_qty ?? 0,
            'alert_qty' => $request->alert_qty ?? 10,

            // Advanced Settings / Booleans
            'has_variants' => $request->boolean('has_variants'),
            'allow_negative_stock' => $request->boolean('allow_negative_stock'),
            'track_serial' => $request->boolean('track_serial'),
            'is_service' => $request->boolean('is_service'),

            // Extras
            'expiry_date' => $request->expiry_date,
            'description' => $request->description,
            'note' => $request->note,
            'featured_image' => $imagePath,
        ]);

        return response()->json(['success' => true, 'message' => 'Product created successfully']);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'unit_id' => 'required|exists:units,id',
            'featured_image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
        ]);

        $product = Product::findOrFail($id);
        $imagePath = $product->featured_image;

        if ($request->hasFile('featured_image')) {
            if ($product->featured_image && file_exists(public_path($product->featured_image))) {
                unlink(public_path($product->featured_image));
            }
            $imageName = time() . '_' . uniqid() . '.' . $request->featured_image->extension();
            $request->featured_image->move(public_path('uploads/products'), $imageName);
            $imagePath = 'uploads/products/' . $imageName;
        }

        $product->update([
            'name' => $request->name,
            'sku' => $request->sku ?? $product->sku,
            'barcode' => $request->barcode,
            'category_id' => $request->category_id,
            'brand_id' => $request->brand_id,
            'unit_id' => $request->unit_id,

            // Pricing & Stock
            'cost_price' => $request->cost_price ?? 0,
            'selling_price' => $request->selling_price ?? 0,
            'wholesale_price' => $request->wholesale_price,
            'stock_qty' => $request->stock_qty ?? 0,
            'alert_qty' => $request->alert_qty ?? 10,

            // Advanced Settings / Booleans
            'has_variants' => $request->boolean('has_variants'),
            'allow_negative_stock' => $request->boolean('allow_negative_stock'),
            'track_serial' => $request->boolean('track_serial'),
            'is_service' => $request->boolean('is_service'),

            // Extras
            'expiry_date' => $request->expiry_date,
            'description' => $request->description,
            'note' => $request->note,
            'featured_image' => $imagePath,
        ]);

        return response()->json(['success' => true, 'message' => 'Product updated successfully']);
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);
        if ($product->featured_image && file_exists(public_path($product->featured_image))) {
            unlink(public_path($product->featured_image));
        }
        $product->delete();
        return response()->json(['success' => true, 'message' => 'Product deleted successfully']);
    }

    // stock alert
    public function lowStock(Request $request)
    {
        // Simple Product which stock equals or less than alert_qty
        $simpleProducts = Product::with(['category', 'brand', 'unit'])
            ->where('has_variants', false)
            ->where('is_active', 1) // Ensure we only get active products
            ->whereColumn('stock_qty', '<=', 'alert_qty')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => 'p_' . $item->id,
                    'name' => $item->name,
                    'sku' => $item->sku,
                    'category' => $item->category->name ?? 'N/A',
                    'stock_qty' => (float) $item->stock_qty,
                    'alert_qty' => (float) $item->alert_qty,
                    'unit' => $item->unit->short_name ?? 'pcs',
                    'type' => 'Standard Product'
                ];
            });

        // Variant products logic updated to handle 0 alert_qty
        $variants = \App\Models\ProductVariant::with(['product.category', 'product.brand', 'product.unit'])
            ->where('is_active', 1)
            ->whereHas('product', function($q) {
                $q->where('is_active', 1)->where('has_variants', 1);
            })
            ->get()
            ->filter(function($variant) {
                // If variant alert_qty is 0 or less, fallback to the parent product's alert_qty
                $alertQty = $variant->alert_qty > 0 ? $variant->alert_qty : $variant->product->alert_qty;
                return $variant->stock_qty <= $alertQty;
            })
            ->map(function ($item) {
                $alertQty = $item->alert_qty > 0 ? $item->alert_qty : $item->product->alert_qty;
                return [
                    'id' => 'v_' . $item->id,
                    'name' => $item->product->name . ' - ' . $item->name, // Format name cleanly
                    'sku' => $item->sku,
                    'category' => $item->product->category->name ?? 'N/A',
                    'stock_qty' => (float) $item->stock_qty,
                    'alert_qty' => (float) $alertQty, // Use the resolved alert quantity
                    'unit' => $item->product->unit->short_name ?? 'pcs',
                    'type' => 'Product Variant'
                ];
            });

        // comparing two list the lowest list will upper
        $lowStocks = $simpleProducts->concat($variants)->sortBy('stock_qty')->values();

        return response()->json(['success' => true, 'data' => $lowStocks]);
    }
   // Expire date tracking
    public function expiringSoon(Request $request)
    {
        $products = Product::with(['category', 'brand', 'unit', 'variants'])
            ->whereNotNull('expiry_date')
            ->orderBy('expiry_date', 'asc')
            ->get()
            ->map(function ($item) {
                $expiry = \Carbon\Carbon::parse($item->expiry_date)->startOfDay();
                $now = \Carbon\Carbon::now()->startOfDay();

                // Calculate difference in days
                $daysLeft = $now->diffInDays($expiry, false);

                $totalStock = $item->has_variants ? $item->variants->sum('stock_qty') : $item->stock_qty;

                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'sku' => $item->sku,
                    'category' => $item->category->name ?? 'N/A',
                    'stock_qty' => (float) $totalStock,
                    'unit' => $item->unit->short_name ?? 'pcs',
                    'expiry_date' => $item->expiry_date,
                    'days_left' => (int) $daysLeft
                ];
            });

        return response()->json(['success' => true, 'data' => $products]);
    }
}
