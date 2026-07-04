<?php

namespace App\Observers\Tenant;

use App\Models\StockTransfer;
use App\Models\Product;
use App\Models\ProductVariant;

class StockTransferObserver
{
    /**
     * Handle the StockTransfer "updated" event.
     * We only update stock when the status changes to 'completed'.
     */
    public function updated(StockTransfer $transfer): void
    {
        // Check if status changed to 'completed'
        if ($transfer->isDirty('status') && $transfer->status === 'completed') {

            // Loop through all items in this transfer
            foreach ($transfer->items as $item) {
                $qtyToTransfer = $item->received_qty ?? $item->quantity;

                if ($item->variant_id) {
                    $variant = ProductVariant::find($item->variant_id);
                    if ($variant) {
                        // Note: In a real multi-branch setup, you need branch-wise stock tables.
                        // Since the current schema has global stock per variant, a transfer doesn't change the global total.
                        // If we want to track branch-wise stock later, the logic will go here.
                        // For now, we will just log the transfer as completed.
                    }
                } else {
                    $product = Product::find($item->product_id);
                    if ($product) {
                        // Same logic applies here for global vs branch-wise stock.
                    }
                }
            }
        }
    }
}
