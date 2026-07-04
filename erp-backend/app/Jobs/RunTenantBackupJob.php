<?php

namespace App\Jobs;

use App\Models\Tenant;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\Process;

class RunTenantBackupJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $tenant;

    public function __construct(Tenant $tenant)
    {
        $this->tenant = $tenant;
    }

    public function handle(): void
    {
        try {
          
            $dbName = config('tenancy.database.prefix') . $this->tenant->id;


            $fileName = 'backup_' . $this->tenant->id . '_' . now()->format('Y_m_d_His') . '.sql';
            $storagePath = storage_path("app/backups/{$this->tenant->id}");

            if (!file_exists($storagePath)) {
                mkdir($storagePath, 0755, true);
            }

            $filePath = $storagePath . '/' . $fileName;


            $dbUser = env('DB_USERNAME', 'root');
            $dbPass = env('DB_PASSWORD', '');

            // Password blank
            $passFlag = empty($dbPass) ? "" : "-p{$dbPass}";

            $command = "mysqldump -u {$dbUser} {$passFlag} {$dbName} > {$filePath}";


            $process = Process::fromShellCommandline($command);
            $process->setTimeout(600); // 10 minutes
            $process->run();

            if (!$process->isSuccessful()) {
                throw new \Exception($process->getErrorOutput());
            }

            // find the file size and update the database
            $fileSize = round(filesize($filePath) / 1048576, 2); // Convert to MB

            $this->tenant->last_backup_date = now()->toDateTimeString();
            $this->tenant->backup_size = $fileSize . ' MB';
            $this->tenant->save();

            Log::info("Backup completed securely for Tenant: {$this->tenant->id}");

        } catch (\Exception $e) {
            Log::error("Backup Failed for Tenant {$this->tenant->id}: " . $e->getMessage());
        }
    }
}
