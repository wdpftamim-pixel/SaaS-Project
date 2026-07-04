<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BrandController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search');

        $brands = Brand::when($search, function ($query, $search) {
            return $query->where('name', 'like', "%{$search}%");
        })
        ->orderBy('id', 'desc')
        ->paginate(10);

        return response()->json(['success' => true, 'brands' => $brands]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
        ]);

        $logoPath = null;
        if ($request->hasFile('logo')) {
            //  public/uploads/brands
            $imageName = time() . '_' . uniqid() . '.' . $request->logo->extension();
            $request->logo->move(public_path('uploads/brands'), $imageName);
            $logoPath = 'uploads/brands/' . $imageName;
        }

        Brand::create([
            'name' => $request->name,
            'slug' => Str::slug($request->name),
            'logo' => $logoPath,
            'description' => $request->description,
        ]);

        return response()->json(['success' => true, 'message' => 'Brand created successfully']);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',

        ]);

        $brand = Brand::findOrFail($id);
        $logoPath = $brand->logo;

        if ($request->hasFile('logo')) {

            if ($brand->logo && file_exists(public_path($brand->logo))) {
                unlink(public_path($brand->logo));
            }

            $imageName = time() . '_' . uniqid() . '.' . $request->logo->extension();
            $request->logo->move(public_path('uploads/brands'), $imageName);
            $logoPath = 'uploads/brands/' . $imageName;
        }

        $brand->update([
            'name' => $request->name,
            'slug' => Str::slug($request->name),
            'logo' => $logoPath,
            'description' => $request->description,
        ]);

        return response()->json(['success' => true, 'message' => 'Brand updated successfully']);
    }

    public function destroy($id)
    {
        $brand = Brand::findOrFail($id);

        // delete
        if ($brand->logo && file_exists(public_path($brand->logo))) {
            unlink(public_path($brand->logo));
        }

        $brand->delete();
        return response()->json(['success' => true, 'message' => 'Brand deleted successfully']);
    }
}
