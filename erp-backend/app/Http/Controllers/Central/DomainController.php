<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DomainController extends Controller
{
    /**
     * Get all registered domains and their associated tenants
     */
    public function index()
    {
        try {
       
            $domains = DB::table('domains')
                ->join('tenants', 'domains.tenant_id', '=', 'tenants.id')
                ->select(
                    'domains.id',
                    'domains.domain',
                    'domains.tenant_id',
                    'domains.created_at',
                    'tenants.name as tenant_name',
                    'tenants.is_active as tenant_status'
                )
                ->orderBy('domains.created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $domains
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch domains: ' . $e->getMessage()
            ], 500);
        }
    }
}
