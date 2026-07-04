<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use Illuminate\Http\Request;

class BranchController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->query('search');
        $fetchAll = $request->query('all');

        $query = Branch::orderBy('is_main', 'desc')->orderBy('name', 'asc');

        if ($search) {
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
        }

        if ($fetchAll) {
            return response()->json(['success' => true, 'data' => $query->get()]);
        }

        return response()->json(['success' => true, 'branches' => $query->paginate(10)]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:branches,code',
            'email' => 'nullable|email',
        ]);

        if ($request->is_main) {
            Branch::where('is_main', true)->update(['is_main' => false]);
        }

        Branch::create($request->all());

        return response()->json(['success' => true, 'message' => 'Branch created successfully']);
    }

    public function update(Request $request, $id)
    {
        $branch = Branch::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:branches,code,' . $id,
            'email' => 'nullable|email',
        ]);

        if ($request->is_main) {
            Branch::where('is_main', true)->where('id', '!=', $id)->update(['is_main' => false]);
        }

        $branch->update($request->all());

        return response()->json(['success' => true, 'message' => 'Branch updated successfully']);
    }

    public function destroy($id)
    {
        $branch = Branch::findOrFail($id);
        $branch->delete();
        return response()->json(['success' => true, 'message' => 'Branch deleted successfully']);
    }
}
