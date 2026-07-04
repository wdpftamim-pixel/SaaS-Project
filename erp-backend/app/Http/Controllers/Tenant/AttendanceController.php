<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Employee;
use App\Models\Attendance;
use Illuminate\Support\Facades\DB;

class AttendanceController extends Controller
{

    public function getByDate(Request $request)
    {
        $date = $request->query('date', date('Y-m-d'));
        $perPage = $request->query('per_page', 15);


        $employees = Employee::with('designation')->where('is_active', 1)->paginate($perPage);


        $employeeIds = $employees->pluck('id');
        $attendances = Attendance::where('date', $date)
                                 ->whereIn('employee_id', $employeeIds)
                                 ->get()
                                 ->keyBy('employee_id');

        $data = $employees->map(function($emp) use ($attendances, $date) {
            $att = $attendances->get($emp->id);
            return [
                'employee_id' => $emp->id,
                'name' => $emp->name,
                'designation' => $emp->designation ? $emp->designation->name : 'N/A',
                'date' => $date,
                'status' => $att ? $att->status : 'present',
                'check_in' => $att ? $att->check_in : '09:00',
                'check_out' => $att ? $att->check_out : '18:00',
                'overtime_hours' => $att ? $att->overtime_hours : 0,
                'note' => $att ? $att->note : '',
            ];
        });

        return response()->json([
            'success' => true,
            'date' => $date,
            'current_page' => $employees->currentPage(),
            'last_page' => $employees->lastPage(),
            'total' => $employees->total(),
            'data' => $data
        ]);
    }
    // Bulk Save
    public function storeBulk(Request $request)
    {
        $request->validate([
            'date' => 'required|date',
            'attendances' => 'required|array',
            'attendances.*.employee_id' => 'required|exists:employees,id',
            'attendances.*.status' => 'required|in:present,absent,late,half_day,holiday,leave',
        ]);

        try {
            DB::beginTransaction();
            $date = $request->date;

            foreach ($request->attendances as $record) {
                Attendance::updateOrCreate(
                    [
                        'employee_id' => $record['employee_id'],
                        'date' => $date
                    ],
                    [
                        'status' => $record['status'],
                        'check_in' => $record['check_in'] ?? null,
                        'check_out' => $record['check_out'] ?? null,
                        'overtime_hours' => $record['overtime_hours'] ?? 0,
                        'note' => $record['note'] ?? null,
                    ]
                );
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Attendance saved successfully for ' . date('d M, Y', strtotime($date))
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
