<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Sale;
use App\Models\Product;
use Carbon\Carbon;

class NotificationController extends Controller
{
    /**
     * Get dynamic notifications directly from relevant tables
     */
    public function index(Request $request)
    {
        $notifications = collect();
        $limit = 20;

        //Recent Sales Notifications
        $recentSales = Sale::where('created_at', '>=', now()->subDay())
            ->latest()
            ->take(10)
            ->get();

        foreach ($recentSales as $sale) {
            $notifications->push([
                'id' => 'sale_' . $sale->id,
                'data' => [
                    'message' => 'New sale recorded: ' . $sale->invoice_no,
                    'link' => '/sales/all',
                ],
                'created_at' => $sale->created_at->toIso8601String(),
                'read_at' => null,
            ]);
        }

        // ২. Low Stock Alerts Notifications
        $lowStockProducts = Product::where('is_active', 1)
            ->where('has_variants', 0)
            ->whereColumn('stock_qty', '<=', 'alert_qty')
            ->get();

        foreach ($lowStockProducts as $product) {
            $notifications->push([
                'id' => 'lowstock_p_' . $product->id,
                'data' => [
                    'message' => 'Low stock alert: ' . $product->name,
                    'link' => '/inventory/low-stock',
                ],
                'created_at' => now()->toIso8601String(),
                'read_at' => null,
            ]);
        }

        // Product Variants
        $lowStockVariants = \App\Models\ProductVariant::with('product')
            ->where('is_active', 1)
            ->whereHas('product', function($q) {
                $q->where('is_active', 1)->where('has_variants', 1);
            })
            ->get()
            ->filter(function($variant) {
                $alertQty = $variant->alert_qty > 0 ? $variant->alert_qty : $variant->product->alert_qty;
                return $variant->stock_qty <= $alertQty;
            });

        foreach ($lowStockVariants as $variant) {
            $notifications->push([
                'id' => 'lowstock_v_' . $variant->id,
                'data' => [
                    'message' => 'Low stock: ' . $variant->product->name . ' - ' . $variant->name,
                    'link' => '/inventory/low-stock',
                ],
                'created_at' => now()->toIso8601String(),
                'read_at' => null,
            ]);
        }


        $sortedNotifications = $notifications->sortByDesc('created_at')->take($limit)->values();

        return response()->json([
            'success' => true,
            'data' => $sortedNotifications
        ]);
    }

    /**
     * Mark notifications as read (Simulation for dynamic fetching)
     */
    public function markAllAsRead(Request $request)
    {

        // $user = $request->user();
        // $user->last_read_notifications_at = now();
        // $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Notifications marked as read (simulated).'
        ]);
    }
}
