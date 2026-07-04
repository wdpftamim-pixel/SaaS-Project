<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Employee;
use App\Models\Attendance;
use App\Models\SalaryAdjustment; //    Adjustment Model
use Carbon\Carbon;
use App\Models\Payroll;
use Illuminate\Support\Facades\DB;

class PayrollController extends Controller
{
    // ---  GET SAVED PAYROLLS ---
    public function index(Request $request)
    {
        $month = $request->query('month', date('n'));
        $year = $request->query('year', date('Y'));

        $payrolls = Payroll::with(['employee.designation', 'employee.department'])
            ->where('month', $month)
            ->where('year', $year)
            ->get();

        return response()->json(['success' => true, 'data' => $payrolls]);
    }

    // ---    NEW: SAVE SALARY ADJUSTMENT (Bonus/Deduction) ---
    public function storeAdjustment(Request $request)
    {
        $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'type' => 'required|in:bonus,deduction',
            'amount' => 'required|numeric|min:0',
            'date' => 'required|date',
            'reason' => 'required|string'
        ]);

        SalaryAdjustment::create($request->all());
        return response()->json(['success' => true, 'message' => ucfirst($request->type).' recorded successfully!']);
    }
    // ---  UPDATE ADJUSTMENT ---
    public function updateAdjustment(Request $request, $id)
    {
        $adjustment = SalaryAdjustment::findOrFail($id);

        $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'type' => 'required|in:bonus,deduction',
            'amount' => 'required|numeric|min:0',
            'date' => 'required|date',
            'reason' => 'required|string'
        ]);

        $adjustment->update($request->all());
        return response()->json(['success' => true, 'message' => 'Record updated successfully!']);
    }

    // --- = DELETE ADJUSTMENT ---
    public function deleteAdjustment($id)
    {
        SalaryAdjustment::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Record deleted successfully!']);
    }

    // ---    NEW: GET ADJUSTMENTS HISTORY ---
    public function getAdjustments()
    {
        $data = SalaryAdjustment::with('employee')->latest()->get();
        return response()->json(['success' => true, 'data' => $data]);
    }

    // ---  GENERATE DRAFT PAYROLL (Calculate from Attendance & Leaves) ---
    public function generate(Request $request)
    {
        $request->validate([
            'month' => 'required|integer|min:1|max:12',
            'year' => 'required|integer',
            'working_days' => 'required|integer|min:1',
        ]);

        $month = $request->month;
        $year = $request->year;
        $working_days = $request->working_days;

        // Payroll-
        $monthStart = \Carbon\Carbon::create($year, $month, 1)->startOfDay();
        $monthEnd = \Carbon\Carbon::create($year, $month, 1)->endOfMonth();

        $employees = Employee::with('designation')->where('is_active', 1)->get();
        $drafts = [];

        foreach ($employees as $emp) {
            // ১. Attendance  Absent
            $direct_absents = Attendance::where('employee_id', $emp->id)
                ->whereMonth('date', $month)
                ->whereYear('date', $year)
                ->where('status', 'absent')
                ->count();

            // Leave  Approved Unpaid Leave (is_paid = 0)
            $unpaid_leave_days = 0;
            $unpaidLeaves = \App\Models\Leave::where('employee_id', $emp->id)
                ->where('status', 'approved')
                ->whereHas('leave_type', function($q) {
                    $q->where('is_paid', 0);
                })
                ->where(function ($q) use ($monthStart, $monthEnd) {
                    $q->whereBetween('from_date', [$monthStart, $monthEnd])
                      ->orWhereBetween('to_date', [$monthStart, $monthEnd])
                      ->orWhere(function ($q2) use ($monthStart, $monthEnd) {
                          $q2->where('from_date', '<', $monthStart)
                             ->where('to_date', '>', $monthEnd);
                      });
                })->get();

            //  Unpaid
            foreach($unpaidLeaves as $leave) {
                $leaveStart = \Carbon\Carbon::parse($leave->from_date);
                $leaveEnd = \Carbon\Carbon::parse($leave->to_date);

                if ($leaveStart->lt($monthStart)) $leaveStart = $monthStart;
                if ($leaveEnd->gt($monthEnd)) $leaveEnd = $monthEnd;

                $unpaid_leave_days += $leaveStart->diffInDays($leaveEnd) + 1;
            }

            //  Overtime
            $overtime_hours = Attendance::where('employee_id', $emp->id)
                ->whereMonth('date', $month)
                ->whereYear('date', $year)
                ->sum('overtime_hours');

            //    NEW LOGIC: Database
            $adjustments = SalaryAdjustment::where('employee_id', $emp->id)
                ->whereMonth('date', $month)
                ->whereYear('date', $year)
                ->get();

            $auto_bonus = $adjustments->where('type', 'bonus')->sum('amount');
            $auto_other_deduction = $adjustments->where('type', 'deduction')->sum('amount');


            // --- FINAL CALCULATIONS ---
            $total_absent_days = $direct_absents + $unpaid_leave_days;
            $present_days = max (0, $working_days - $total_absent_days);

            $per_day_salary = $emp->basic_salary / $working_days;
            $absent_deduction = $total_absent_days * $per_day_salary;

            $hourly_rate = $per_day_salary / 8; // Assuming 8 hour workday
            $overtime_pay = $overtime_hours * $hourly_rate;

            //    Updated Net Salary Formula (Add bonus, subtract deductions)
            $net_salary = $emp->basic_salary - $absent_deduction + $overtime_pay + $auto_bonus - $auto_other_deduction;

            $drafts[] = [
                'employee_id' => $emp->id,
                'name' => $emp->name,
                'designation' => $emp->designation ? $emp->designation->name : 'N/A',
                'month' => $month,
                'year' => $year,
                'basic_salary' => $emp->basic_salary,
                'working_days' => $working_days,
                'present_days' => $present_days,
                'absent_days' => $total_absent_days,
                'absent_deduction' => round($absent_deduction, 2),
                'overtime_pay' => round($overtime_pay, 2),
                'bonus' => round($auto_bonus, 2), //    Auto set from DB
                'advance_deduction' => 0,
                'tax_deduction' => 0,
                'other_deduction' => round($auto_other_deduction, 2), //    Auto set from DB
                'net_salary' => round($net_salary, 2),
                'status' => 'draft',
            ];
        }

        return response()->json(['success' => true, 'data' => $drafts]);
    }

    // ---  SAVE GENERATED PAYROLLS BULK ---
    public function storeBulk(Request $request)
    {
        $request->validate([
            'payrolls' => 'required|array',
            'month' => 'required|integer',
            'year' => 'required|integer'
        ]);

        try {
            DB::beginTransaction();

            foreach ($request->payrolls as $p) {
                // Update or Create payroll for this employee for this specific month/year
                Payroll::updateOrCreate(
                    [
                        'employee_id' => $p['employee_id'],
                        'month' => $request->month,
                        'year' => $request->year,
                    ],
                    [
                        'basic_salary' => $p['basic_salary'],
                        'working_days' => $p['working_days'],
                        'present_days' => $p['present_days'],
                        'absent_days' => $p['absent_days'],
                        'absent_deduction' => $p['absent_deduction'],
                        'overtime_pay' => $p['overtime_pay'],
                        'bonus' => $p['bonus'] ?? 0,
                        'advance_deduction' => $p['advance_deduction'] ?? 0,
                        'tax_deduction' => $p['tax_deduction'] ?? 0,
                        'other_deduction' => $p['other_deduction'] ?? 0,
                        'net_salary' => $p['net_salary'],
                        'status' => 'draft', // Saved as draft, will be marked 'paid' later
                    ]
                );
            }

            DB::commit();
            return response()->json(['success' => true, 'message' => 'Payrolls saved successfully!']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // --- 4. MARK PAYROLL AS PAID ---
    public function markAsPaid(Request $request, $id)
    {
        $payroll = Payroll::findOrFail($id);

        $request->validate([
            'payment_method' => 'required|string',
        ]);

        $payroll->update([
            'status' => 'paid',
            'paid_at' => now(),
            'payment_method' => $request->payment_method,
            'note' => $request->note
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Salary marked as paid successfully!'
        ]);
    }
}
