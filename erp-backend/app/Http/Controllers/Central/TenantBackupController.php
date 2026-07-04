<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Carbon\Carbon;
use App\Jobs\RunTenantBackupJob; 

class TenantBackupController extends Controller
{
    public function index()
    {
        try {
            $tenants = Tenant::orderBy('created_at', 'desc')->get();

            $formattedData = $tenants->map(function ($tenant) {
                $lastBackup = $tenant->last_backup_date ?? null;
                $backupSize = $tenant->backup_size ?? '0 MB';

                return [
                    'id' => $tenant->id,
                    'name' => $tenant->name,
                    'last_backup' => $lastBackup ? Carbon::parse($lastBackup)->diffForHumans() : 'No Backup Yet',
                    'exact_date' => $lastBackup ? Carbon::parse($lastBackup)->format('d M Y, h:i A') : 'N/A',
                    'size' => $backupSize,
                    'status' => $lastBackup ? 'Secure' : 'Warning'
                ];
            });

            return response()->json(['success' => true, 'data' => $formattedData]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }

    public function triggerBackup($id)
    {
        try {
            $tenant = Tenant::findOrFail($id);

            dispatch(new RunTenantBackupJob($tenant));

            return response()->json([
                'success' => true,
                'message' => "Backup process initiated in the background for {$tenant->name}. It will be available shortly."
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }
}
