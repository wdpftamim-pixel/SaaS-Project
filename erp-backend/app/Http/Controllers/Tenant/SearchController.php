<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Product;
use App\Models\Customer;
use App\Models\Sale;

class SearchController extends Controller
{
    /**
     * Global Search across multiple tables
     */
    public function globalSearch(Request $request)
    {

        $searchQuery = $request->query('q');


        if (!$searchQuery) {
            return response()->json([
                'success' => true,
                'data' => []
            ]);
        }

        //  📦 Products
        $products = Product::where('name', 'LIKE', "%{$searchQuery}%")
            ->orWhere('sku', 'LIKE', "%{$searchQuery}%")
            ->take(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => 'prod_' . $item->id,
                    'type' => 'Product',
                    'title' => $item->name,
                    'subtitle' => 'SKU: ' . $item->sku,
                    'link' => '/inventory/products'
                ];
            });

        //  👥 Customers
        $customers = Customer::where('name', 'LIKE', "%{$searchQuery}%")
            ->orWhere('phone', 'LIKE', "%{$searchQuery}%")
            ->take(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => 'cust_' . $item->id,
                    'type' => 'Customer',
                    'title' => $item->name,
                    'subtitle' => 'Phone: ' . $item->phone,
                    'link' => '/customers/list'
                ];
            });

        // Sales/Invoices
        $sales = Sale::where('invoice_no', 'LIKE', "%{$searchQuery}%")
            ->take(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => 'sale_' . $item->id,
                    'type' => 'Invoice',
                    'title' => $item->invoice_no,
                    'subtitle' => 'Amount: ৳' . number_format($item->total_amount, 2),
                    'link' => '/sales/all'
                ];
            });


        $allResults = $products->concat($customers)->concat($sales);

        return response()->json([
            'success' => true,
            'data' => $allResults
        ]);
    }
}
