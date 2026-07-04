<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\CashRegister;
use App\Models\CashRegisterTransaction;
use Illuminate\Support\Facades\Auth;

class CashRegisterController extends Controller
{
    // ১. List all registers
    public function index(Request $request)
    {
        $query = CashRegister::with(['user', 'branch'])->latest('opened_at');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return response()->json(['success' => true, 'data' => $query->paginate(15)]);
    }

    // ২. Check if current user has an open register
   public function checkOpen()
    {
        // Check if there is ANY open register (since Admin might want to see it)
        // If you strictly want per-user, keep the Auth::id() check.
        $activeRegister = CashRegister::where('status', 'open')->latest()->first();

        return response()->json(['success' => true, 'data' => $activeRegister]);
    }

    // ৩. Open new register (Day Start)
    public function openRegister(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'opening_balance' => 'required|numeric|min:0',
            'branch_id' => 'required|exists:branches,id'
        ]);

        // Check if already open
        $exists = CashRegister::where('user_id', Auth::id())->where('status', 'open')->exists();
        if ($exists) {
            return response()->json(['success' => false, 'message' => 'You already have an open register!'], 400);
        }

        $register = CashRegister::create([
            'name' => $request->name,
            'branch_id' => $request->branch_id,
            'user_id' => Auth::id() ?: 1,
            'opening_balance' => $request->opening_balance,
            'status' => 'open',
            'opened_at' => now(),
        ]);

        return response()->json(['success' => true, 'message' => 'Register opened successfully!', 'data' => $register]);
    }

    // ৪. Close the register (Day End Calculation)
    public function closeRegister(Request $request, $id)
    {
        $request->validate([
            'closing_balance' => 'required|numeric|min:0',
            'note' => 'nullable|string'
        ]);

        $register = CashRegister::with('transactions')->findOrFail($id);

        if ($register->status === 'closed') {
            return response()->json(['success' => false, 'message' => 'Register is already closed!'], 400);
        }

        // Logic: Expected = Opening + (Sale In + Cash In) - (Expense Out + Return Out + Cash Out)
        $total_in = $register->transactions->whereIn('type', ['sale_in', 'cash_in'])->sum('amount');
        $total_out = $register->transactions->whereIn('type', ['expense_out', 'return_out', 'cash_out'])->sum('amount');

        $expected_balance = $register->opening_balance + $total_in - $total_out;
        $difference = $request->closing_balance - $expected_balance;

        $register->update([
            'closing_balance' => $request->closing_balance,
            'expected_balance' => $expected_balance,
            'difference' => $difference,
            'closed_at' => now(),
            'status' => 'closed',
            'note' => $request->note
        ]);

        return response()->json(['success' => true, 'message' => 'Register closed successfully!', 'data' => $register]);
    }
}
