<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\TaxRate;

class TaxRateController extends Controller
{
    public function index(Request $request)
    {
        if ($request->query('all')) {
            return response()->json(['success' => true, 'data' => TaxRate::where('is_active', true)->get()]);
        }

        $query = TaxRate::latest();
        if ($request->filled('search')) {
            $query->where('name', 'like', "%{$request->search}%");
        }

        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'rate' => 'required|numeric|min:0',
            'type' => 'required|in:inclusive,exclusive'
        ]);

        // If this is set as default, remove default from others
        if ($request->is_default) {
            TaxRate::where('is_default', true)->update(['is_default' => false]);
        }

        $tax = TaxRate::create($request->all());
        return response()->json(['success' => true, 'message' => 'Tax Rate created successfully!', 'data' => $tax]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'rate' => 'required|numeric|min:0',
            'type' => 'required|in:inclusive,exclusive'
        ]);

        if ($request->is_default) {
            TaxRate::where('id', '!=', $id)->where('is_default', true)->update(['is_default' => false]);
        }

        $tax = TaxRate::findOrFail($id);
        $tax->update($request->all());

        return response()->json(['success' => true, 'message' => 'Tax Rate updated successfully!']);
    }

    public function destroy($id)
    {
        $tax = TaxRate::findOrFail($id);
        $tax->delete();
        return response()->json(['success' => true, 'message' => 'Tax Rate deleted successfully!']);
    }
}
