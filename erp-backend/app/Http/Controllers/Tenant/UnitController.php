<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Unit;
use Illuminate\Http\Request;

class UnitController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search');
        $fetchAll = $request->query('all');

        $query = Unit::with('baseUnit')->orderBy('name', 'asc');

        if ($search) {
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('short_name', 'like', "%{$search}%");
        }

        // Return all without pagination if requested (useful for dropdowns)
        if ($fetchAll) {
            return response()->json(['success' => true, 'data' => $query->get()]);
        }

        $units = $query->paginate(10);
        return response()->json(['success' => true, 'units' => $units]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'short_name' => 'required|string|max:20|unique:units,short_name',
            'base_unit_id' => 'nullable|exists:units,id',
            'conversion_factor' => 'nullable|numeric|min:0.0001',
        ]);

        Unit::create([
            'name' => $request->name,
            'short_name' => $request->short_name,
            'base_unit_id' => $request->base_unit_id,
            'conversion_factor' => $request->conversion_factor ?? 1,
            'is_active' => $request->is_active ?? 1,
        ]);

        return response()->json(['success' => true, 'message' => 'Unit created successfully']);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'short_name' => 'required|string|max:20|unique:units,short_name,' . $id,
            'base_unit_id' => 'nullable|exists:units,id',
            'conversion_factor' => 'nullable|numeric|min:0.0001',
        ]);

        $unit = Unit::findOrFail($id);

        // Prevent setting itself as base unit
        if ($request->base_unit_id == $id) {
            return response()->json(['success' => false, 'message' => 'A unit cannot be its own base unit'], 422);
        }

        $unit->update([
            'name' => $request->name,
            'short_name' => $request->short_name,
            'base_unit_id' => $request->base_unit_id,
            'conversion_factor' => $request->conversion_factor ?? 1,
            'is_active' => $request->is_active ?? 1,
        ]);

        return response()->json(['success' => true, 'message' => 'Unit updated successfully']);
    }

    public function destroy($id)
    {
        $unit = Unit::findOrFail($id);

        // Check if it is used as a base unit by others before deleting
        if (Unit::where('base_unit_id', $id)->exists()) {
            return response()->json(['success' => false, 'message' => 'Cannot delete because it is used as a base unit by other units'], 422);
        }

        $unit->delete();
        return response()->json(['success' => true, 'message' => 'Unit deleted successfully']);
    }
}
