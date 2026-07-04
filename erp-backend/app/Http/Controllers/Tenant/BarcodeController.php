<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;

class BarcodeController extends Controller
{
    public function search(Request $request)
    {
        $q = $request->query('search');

        if (!$q) {
            return response()->json(['success' => true, 'data' => []]);
        }

        // 1. Search simple products (has_variants = false)
        $products = Product::where('has_variants', false)
            ->where(function($query) use ($q) {
                $query->where('name', 'like', "%{$q}%")
                      ->orWhere('sku', 'like', "%{$q}%")
                      ->orWhere('barcode', 'like', "%{$q}%");
            })
            ->limit(10)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => 'p_' . $item->id,
                    'name' => $item->name,
                    'sku' => $item->sku,
                    'barcode' => $item->barcode ?? $item->sku, // Fallback to SKU if barcode is null
                    'price' => $item->selling_price,
                    'type' => 'Standard Product'
                ];
            });

        // 2. Search product variants
        $variants = ProductVariant::with('product')
            ->where(function($query) use ($q) {
                $query->where('name', 'like', "%{$q}%")
                      ->orWhere('sku', 'like', "%{$q}%")
                      ->orWhere('barcode', 'like', "%{$q}%")
                      ->orWhereHas('product', function($subQ) use ($q) {
                          $subQ->where('name', 'like', "%{$q}%");
                      });
            })
            ->limit(10)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => 'v_' . $item->id,
                    'name' => $item->product->name . ' (' . $item->name . ')',
                    'sku' => $item->sku,
                    'barcode' => $item->barcode ?? $item->sku,
                    'price' => $item->selling_price,
                    'type' => 'Variant'
                ];
            });

        // Merge both collections
        $results = $products->concat($variants)->filter(function ($item) {
            return !empty($item['barcode']); // Only return items that have a printable barcode/sku
        })->values();

        return response()->json(['success' => true, 'data' => $results]);
    }
}
