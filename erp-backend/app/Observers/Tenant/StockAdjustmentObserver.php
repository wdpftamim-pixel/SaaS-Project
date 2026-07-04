<?php

namespace App\Observers\Tenant;

use App\Models\StockAdjustment;
use App\Models\Product;
use App\Models\ProductVariant;

class StockAdjustmentObserver
{
    /**
     * Handle the StockAdjustment "creating" event.
     * Calculate before and after quantities before saving.
     */
    public function creating(StockAdjustment $adjustment): void
    {
        // Get current stock
        $currentStock = 0;
        if ($adjustment->variant_id) {
            $currentStock = ProductVariant::find($adjustment->variant_id)->stock_qty ?? 0;
        } else {
            $currentStock = Product::find($adjustment->product_id)->stock_qty ?? 0;
        }

        $adjustment->quantity_before = $currentStock;

        // Calculate future stock
        if ($adjustment->type === 'addition') {
            $adjustment->quantity_after = $currentStock + $adjustment->quantity;
        } else {
            $adjustment->quantity_after = $currentStock - $adjustment->quantity;
        }
    }

    /**
     * Handle the StockAdjustment "created" event.
     * Actually update the Product or Variant stock.
     */
    public function created(StockAdjustment $adjustment): void
    {
        if ($adjustment->variant_id) {
            $variant = ProductVariant::find($adjustment->variant_id);
            if ($variant) {
                $variant->update(['stock_qty' => $adjustment->quantity_after]);
            }
        } else {
            $product = Product::find($adjustment->product_id);
            if ($product) {
                $product->update(['stock_qty' => $adjustment->quantity_after]);
            }
        }
    }
}
