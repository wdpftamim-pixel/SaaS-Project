<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Http\Request;


class TenantController extends Controller
{
    /**
     * Get a list of all registered tenants/businesses for SaaS Admin.
     */
    public function index(Request $request)
    {
        try {

            $paginated = Tenant::with(['domains', 'plan'])
                ->orderBy('created_at', 'desc')
                ->paginate($request->query('per_page', 15));


            $formattedTenants = collect($paginated->items())->map(function ($tenant) {
                $domain = $tenant->domains->where('is_primary', true)->first()
                          ?? $tenant->domains->first();

                return [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'email' => $tenant->email,
                    'phone' => $tenant->phone,
                    'domain' => $domain ? $domain->domain : 'N/A',
                    'plan_name' => $tenant->plan ? $tenant->plan->name : 'No Plan',
                    'is_active' => (bool) $tenant->is_active,
                    'trial_ends_at' => $tenant->trial_ends_at,
                    'created_at' => $tenant->created_at->format('Y-m-d'),
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $formattedTenants,
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'total' => $paginated->total(),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch tenants: ' . $e->getMessage()
            ], 500);
        }
    }

   /**
     * Create a new Tenant (Add Tenant)
     */
    public function store(Request $request)
    {
        $request->validate([
            'id' => 'required|string|unique:tenants,id',
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:tenants,email',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'plan_id' => 'nullable|exists:plans,id'
        ]);

        try {
            // Central DB-Tenant creation
            $tenant = Tenant::create([
                'id' => $request->id,
                'name' => $request->name,
                'email' => $request->email,
                'phone' => $request->phone,
                'address' => $request->address,
                'plan_id' => $request->plan_id,
                'is_active' => true,
            ]);


            $tenant->domains()->create([
                'domain' => $request->id . '.erp-backend.test',
            ]);

            // to enter Tenant DB- creation of user
            $tenant->run(function () use ($request) {

                $superAdminRole = \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);
                \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
                \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Manager', 'guard_name' => 'web']);
                \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Cashier', 'guard_name' => 'web']);

                $user = User::create([
                    'name' => 'Admin User',
                    'email' => $request->email,
                    // default password set up 'password123'
                    'password' => Hash::make('password123'),
                    'is_active' => true,
                ]);
                $user->assignRole($superAdminRole);
            });

            return response()->json([
                'success' => true,
                'message' => 'Tenant created successfully! Default password is: password123'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update an existing Tenant (Manage Tenant)
     */
    public function update(Request $request, $id)
    {
        $tenant = Tenant::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:tenants,email,' . $id,
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string',
            'plan_id' => 'nullable|exists:plans,id'
        ]);

        try {
            $tenant->update([
                'name' => $request->name,
                'email' => $request->email,
                'phone' => $request->phone,
                'address' => $request->address,
                'plan_id' => $request->plan_id,
            ]);

            return response()->json(['success' => true, 'message' => 'Tenant updated successfully!']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Suspend or Activate a Tenant (Toggle Status)
     */
    public function toggleStatus($id)
    {
        try {
            $tenant = Tenant::findOrFail($id);
            $tenant->update([
                'is_active' => !$tenant->is_active
            ]);

            $status = $tenant->is_active ? 'Activated' : 'Suspended';
            return response()->json(['success' => true, 'message' => "Tenant $status successfully!"]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }
   /**
     * Public Registration from Landing Page (No Auth Required)
     */
    public function registerPublicTenant(Request $request)
    {

        $request->validate([
            'business_name' => 'required|string|max:255',
            'domain' => 'required|string|unique:domains,domain',
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:tenants,email',
            'password' => 'required|min:8',
            'phone' => 'nullable|string|max:20'
        ]);

        try {

            $freePlan = \App\Models\Plan::where('name', 'Like', '%Free Trial%')->first();
            $planId = $freePlan ? $freePlan->id : null;


            $tenant = Tenant::create([
                'id' => strtolower($request->domain),
                'name' => $request->business_name,
                'email' => $request->email,
                'phone' => $request->phone,
                'address' => null,
                'plan_id' => $planId,
                'is_active' => true,
            ]);

            // domain
            $tenant->domains()->create([
                'domain' => strtolower($request->domain) . '.erp-backend.test',
            ]);

            // Tenant user and role creation
            $tenant->run(function () use ($request) {

                $superAdminRole = \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);
                \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
                \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Manager', 'guard_name' => 'web']);
                \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'Cashier', 'guard_name' => 'web']);

                $user = User::create([
                    'name' => $request->name,
                    'email' => $request->email,
                    'phone' => $request->phone,
                    'password' => \Illuminate\Support\Facades\Hash::make($request->password),
                    'is_active' => true,
                ]);

                $user->assignRole($superAdminRole);
            });

            return response()->json([
                'success' => true,
                'message' => 'Account created successfully! You can now log in.'
            ], 201);

        } catch (\Exception $e) {
            if (isset($tenant)) {
                $tenant->delete();
            }
            return response()->json([
                'success' => false,
                'message' => 'Registration Failed: ' . $e->getMessage()
            ], 500);
        }
    }
}
