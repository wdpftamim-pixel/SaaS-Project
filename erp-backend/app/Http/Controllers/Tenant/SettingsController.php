<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\File;
use Illuminate\Http\Request;
use App\Models\Setting;
use App\Models\Branch;

class SettingsController extends Controller
{
    // ==========================================
    // 1. BUSINESS PROFILE (Key-Value Setup)
    // ==========================================
    public function getProfile()
    {
        $settings = Setting::pluck('value', 'key')->toArray();

        return response()->json([
            'success' => true,
            'data' => [
                'company_name' => $settings['company_name'] ?? '',
                'phone' => $settings['phone'] ?? '',
                'email' => $settings['email'] ?? '',
                'address' => $settings['address'] ?? '',
                'currency' => $settings['currency'] ?? 'BDT',
                'timezone' => $settings['timezone'] ?? 'Asia/Dhaka',
                'logo' => $settings['logo'] ?? null,
            ]
        ]);
    }

    public function updateProfile(Request $request)
    {
        $request->validate([
            'company_name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email',
            'address' => 'nullable|string',
            'currency' => 'required|string|max:10',
            'timezone' => 'required|string',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048'
        ]);

        $data = $request->only(['company_name', 'phone', 'email', 'address', 'currency', 'timezone']);

        foreach ($data as $key => $value) {
            if ($value !== null) {
                Setting::updateOrCreate(
                    ['key' => $key],
                    ['value' => $value, 'group' => 'general', 'type' => 'string']
                );
            }
        }
        if ($request->hasFile('logo')) {
            $file = $request->file('logo');
            $filename = time() . '_' . preg_replace('/\s+/', '_', $file->getClientOriginalName());


            $file->move(public_path('uploads/logos'), $filename);

            Setting::updateOrCreate(
                ['key' => 'logo'],
                ['value' => '/uploads/logos/' . $filename, 'group' => 'general', 'type' => 'string']
            );
        }

        return response()->json(['success' => true, 'message' => 'Business profile updated successfully!']);
    }

    // ==========================================
    // 2. BRANCHES / LOCATIONS
    // ==========================================
    public function getBranches()
    {
        $branches = Branch::orderBy('created_at', 'desc')->get();
        return response()->json(['success' => true, 'data' => $branches]);
    }

    public function storeBranch(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:branches,code',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'is_main' => 'boolean',
            'is_active' => 'boolean'
        ]);

        Branch::create($request->all());
        return response()->json(['success' => true, 'message' => 'Branch created successfully!']);
    }

    public function updateBranch(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:branches,code,'.$id,
        ]);

        $branch = Branch::findOrFail($id);
        $branch->update($request->all());

        return response()->json(['success' => true, 'message' => 'Branch updated successfully!']);
    }

    public function deleteBranch($id)
    {
        Branch::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Branch deleted successfully!']);
    }
    // ==========================================
    // 2. PAYMENT METHODS (JSON Config)
    // ==========================================
    public function getPaymentMethods()
    {
        $setting = Setting::where('key', 'payment_methods')->first();

        // Default Payment Methods
        $defaultMethods = [
            ['id' => 'cash', 'name' => 'Cash Payment', 'type' => 'cash', 'is_active' => 1, 'details' => 'Receive cash at the counter.'],
            ['id' => 'bkash', 'name' => 'bKash', 'type' => 'mobile', 'is_active' => 0, 'details' => 'Merchant No: '],
            ['id' => 'nagad', 'name' => 'Nagad', 'type' => 'mobile', 'is_active' => 0, 'details' => 'Merchant No: '],
            ['id' => 'bank', 'name' => 'Bank Transfer', 'type' => 'bank', 'is_active' => 0, 'details' => 'A/C Name: \nA/C No: '],
            ['id' => 'card', 'name' => 'Credit/Debit Card', 'type' => 'card', 'is_active' => 0, 'details' => 'POS Terminal Swipe'],
        ];

        $methods = $setting ? json_decode($setting->value, true) : $defaultMethods;

        return response()->json(['success' => true, 'data' => $methods]);
    }

    public function updatePaymentMethods(Request $request)
    {
        $request->validate([
            'payment_methods' => 'required|array'
        ]);

        Setting::updateOrCreate(
            ['key' => 'payment_methods'],
            ['value' => json_encode($request->payment_methods), 'group' => 'pos', 'type' => 'json']
        );

        return response()->json(['success' => true, 'message' => 'Payment methods updated successfully!']);
    }
    // ==========================================
    // 3. INVOICE SETTINGS (Templates & Formats)
    // ==========================================
    public function getInvoiceSettings()
    {
        $settings = Setting::where('group', 'invoice')->pluck('value', 'key')->toArray();

        return response()->json([
            'success' => true,
            'data' => [
                'invoice_prefix' => $settings['invoice_prefix'] ?? 'INV-',
                'invoice_template' => $settings['invoice_template'] ?? 'standard',
                'invoice_footer' => $settings['invoice_footer'] ?? 'Thank you for your business! Please come again.',
                'show_tax_summary' => isset($settings['show_tax_summary']) ? (int)$settings['show_tax_summary'] : 1,
                'show_watermark' => isset($settings['show_watermark']) ? (int)$settings['show_watermark'] : 0,
            ]
        ]);
    }

    public function updateInvoiceSettings(Request $request)
    {
        $data = $request->only(['invoice_prefix', 'invoice_template', 'invoice_footer', 'show_tax_summary', 'show_watermark']);

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => 'invoice', 'type' => 'string']
            );
        }

        return response()->json(['success' => true, 'message' => 'Invoice settings updated successfully!']);
    }
    // 4. EMAIL & SMS SETTINGS (Communications)
    public function getCommunicationSettings()
    {
        // 'communications'
        $settings = Setting::where('group', 'communications')->pluck('value', 'key')->toArray();

        return response()->json([
            'success' => true,
            'data' => [
                // Email (SMTP)
                'mail_mailer' => $settings['mail_mailer'] ?? 'smtp',
                'mail_host' => $settings['mail_host'] ?? '',
                'mail_port' => $settings['mail_port'] ?? '587',
                'mail_username' => $settings['mail_username'] ?? '',
                'mail_password' => $settings['mail_password'] ?? '',
                'mail_encryption' => $settings['mail_encryption'] ?? 'tls',
                'mail_from_address' => $settings['mail_from_address'] ?? '',
                'mail_from_name' => $settings['mail_from_name'] ?? '',

                // SMS Gateway
                'sms_provider' => $settings['sms_provider'] ?? 'twilio',
                'sms_api_key' => $settings['sms_api_key'] ?? '',
                'sms_sender_id' => $settings['sms_sender_id'] ?? '',
            ]
        ]);
    }

    public function updateCommunicationSettings(Request $request)
    {
        $data = $request->only([
            'mail_mailer', 'mail_host', 'mail_port', 'mail_username', 'mail_password',
            'mail_encryption', 'mail_from_address', 'mail_from_name',
            'sms_provider', 'sms_api_key', 'sms_sender_id'
        ]);

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => 'communications', 'type' => 'string']
            );
        }

        return response()->json(['success' => true, 'message' => 'Communication settings updated successfully!']);
    }
    // ==========================================
    // 5. BARCODE FORMATS & SETTINGS
    // ==========================================
    public function getBarcodeSettings()
    {
        // 'barcode'
        $settings = Setting::where('group', 'barcode')->pluck('value', 'key')->toArray();

        return response()->json([
            'success' => true,
            'data' => [
                'barcode_type' => $settings['barcode_type'] ?? 'CODE128',
                'label_width' => $settings['label_width'] ?? '40',
                'label_height' => $settings['label_height'] ?? '20',
                'show_business_name' => isset($settings['show_business_name']) ? (int)$settings['show_business_name'] : 1,
                'show_product_name' => isset($settings['show_product_name']) ? (int)$settings['show_product_name'] : 1,
                'show_price' => isset($settings['show_price']) ? (int)$settings['show_price'] : 1,
            ]
        ]);
    }

    public function updateBarcodeSettings(Request $request)
    {
        $data = $request->only([
            'barcode_type', 'label_width', 'label_height',
            'show_business_name', 'show_product_name', 'show_price'
        ]);

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => 'barcode', 'type' => 'string']
            );
        }

        return response()->json(['success' => true, 'message' => 'Barcode settings updated successfully!']);
    }
    // ==========================================
    // 6. API & WEBHOOKS SETTINGS
    // ==========================================
    public function getApiSettings(Request $request)
    {
        // 1. Get user's active API tokens (Laravel Sanctum)
        $tokens = $request->user()->tokens()->select('id', 'name', 'last_used_at', 'created_at')->get();

        // 2. Get Webhook Settings
        $webhookUrl = Setting::where('group', 'api')->where('key', 'webhook_url')->value('value');
        $webhookSecret = Setting::where('group', 'api')->where('key', 'webhook_secret')->value('value');

        return response()->json([
            'success' => true,
            'data' => [
                'tokens' => $tokens,
                'webhook_url' => $webhookUrl ?? '',
                'webhook_secret' => $webhookSecret ?? ''
            ]
        ]);
    }

    public function generateApiToken(Request $request)
    {
        $request->validate(['name' => 'required|string|max:255']);

        // Generate new Sanctum token
        $token = $request->user()->createToken($request->name);

        return response()->json([
            'success' => true,
            'message' => 'API Key generated successfully!',
            'token' => $token->plainTextToken // This is shown only once!
        ]);
    }

    public function revokeApiToken(Request $request, $id)
    {
        $request->user()->tokens()->where('id', $id)->delete();
        return response()->json(['success' => true, 'message' => 'API Key revoked successfully!']);
    }

    public function updateWebhookSettings(Request $request)
    {
        $data = $request->only(['webhook_url', 'webhook_secret']);

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => 'api', 'type' => 'string']
            );
        }

        return response()->json(['success' => true, 'message' => 'Webhook configurations saved successfully!']);
    }
    // 7. LANGUAGE & TIMEZONE (Localization)

    public function getLocalizationSettings()
    {

        $settings = Setting::where('group', 'localization')->pluck('value', 'key')->toArray();

        return response()->json([
            'success' => true,
            'data' => [
                'language' => $settings['language'] ?? 'en',
                'timezone' => $settings['timezone'] ?? 'Asia/Dhaka',
                'date_format' => $settings['date_format'] ?? 'Y-m-d',
                'time_format' => $settings['time_format'] ?? '12h',
            ]
        ]);
    }

    public function updateLocalizationSettings(Request $request)
    {
        $data = $request->only(['language', 'timezone', 'date_format', 'time_format']);

        foreach ($data as $key => $value) {

            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => 'localization', 'type' => 'string']
            );
        }

        return response()->json(['success' => true, 'message' => 'Localization settings updated successfully!']);
    }
    // 8. BACKUP & RESTORE SETTINGS
    public function getBackupSettings()
    {
        $settings = Setting::where('group', 'backup')->pluck('value', 'key')->toArray();


        $tenantId = tenant('id');
        $storagePath = storage_path('app/backups/' . $tenantId);
        $backupFiles = [];

        if (File::exists($storagePath)) {
            $files = File::files($storagePath);
            foreach ($files as $index => $file) {
                $backupFiles[] = [
                    'id' => $index + 1,
                    'name' => $file->getFilename(),
                    'size' => number_format($file->getSize() / 1048576, 2) . ' MB', // Bytes to MB
                    'raw_date' => $file->getMTime(), // For sorting newest first
                    'date' => date('F d, Y - h:i A', $file->getMTime())
                ];
            }

            usort($backupFiles, fn($a, $b) => $b['raw_date'] <=> $a['raw_date']);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'auto_backup' => isset($settings['auto_backup']) ? (int)$settings['auto_backup'] : 1,
                'backup_frequency' => $settings['backup_frequency'] ?? 'daily',
                'notification_email' => $settings['notification_email'] ?? '',
                'recent_backups' => $backupFiles
            ]
        ]);
    }

    public function updateBackupSettings(Request $request)
    {
        $data = $request->only(['auto_backup', 'backup_frequency', 'notification_email']);

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => 'backup', 'type' => 'string']
            );
        }

        return response()->json(['success' => true, 'message' => 'Backup preferences saved successfully!']);
    }

    public function generateManualBackup()
    {
        $tenantId = tenant('id');
        $dbName = config('database.connections.tenant.database');
        $dbUser = env('DB_USERNAME', 'root');
        $dbPass = env('DB_PASSWORD', '');


        $storagePath = storage_path('app/backups/' . $tenantId);
        if (!File::exists($storagePath)) {
            File::makeDirectory($storagePath, 0755, true);
        }

        $fileName = 'backup_' . $tenantId . '_' . date('Y_m_d_H_i_s') . '.sql';
        $filePath = $storagePath . '/' . $fileName;

        //  mysqldump
        $passString = $dbPass ? "-p{$dbPass}" : "";
        $command = "mysqldump -u {$dbUser} {$passString} {$dbName} > \"{$filePath}\"";

        
        exec($command, $output, $returnVar);

        if ($returnVar !== 0) {
            return response()->json(['success' => false, 'message' => 'Backup failed! Make sure MySQL bin path is accessible.']);
        }

        return response()->json([
            'success' => true,
            'message' => 'Real database backup generated successfully!'
        ]);
    }

    public function downloadBackup($fileName)
    {
        $tenantId = tenant('id');
        $filePath = storage_path('app/backups/' . $tenantId . '/' . $fileName);

        if (File::exists($filePath)) {
            return response()->download($filePath);
        }

        return response()->json(['success' => false, 'message' => 'File not found!'], 404);
    }
}
