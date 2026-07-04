<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Leave;
use App\Models\LeaveType;
use App\Models\Employee;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class LeaveController extends Controller
{
    // ---  GET ALL LEAVES  ---
    public function index(Request $request)
    {
        $query = Leave::with(['employee.designation', 'leave_type', 'approver'])->latest('id');

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        return response()->json([
            'success' => true,
            'leaves' => $query->paginate($request->query('per_page', 15))
        ]);
    }

    // ---  APPLY FOR LEAVE ---
    public function store(Request $request)
    {
        $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'leave_type_id' => 'required|exists:leave_types,id',
            'from_date' => 'required|date',
            'to_date' => 'required|date|after_or_equal:from_date',
            'reason' => 'required|string',
        ]);

        try {
            // Calculate total days
            $from = Carbon::parse($request->from_date);
            $to = Carbon::parse($request->to_date);
            $days = $from->diffInDays($to) + 1; // Inclusive of both days

            $leave = Leave::create([
                'employee_id' => $request->employee_id,
                'leave_type_id' => $request->leave_type_id,
                'from_date' => $request->from_date,
                'to_date' => $request->to_date,
                'days' => $days,
                'reason' => $request->reason,
                'status' => 'pending', // Default status
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Leave application submitted successfully!'
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // --- ৩. UPDATE LEAVE STATUS (Approve / Reject) ---
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:approved,rejected',
        ]);

        $leave = Leave::findOrFail($id);
        $leave->update([
            'status' => $request->status,
            'approved_by' => Auth::id() ?: 1,
            'approved_at' => now(),
            'note' => $request->note
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Leave status updated to ' . ucfirst($request->status) . '!'
        ]);
    }

    // --- ৪. DELETE LEAVE ---
    public function destroy($id)
    {
        Leave::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Leave record deleted!']);
    }

    // ==========================================
    // LEAVE TYPES (Setup / Quick Add)
    // ==========================================
    public function getLeaveTypes()
    {
        return response()->json(['success' => true, 'data' => LeaveType::all()]);
    }

    public function storeLeaveType(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'days_allowed' => 'required|integer|min:0',
        ]);

        $type = LeaveType::create([
            'name' => $request->name,
            'days_allowed' => $request->days_allowed,
            'is_paid' => $request->is_paid ?? 1
        ]);

        return response()->json(['success' => true, 'data' => $type]);
    }
   // --- 5. GET EMPLOYEE LEAVE LEDGER & BALANCES ---
    public function employeeLedger(Request $request, $employeeId)
    {
        //  Filter by Year
        $year = $request->query('year', date('Y'));
        $employee = Employee::with('designation', 'department')->findOrFail($employeeId);
        $leaveTypes = LeaveType::all();


        $approvedLeaves = Leave::where('employee_id', $employeeId)
            ->where('status', 'approved')
            ->whereYear('from_date', $year)
            ->get();


        $balances = $leaveTypes->map(function($type) use ($approvedLeaves) {
            $used = $approvedLeaves->where('leave_type_id', $type->id)->sum('days');
            return [
                'leave_type_id' => $type->id,
                'name' => $type->name,
                'allowed' => $type->days_allowed,
                'used' => $used,
                'remaining' => max(0, $type->days_allowed - $used),
                'is_paid' => $type->is_paid
            ];
        });


        $history = Leave::with('leave_type', 'approver')
            ->where('employee_id', $employeeId)
            ->whereYear('from_date', $year)
            ->orderBy('from_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'employee' => $employee,
            'year' => $year,
            'balances' => $balances,
            'history' => $history
        ]);
    }
}
