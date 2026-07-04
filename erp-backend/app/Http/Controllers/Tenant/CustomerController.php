<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomerGroup;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CustomerController extends Controller
{
    // ==========================================
    // CUSTOMER GROUPS MANAGEMENT
    // ==========================================
    public function getGroups()
    {
        return response()->json(['success' => true, 'data' => CustomerGroup::all()]);
    }

    public function storeGroup(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:100|unique:customer_groups,name',
            'discount' => 'nullable|numeric|min:0|max:100',
            'description' => 'nullable|string'
        ]);

        $group = CustomerGroup::create([
            'name' => $request->name,
            'discount' => $request->discount ?? 0,
            'description' => $request->description
        ]);

        return response()->json(['success' => true, 'message' => 'Customer Group created successfully', 'data' => $group]);
    }

    public function updateGroup(Request $request, $id)
    {
        $group = CustomerGroup::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:100|unique:customer_groups,name,' . $id,
            'discount' => 'nullable|numeric|min:0|max:100',
            'description' => 'nullable|string'
        ]);

        $group->update([
            'name' => $request->name,
            'discount' => $request->discount ?? 0,
            'description' => $request->description
        ]);

        return response()->json(['success' => true, 'message' => 'Customer Group updated successfully']);
    }

    public function destroyGroup($id)
    {
        $inUse = Customer::where('group_id', $id)->exists();
        if ($inUse) {
            return response()->json(['success' => false, 'message' => 'Cannot delete group. It is assigned to one or more customers.'], 400);
        }
        CustomerGroup::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Customer Group deleted successfully']);
    }

    // ==========================================
    // CUSTOMER MANAGEMENT
    // ==========================================
    public function index(Request $request)
    {
        $search = $request->query('search');
        $fetchAll = $request->query('all');

        $query = Customer::with('group');

        if ($search) {
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
        }

        if ($fetchAll) {
            return response()->json(['success' => true, 'data' => $query->get()]);
        }

        $customers = $query->orderBy('id', 'desc')->paginate(15);
        return response()->json(['success' => true, 'customers' => $customers]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'opening_balance' => 'nullable|numeric',
        ]);

        $code = $request->code ?? 'CUST-' . strtoupper(Str::random(5));
        $opening = $request->opening_balance ?? 0;

        Customer::create([
            'name' => $request->name,
            'code' => $code,
            'group_id' => $request->group_id,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'dob' => $request->dob,
            'tax_number' => $request->tax_number,
            'opening_balance' => $opening,
            'current_balance' => $opening, // +ve means customer owes us
            'credit_limit' => $request->credit_limit,
            'loyalty_points' => 0, // Default 0
            'note' => $request->note,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json(['success' => true, 'message' => 'Customer added successfully']);
    }

    public function update(Request $request, $id)
    {
        $customer = Customer::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
        ]);

        $newOpening = $request->opening_balance ?? 0;
        $difference = $newOpening - $customer->opening_balance;
        $newCurrent = $customer->current_balance + $difference;

        $customer->update([
            'name' => $request->name,
            'code' => $request->code ?? $customer->code,
            'group_id' => $request->group_id,
            'phone' => $request->phone,
            'email' => $request->email,
            'address' => $request->address,
            'dob' => $request->dob,
            'tax_number' => $request->tax_number,
            'opening_balance' => $newOpening,
            'current_balance' => $newCurrent,
            'credit_limit' => $request->credit_limit,
            'note' => $request->note,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json(['success' => true, 'message' => 'Customer updated successfully']);
    }

    public function destroy($id)
    {
        Customer::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Customer deleted successfully']);
    }
    // ==========================================
    // CREDIT LIMIT & LOYALTY POINTS UPDATE
    // ==========================================
    public function updateCreditLimit(Request $request, $id)
    {
        $request->validate(['credit_limit' => 'nullable|numeric|min:0']);
        $customer = Customer::findOrFail($id);
        $customer->update(['credit_limit' => $request->credit_limit]);

        return response()->json(['success' => true, 'message' => 'Credit limit updated successfully']);
    }

    public function adjustLoyaltyPoints(Request $request, $id)
    {
        $request->validate(['points' => 'required|integer']); // Can be positive (add) or negative (deduct)
        $customer = Customer::findOrFail($id);
        $customer->loyalty_points += $request->points;
        $customer->save();

        return response()->json(['success' => true, 'message' => 'Loyalty points adjusted successfully']);
    }
    // Customer Ledger (Sales, Payments, Returns)
    public function ledger($id)
    {
        $customer = \App\Models\Customer::findOrFail($id);

        $sales = \App\Models\Sale::where('customer_id', $id)->get();

        $payments = \App\Models\SalePayment::whereHas('sale', function($q) use ($id) {
            $q->where('customer_id', $id);
        })->get();

        $returns = \App\Models\SaleReturn::where('customer_id', $id)->get();

        return response()->json([
            'success' => true,
            'sales' => $sales,
            'payments' => $payments,
            'returns' => $returns
        ]);
    }
}
