<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\SupplierPayment;
use App\Models\Supplier;
use App\Models\SupplierGroup;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SupplierController extends Controller
{
    // Fetch Supplier Groups
    public function getGroups()
    {
        return response()->json(['success' => true, 'data' => SupplierGroup::all()]);
    }

    public function index(Request $request)
    {
        $search = $request->query('search');
        $fetchAll = $request->query('all');

        $query = Supplier::with('group');

        if ($search) {
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
        }
        // Filter only due suppliers (Outstanding Payables)
        if ($request->query('due_only') == 'true') {
            $query->where('current_balance', '>', 0);
        }

        if ($fetchAll) {
            return response()->json(['success' => true, 'data' => $query->get()]);
        }

        $suppliers = $query->orderBy('id', 'desc')->paginate(10);
        return response()->json(['success' => true, 'suppliers' => $suppliers]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'opening_balance' => 'nullable|numeric',
        ]);

        $code = $request->code ?? 'SUP-' . strtoupper(Str::random(5));
        $opening = $request->opening_balance ?? 0;

        Supplier::create([
            'name' => $request->name,
            'code' => $code,
            'group_id' => $request->group_id,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'contact_person' => $request->contact_person,
            'tax_number' => $request->tax_number,
            'opening_balance' => $opening,
            'current_balance' => $opening, // Initially current balance = opening balance
            'credit_limit' => $request->credit_limit,
            'note' => $request->note,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json(['success' => true, 'message' => 'Supplier added successfully']);
    }

    public function update(Request $request, $id)
    {
        $supplier = Supplier::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
        ]);

        // Logic: If opening balance changes, adjust current balance accordingly
        $newOpening = $request->opening_balance ?? 0;
        $difference = $newOpening - $supplier->opening_balance;
        $newCurrent = $supplier->current_balance + $difference;

        $supplier->update([
            'name' => $request->name,
            'code' => $request->code ?? $supplier->code,
            'group_id' => $request->group_id,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'contact_person' => $request->contact_person,
            'tax_number' => $request->tax_number,
            'opening_balance' => $newOpening,
            'current_balance' => $newCurrent,
            'credit_limit' => $request->credit_limit,
            'note' => $request->note,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json(['success' => true, 'message' => 'Supplier updated successfully']);
    }

    public function destroy($id)
    {
        $supplier = Supplier::findOrFail($id);
        // Checking if supplier has transactions before deleting will be handled via foreign keys / logic later
        $supplier->delete();
        return response()->json(['success' => true, 'message' => 'Supplier deleted successfully']);
    }
    // ==========================================
    // SUPPLIER GROUPS MANAGEMENT
    // ==========================================

    public function storeGroup(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:100|unique:supplier_groups,name',
            'description' => 'nullable|string'
        ]);

        $group = SupplierGroup::create([
            'name' => $request->name,
            'description' => $request->description
        ]);

        return response()->json(['success' => true, 'message' => 'Supplier Group created successfully', 'data' => $group]);
    }

    public function updateGroup(Request $request, $id)
    {
        $group = SupplierGroup::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:100|unique:supplier_groups,name,' . $id,
            'description' => 'nullable|string'
        ]);

        $group->update([
            'name' => $request->name,
            'description' => $request->description
        ]);

        return response()->json(['success' => true, 'message' => 'Supplier Group updated successfully']);
    }

    public function destroyGroup($id)
    {
        // Check if any supplier is using this group
        $inUse = Supplier::where('group_id', $id)->exists();
        if ($inUse) {
            return response()->json(['success' => false, 'message' => 'Cannot delete group. It is assigned to one or more suppliers.'], 400);
        }

        SupplierGroup::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Supplier Group deleted successfully']);
    }
    // Get all supplier payments for history page
    public function payments(Request $request)
    {
        $search = $request->query('search');

        $query = SupplierPayment::with(['supplier', 'user']);

        if ($search) {
            $query->where('reference', 'like', "%{$search}%")
                  ->orWhereHas('supplier', function($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%");
                  });
        }

        $payments = $query->orderBy('payment_date', 'desc')->orderBy('id', 'desc')->paginate(15);

        return response()->json(['success' => true, 'data' => $payments]);
    }
    // Get Complete Ledger for a Specific Supplier
    public function ledger($id)
    {
        try {
            $supplier = \App\Models\Supplier::findOrFail($id);
            $purchases = \App\Models\Purchase::where('supplier_id', $id)->get();
            $payments = \App\Models\SupplierPayment::where('supplier_id', $id)->get();
            $returns = \App\Models\PurchaseReturn::where('supplier_id', $id)->get();

            return response()->json([
                'success' => true,
                'supplier' => $supplier,
                'purchases' => $purchases,
                'payments' => $payments,
                'returns' => $returns
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
