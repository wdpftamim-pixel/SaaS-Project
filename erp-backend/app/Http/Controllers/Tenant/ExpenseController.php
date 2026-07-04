<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Expense;
use Illuminate\Support\Facades\Auth;
use App\Models\CashRegister;
use App\Models\CashRegisterTransaction;

class ExpenseController extends Controller
{
    public function index(Request $request)
    {
        $query = Expense::with(['category', 'user', 'branch'])->latest('expense_date');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('reference_no', 'like', "%{$search}%")
                  ->orWhereHas('category', function($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%");
                  });
        }

        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:expense_categories,id',
            'amount' => 'required|numeric|min:0',
            'expense_date' => 'required|date',
            'payment_method' => 'required|string',
        ]);
        if (strtolower($request->payment_method) === 'cash') {
            $activeRegister = \App\Models\CashRegister::where('user_id', \Illuminate\Support\Facades\Auth::id() ?: 1)->where('status', 'open')->first();
            if (!$activeRegister) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please open a Cash Register first to record cash expenses!'
                ], 400);
            }
        }

        $lastExpense = Expense::latest('id')->first();
        $reference_no = 'EXP-' . date('Y') . '-' . str_pad(($lastExpense ? $lastExpense->id + 1 : 1), 4, '0', STR_PAD_LEFT);

        $expense = Expense::create([
            'reference_no' => $reference_no,
            'category_id' => $request->category_id,
            'branch_id' => $request->branch_id ?? 1, // Default fallback
            'user_id' => Auth::id() ?? 1,
            'amount' => $request->amount,
            'expense_date' => $request->expense_date,
            'payment_method' => $request->payment_method,
            'description' => $request->description,
        ]);
        
        if (strtolower($request->payment_method) === 'cash') {
            $activeRegister = CashRegister::where('user_id', Auth::id())->where('status', 'open')->first();

            if ($activeRegister) {
                CashRegisterTransaction::create([
                    'register_id' => $activeRegister->id,
                    'type' => 'expense_out',
                    'amount' => $expense->amount,
                    'reference_id' => $expense->id,
                    'description' => 'Expense: ' . $expense->reference_no,
                    'performed_at' => now()
                ]);
            }
        }

        return response()->json(['success' => true, 'message' => 'Expense recorded successfully!', 'data' => $expense]);
    }
    public function update(Request $request, $id)
    {
        $request->validate([
            'category_id' => 'required|exists:expense_categories,id',
            'amount' => 'required|numeric|min:0',
            'expense_date' => 'required|date',
            'payment_method' => 'required|string',
        ]);

        $expense = Expense::findOrFail($id);
        $expense->update([
            'category_id' => $request->category_id,
            'amount' => $request->amount,
            'expense_date' => $request->expense_date,
            'payment_method' => $request->payment_method,
            'description' => $request->description,
        ]);

        return response()->json(['success' => true, 'message' => 'Expense updated successfully!', 'data' => $expense]);
    }

    public function destroy($id)
    {
        Expense::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Expense deleted successfully!']);
    }
}
