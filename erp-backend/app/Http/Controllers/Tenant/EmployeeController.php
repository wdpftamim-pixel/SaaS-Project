<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Employee;
use App\Models\Department;
use App\Models\Designation;
use Illuminate\Support\Facades\DB;

class EmployeeController extends Controller
{
    // --- 1. GET ALL EMPLOYEES ---
    public function index(Request $request)
    {
        $query = Employee::with(['department', 'designation', 'branch', 'user'])->latest('id');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%")
                  ->orWhere('employee_id', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
        }

        if ($request->filled('all') && $request->all == 'true') {
            return response()->json(['success' => true, 'data' => $query->get()]);
        }

        return response()->json([
            'success' => true,
            'employees' => $query->paginate($request->query('per_page', 15))
        ]);
    }

    // --- 2. STORE NEW EMPLOYEE ---
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email',
            'department_id' => 'required|exists:departments,id',
            'designation_id' => 'required|exists:designations,id',
            'branch_id' => 'required|exists:branches,id',
            'join_date' => 'required|date',
            'basic_salary' => 'required|numeric|min:0',
            'gender' => 'required|in:male,female,other',
        ]);

        try {
            DB::beginTransaction();

            // Auto Generate Employee ID (EMP-001)
            $lastEmp = Employee::latest('id')->first();
            $emp_id = 'EMP-' . str_pad(($lastEmp ? $lastEmp->id + 1 : 1), 3, '0', STR_PAD_LEFT);

            $employee = Employee::create([
                'employee_id' => $emp_id,
                'name' => $request->name,
                'phone' => $request->phone,
                'email' => $request->email,
                'department_id' => $request->department_id,
                'designation_id' => $request->designation_id,
                'branch_id' => $request->branch_id,
                'join_date' => $request->join_date,
                'basic_salary' => $request->basic_salary,
                'nid' => $request->nid,
                'address' => $request->address,
                'dob' => $request->dob,
                'gender' => $request->gender,
                'is_active' => $request->is_active ?? 1,
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Employee created successfully!',
                'data' => $employee
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    // --- 3. UPDATE EMPLOYEE ---
    public function update(Request $request, $id)
    {
        $employee = Employee::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'department_id' => 'required|exists:departments,id',
            'designation_id' => 'required|exists:designations,id',
            'basic_salary' => 'required|numeric|min:0',
        ]);

        $employee->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Employee updated successfully!'
        ]);
    }

    // --- 4. DELETE EMPLOYEE ---
    public function destroy($id)
    {
        $employee = Employee::findOrFail($id);
        $employee->delete();

        return response()->json([
            'success' => true,
            'message' => 'Employee deleted successfully!'
        ]);
    }

    // ==========================================
    // DEPENDENCIES (Departments & Designations)
    // ==========================================
    public function getDepartments()
    {
        $deps = Department::where('is_active', 1)->get();
        return response()->json(['success' => true, 'data' => $deps]);
    }

    public function getDesignations()
    {
        $desigs = Designation::with('department')->get();
        return response()->json(['success' => true, 'data' => $desigs]);
    }
    // --- QUICK ADD: Department ---
    public function storeDepartment(Request $request)
    {
        $request->validate(['name' => 'required|string|max:100']);
        $dept = Department::create(['name' => $request->name, 'is_active' => 1]);

        return response()->json(['success' => true, 'data' => $dept]);
    }

    // --- QUICK ADD: Designation ---
    public function storeDesignation(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'department_id' => 'nullable|exists:departments,id'
        ]);

        $desig = Designation::create([
            'name' => $request->name,
            'department_id' => $request->department_id
        ]);

        return response()->json(['success' => true, 'data' => $desig]);
    }
    // --- 5. BULK SALARY UPDATE (For Salary Setup Page) ---
    public function updateBulkSalary(Request $request)
    {
        $request->validate([
            'salaries' => 'required|array',
            'salaries.*.id' => 'required|exists:employees,id',
            'salaries.*.basic_salary' => 'required|numeric|min:0',
        ]);

        try {
            DB::beginTransaction();

            foreach ($request->salaries as $data) {
                Employee::where('id', $data['id'])->update([
                    'basic_salary' => $data['basic_salary']
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Employee salaries updated successfully!'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
