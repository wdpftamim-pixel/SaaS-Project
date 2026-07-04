<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Tenant; // Central DB Model
use App\Models\Plan; // Central DB Model
use Illuminate\Support\Facades\DB;

class SaasDashboardController extends Controller
{
    public function getDashboardStats()
    {
        // 1. Total & Active Tenants (Clients)
        $totalTenants = Tenant::count();
        $activeTenants = Tenant::where('is_active', 1)->count();

        // 2. Total Revenue (Subscription amount_paid calculation)
       
        $totalRevenue = DB::table('subscriptions')
                            ->where('status', 'active')
                            ->sum('amount_paid') ?? 0;

        // 3. Plan Distribution
        $planDistribution = Plan::select('plans.name')
            ->leftJoin('tenants', 'plans.id', '=', 'tenants.plan_id')
            ->selectRaw('plans.name, count(tenants.id) as count')
            ->groupBy('plans.id', 'plans.name')
            ->get();

        // 4. Recent Onboarded Tenants
        $recentTenants = Tenant::select('id', 'name', 'email', 'created_at', 'is_active')
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get()
            ->map(function ($tenant) {
                return [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'email' => $tenant->email,
                    'date' => $tenant->created_at->format('M d, Y'),
                    'status' => $tenant->is_active ? 'Active' : 'Inactive'
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'metrics' => [
                    'total_tenants' => $totalTenants,
                    'active_tenants' => $activeTenants,
                    'total_revenue' => $totalRevenue,
                ],
                'plan_distribution' => $planDistribution,
                'recent_tenants' => $recentTenants
            ]
        ]);
    }
}
