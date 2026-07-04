<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Category;
use App\Models\Brand;
use App\Models\Unit;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class ProductImportController extends Controller
{
    public function downloadTemplate()
    {
        $fileName = 'product_import_template.csv';
        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=$fileName",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $columns = ['Product Name', 'Category', 'Brand', 'Unit', 'Cost Price', 'Selling Price', 'Opening Stock', 'Alert Qty', 'SKU', 'Barcode'];

        $callback = function() use($columns) {
            $file = fopen('php://output', 'w');

            fputs($file, "\xEF\xBB\xBF");
            fputcsv($file, $columns);
            fputcsv($file, ['Sample T-Shirt', 'Clothing', 'Zara', 'pcs', '500', '800', '50', '10', 'TSHIRT-001', '123456789']);
            fputcsv($file, ['Wireless Mouse', 'Electronics', 'Logitech', 'pcs', '300', '550', '100', '20', 'LOGI-M-01', '']);
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:csv,txt|max:2048'
        ]);

        $file = $request->file('file');
        $handle = fopen($file->path(), 'r');
        $header = fgetcsv($handle);

        $header = array_map(function($val) {
            return trim(preg_replace('/[\xef\xbb\xbf]/', '', $val));
        }, $header);

        $expectedHeader = ['Product Name', 'Category', 'Brand', 'Unit', 'Cost Price', 'Selling Price', 'Opening Stock', 'Alert Qty', 'SKU', 'Barcode'];
        if ($header !== $expectedHeader) {
            return response()->json(['success' => false, 'message' => 'Invalid CSV format. Please download and use the template.'], 400);
        }

        $count = 0;
        DB::beginTransaction();

        try {
            while (($row = fgetcsv($handle)) !== false) {
                if (empty(array_filter($row))) continue;

                $data = array_combine($header, $row);

                // ১. SMART CATEGORY (Bypass mass assignment & Auto add slug)
                $catName = trim($data['Category']) ?: 'Uncategorized';
                $category = Category::where('name', $catName)->first();
                if (!$category) {
                    $category = new Category();
                    $category->name = $catName;
                    $category->slug = Str::slug($catName) . '-' . uniqid();
                    $category->save();
                }

                // ২. SMART BRAND (Bypass mass assignment & Auto add slug)
                $brandId = null;
                $brandName = trim($data['Brand']);
                if (!empty($brandName)) {
                    $brand = Brand::where('name', $brandName)->first();
                    if (!$brand) {
                        $brand = new Brand();
                        $brand->name = $brandName;
                        $brand->slug = Str::slug($brandName) . '-' . uniqid();
                        $brand->save();
                    }
                    $brandId = $brand->id;
                }

                // ৩. SMART UNIT (Handle duplicate short_name & Bypass mass assignment)
                $unitInput = trim($data['Unit']) ?: 'Piece';
                $unit = Unit::where('name', $unitInput)
                            ->orWhere('short_name', strtolower($unitInput))
                            ->first();

                if (!$unit) {
                    $short = strtolower(substr($unitInput, 0, 3));
                    // Check if short_name is already taken by another unit
                    if (Unit::where('short_name', $short)->exists()) {
                        $short = $short . rand(10, 99);
                    }
                    $unit = new Unit();
                    $unit->name = $unitInput;
                    $unit->short_name = $short;
                    $unit->save();
                }

                // ৪. PRODUCT CREATION
                $sku = !empty($data['SKU']) ? $data['SKU'] : 'SKU-' . strtoupper(Str::random(6));

                Product::create([
                    'name' => $data['Product Name'],
                    'slug' => Str::slug($data['Product Name']) . '-' . uniqid(),
                    'sku' => $sku,
                    'barcode' => $data['Barcode'] ?: null,
                    'category_id' => $category->id,
                    'brand_id' => $brandId,
                    'unit_id' => $unit->id,
                    'cost_price' => is_numeric($data['Cost Price']) ? $data['Cost Price'] : 0,
                    'selling_price' => is_numeric($data['Selling Price']) ? $data['Selling Price'] : 0,
                    'stock_qty' => is_numeric($data['Opening Stock']) ? $data['Opening Stock'] : 0,
                    'alert_qty' => is_numeric($data['Alert Qty']) ? $data['Alert Qty'] : 10,
                    'has_variants' => false,
                ]);

                $count++;
            }

            DB::commit();
            fclose($handle);

            return response()->json(['success' => true, 'message' => "$count products imported successfully!"]);

        } catch (\Exception $e) {
            DB::rollBack();
            fclose($handle);
            return response()->json(['success' => false, 'message' => 'Error importing data: ' . $e->getMessage()], 500);
        }
    }
}
