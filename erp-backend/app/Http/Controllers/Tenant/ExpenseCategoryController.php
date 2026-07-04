<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ExpenseCategory;

class ExpenseCategoryController extends Controller
{
    public function index(Request $request)
    {
        if ($request->query('all')) {
            return response()->json(['success' => true, 'data' => ExpenseCategory::where('is_active', true)->get()]);
        }

        $query = ExpenseCategory::latest();
        if ($request->filled('search')) {
            $query->where('name', 'like', "%{$request->search}%");
        }

        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $request->validate(['name' => 'required|string|max:100']);
        $category = ExpenseCategory::create($request->all());
        return response()->json(['success' => true, 'message' => 'Category created successfully!', 'data' => $category]);
    }

    public function update(Request $request, $id)
    {
        $request->validate(['name' => 'required|string|max:100']);
        $category = ExpenseCategory::findOrFail($id);
        $category->update($request->all());
        return response()->json(['success' => true, 'message' => 'Category updated successfully!']);
    }

    public function destroy($id)
    {
        ExpenseCategory::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Category deleted successfully!']);
    }
}
