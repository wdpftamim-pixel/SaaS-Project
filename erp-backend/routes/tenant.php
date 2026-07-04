<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Mail;
use App\Models\Setting;
use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

// Controllers
use App\Http\Controllers\Tenant\AuthController;
use App\Http\Controllers\Tenant\CategoryController;
use App\Http\Controllers\Tenant\BrandController;
use App\Http\Controllers\Tenant\UnitController;
use App\Http\Controllers\Tenant\ProductController;
use App\Http\Controllers\Tenant\ProductVariantController;
use App\Http\Controllers\Tenant\BarcodeController;
use App\Http\Controllers\Tenant\BranchController;
use App\Http\Controllers\Tenant\StockAdjustmentController;
use App\Http\Controllers\Tenant\StockTransferController;
use App\Http\Controllers\Tenant\ProductSerialController;
use App\Http\Controllers\Tenant\ProductImportController;
use App\Http\Controllers\Tenant\SupplierController;
use App\Http\Controllers\Tenant\CustomerController;
use App\Http\Controllers\Tenant\PurchaseController;
use App\Http\Controllers\Tenant\PurchaseReturnController;
use App\Http\Controllers\Tenant\SaleController;
use App\Http\Controllers\Tenant\SaleReturnController;
use App\Http\Controllers\Tenant\QuotationController;
use App\Http\Controllers\Tenant\ProformaInvoiceController;
use App\Http\Controllers\Tenant\DeliveryNoteController;
use App\Http\Controllers\Tenant\ExpenseCategoryController;
use App\Http\Controllers\Tenant\ExpenseController;
use App\Http\Controllers\Tenant\CashRegisterController;
use App\Http\Controllers\Tenant\TaxRateController;
use App\Http\Controllers\Tenant\BankAccountController;
use App\Http\Controllers\Tenant\ChartOfAccountController;
use App\Http\Controllers\Tenant\FinanceReportController;
use App\Http\Controllers\Tenant\HeldOrderController;
use App\Http\Controllers\Tenant\EmployeeController;
use App\Http\Controllers\Tenant\AttendanceController;
use App\Http\Controllers\Tenant\LeaveController;
use App\Http\Controllers\Tenant\PayrollController;
use App\Http\Controllers\Tenant\ReportController;
use App\Http\Controllers\Tenant\UserRoleController;
use App\Http\Controllers\Tenant\SettingsController;
use App\Http\Controllers\Tenant\ProfileController;
use App\Http\Controllers\Tenant\DashboardController;
use App\Http\Controllers\Tenant\NotificationController;
use App\Http\Controllers\Tenant\SearchController;
use App\Http\Controllers\Tenant\SupportController;
use App\Http\Controllers\Tenant\BillingController;
use App\Http\Controllers\Tenant\AnnouncementController;
/*
|--------------------------------------------------------------------------
| Tenant Routes
|--------------------------------------------------------------------------
*/

Route::middleware([
    'web',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    Route::get('/', function () {
        return 'This is your multi-tenant application. The id of the current tenant is ' . tenant('id');
    });
});

Route::middleware([
    'api',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->prefix('api')->group(function () {

    // Public route (Tenant Login)
    Route::post('/login', [AuthController::class, 'login']);

    // Secured routes by Sanctum Middleware
    Route::middleware('auth:sanctum')->group(function () {

        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/profile/update', [ProfileController::class, 'update']);
        Route::get('/dashboard-stats', [DashboardController::class, 'getStats']);
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::post('/notifications/mark-all-read', [NotificationController::class, 'markAllAsRead']);
        // Global Search API
        Route::get('/search', [SearchController::class, 'globalSearch']);
       // Support Tickets Routes
        Route::get('/support-tickets', [SupportController::class, 'index']);
        Route::post('/support-tickets', [SupportController::class, 'store']);

        // Billing & Subscription Routes
        Route::get('/billing', [BillingController::class, 'index']);
        Route::post('/billing/pay', [BillingController::class, 'storePayment']);
        Route::get('/announcements', [AnnouncementController::class, 'index']);
        // Current User Info
        Route::get('/me', function (Illuminate\Http\Request $request) {
            return response()->json([
                'success' => true,
                'user' => $request->user()->load('roles')
            ]);
        });

        // Inventory Routes
        Route::apiResource('/categories', CategoryController::class);
        Route::apiResource('/brands', BrandController::class);
        Route::apiResource('/units', UnitController::class);
        Route::apiResource('/products', ProductController::class);
        Route::apiResource('/variants', ProductVariantController::class);
        Route::get('/barcode/search', [BarcodeController::class, 'search']);
        Route::apiResource('/branches', BranchController::class);
        Route::apiResource('/stock-adjustments', StockAdjustmentController::class)->only(['index', 'store']);
        Route::apiResource('/stock-transfers', StockTransferController::class)->only(['index', 'store']);
        Route::put('/stock-transfers/{id}/status', [StockTransferController::class, 'updateStatus']);
        Route::get('/inventory/low-stock', [ProductController::class, 'lowStock']);
        Route::get('/inventory/expiring-soon', [ProductController::class, 'expiringSoon']);
        Route::get('/serial-tracking/products', [ProductSerialController::class, 'trackableProducts']);
        Route::put('/serial-tracking/{id}/status', [ProductSerialController::class, 'updateStatus']);
        Route::apiResource('/serial-tracking', ProductSerialController::class)->except(['show', 'update']);
        Route::get('/inventory/import-template', [ProductImportController::class, 'downloadTemplate']);
        Route::post('/inventory/import-products', [ProductImportController::class, 'import']);

        // Suppliers Routes
        Route::get('/suppliers/groups', [SupplierController::class, 'getGroups']);
        Route::apiResource('/suppliers', SupplierController::class);
        Route::post('/suppliers/groups', [SupplierController::class, 'storeGroup']);
        Route::put('/suppliers/groups/{id}', [SupplierController::class, 'updateGroup']);
        Route::delete('/suppliers/groups/{id}', [SupplierController::class, 'destroyGroup']);

        // Customer Management Routes
        Route::get('/customers/groups', [CustomerController::class, 'getGroups']);
        Route::post('/customers/groups', [CustomerController::class, 'storeGroup']);
        Route::put('/customers/groups/{id}', [CustomerController::class, 'updateGroup']);
        Route::delete('/customers/groups/{id}', [CustomerController::class, 'destroyGroup']);
        Route::apiResource('/customers', CustomerController::class);
        Route::put('/customers/{id}/credit-limit', [CustomerController::class, 'updateCreditLimit']);
        Route::put('/customers/{id}/loyalty-points', [CustomerController::class, 'adjustLoyaltyPoints']);

        // Purchase Routes
        Route::apiResource('/purchases', PurchaseController::class);
        Route::post('/purchases/{id}/payments', [PurchaseController::class, 'addPayment']);
        Route::apiResource('/purchase-returns', PurchaseReturnController::class);
        Route::put('/purchases/{id}/receive', [PurchaseController::class, 'markAsReceived']);
        Route::get('/supplier-payments', [SupplierController::class, 'payments']);
        Route::get('/suppliers/{id}/ledger', [SupplierController::class, 'ledger']);

        // Sales Routes
        Route::apiResource('/sales', SaleController::class);
        Route::post('/sales/{id}/payments', [SaleController::class, 'addPayment']);
        Route::apiResource('/sale-returns', SaleReturnController::class);
        Route::apiResource('/quotations', QuotationController::class);
        Route::put('/quotations/{id}/status', [QuotationController::class, 'updateStatus']);
        Route::apiResource('/proforma-invoices', ProformaInvoiceController::class);
        Route::put('/proforma-invoices/{id}/status', [ProformaInvoiceController::class, 'updateStatus']);
        Route::apiResource('/delivery-notes', DeliveryNoteController::class);
        Route::put('/delivery-notes/{id}/status', [DeliveryNoteController::class, 'updateStatus']);
        Route::post('/sale-returns', [SaleReturnController::class, 'store']);
        Route::get('/customers/{id}/ledger', [CustomerController::class, 'ledger']);
        Route::get('/held-orders', [HeldOrderController::class, 'index']);
        Route::post('/held-orders', [HeldOrderController::class, 'store']);
        Route::get('/held-orders/{id}', [HeldOrderController::class, 'show']);
        Route::delete('/held-orders/{id}', [HeldOrderController::class, 'destroy']);

        // ACCOUNTS & FINANCE ROUTES
        Route::apiResource('/expense-categories', ExpenseCategoryController::class);
        Route::apiResource('/expenses', ExpenseController::class);
        Route::get('/cash-registers/check-open', [CashRegisterController::class, 'checkOpen']);
        Route::post('/cash-registers/open', [CashRegisterController::class, 'openRegister']);
        Route::post('/cash-registers/{id}/close', [CashRegisterController::class, 'closeRegister']);
        Route::get('/cash-registers', [CashRegisterController::class, 'index']);
        Route::apiResource('/tax-rates', TaxRateController::class);
        Route::apiResource('/bank-accounts', BankAccountController::class);
        Route::get('/chart-of-accounts/summary', [ChartOfAccountController::class, 'getSummary']);
        Route::get('/finance/cash-flow', [FinanceReportController::class, 'getCashFlow']);
        Route::get('/finance/day-end', [FinanceReportController::class, 'getDayEndReports']);

        // HR & Payroll Routes
        Route::get('/departments', [EmployeeController::class, 'getDepartments']);
        Route::get('/designations', [EmployeeController::class, 'getDesignations']);
        Route::apiResource('employees', EmployeeController::class);
        Route::get('/attendances/by-date', [AttendanceController::class, 'getByDate']);
        Route::post('/attendances/bulk', [AttendanceController::class, 'storeBulk']);
        Route::post('/departments', [EmployeeController::class, 'storeDepartment']);
        Route::post('/designations', [EmployeeController::class, 'storeDesignation']);
        Route::get('/leave-types', [LeaveController::class, 'getLeaveTypes']);
        Route::post('/leave-types', [LeaveController::class, 'storeLeaveType']);
        Route::get('/leaves', [LeaveController::class, 'index']);
        Route::post('/leaves', [LeaveController::class, 'store']);
        Route::put('/leaves/{id}/status', [LeaveController::class, 'updateStatus']);
        Route::delete('/leaves/{id}', [LeaveController::class, 'destroy']);
        Route::post('/employees/bulk-salary', [EmployeeController::class, 'updateBulkSalary']);
        Route::get('/payrolls', [PayrollController::class, 'index']);
        Route::get('/payrolls/generate', [PayrollController::class, 'generate']);
        Route::post('/payrolls/bulk', [PayrollController::class, 'storeBulk']);
        Route::put('/payrolls/{id}/pay', [PayrollController::class, 'markAsPaid']);
        Route::get('/payrolls/adjustments', [PayrollController::class, 'getAdjustments']);
        Route::post('/payrolls/adjustments', [PayrollController::class, 'storeAdjustment']);
        Route::get('/leaves/ledger/{employeeId}', [LeaveController::class, 'employeeLedger']);
        Route::put('/payrolls/adjustments/{id}', [PayrollController::class, 'updateAdjustment']);
        Route::delete('/payrolls/adjustments/{id}', [PayrollController::class, 'deleteAdjustment']);

        // Reports & Analytics
        Route::get('/reports/sales', [ReportController::class, 'salesReport']);
        Route::get('/reports/purchases', [ReportController::class, 'purchaseReport']);
        Route::get('/reports/stock', [ReportController::class, 'stockReport']);
        Route::get('/reports/profit-loss', [ReportController::class, 'profitLossReport']);
        Route::get('/reports/customers', [ReportController::class, 'customerReport']);
        Route::get('/reports/suppliers', [ReportController::class, 'supplierReport']);
        Route::get('/reports/tax', [ReportController::class, 'taxReport']);
        Route::get('/reports/top-products', [ReportController::class, 'topProductsReport']);
        Route::get('/reports/cash-flow', [ReportController::class, 'cashFlowReport']);
        Route::get('/reports/audit-logs', [ReportController::class, 'auditLogsReport']);

        // Settings
        Route::get('/settings/profile', [SettingsController::class, 'getProfile']);
        Route::post('/settings/profile', [SettingsController::class, 'updateProfile']);
        Route::get('/settings/roles', [UserRoleController::class, 'getRoles']);
        Route::put('/settings/roles/{id}/permissions', [UserRoleController::class, 'updateRolePermissions']);
        Route::get('/settings/users', [UserRoleController::class, 'getUsers']);
        Route::post('/settings/users', [UserRoleController::class, 'storeUser']);
        Route::put('/settings/users/{id}', [UserRoleController::class, 'updateUser']);
        Route::get('/settings/payment-methods', [SettingsController::class, 'getPaymentMethods']);
        Route::post('/settings/payment-methods', [SettingsController::class, 'updatePaymentMethods']);
        Route::get('/settings/invoice-templates', [SettingsController::class, 'getInvoiceSettings']);
        Route::post('/settings/invoice-templates', [SettingsController::class, 'updateInvoiceSettings']);
        Route::get('/settings/communications', [SettingsController::class, 'getCommunicationSettings']);
        Route::post('/settings/communications', [SettingsController::class, 'updateCommunicationSettings']);
        Route::get('/settings/barcode-formats', [SettingsController::class, 'getBarcodeSettings']);
        Route::post('/settings/barcode-formats', [SettingsController::class, 'updateBarcodeSettings']);
        Route::get('/settings/api-webhooks', [SettingsController::class, 'getApiSettings']);
        Route::post('/settings/api-tokens', [SettingsController::class, 'generateApiToken']);
        Route::delete('/settings/api-tokens/{id}', [SettingsController::class, 'revokeApiToken']);
        Route::post('/settings/webhooks', [SettingsController::class, 'updateWebhookSettings']);
        Route::get('/settings/localization', [SettingsController::class, 'getLocalizationSettings']);
        Route::post('/settings/localization', [SettingsController::class, 'updateLocalizationSettings']);
        Route::get('/settings/backup', [SettingsController::class, 'getBackupSettings']);
        Route::post('/settings/backup', [SettingsController::class, 'updateBackupSettings']);
        Route::post('/settings/backup/generate', [SettingsController::class, 'generateManualBackup']);
        Route::get('/settings/backup/download/{fileName}', [SettingsController::class, 'downloadBackup']);
    });

    // Email Test Route (Inside Tenant because it uses Tenant DB settings)
    Route::get('/test-email', function () {
        try {
            $settings = Setting::where('group', 'communications')->pluck('value', 'key')->toArray();

            if (empty($settings['mail_host'])) {
                return "Error: SMTP Settings are empty. Please configure them from frontend.";
            }

            app('mail.manager')->forgetMailers();

            Config::set('mail.mailers.smtp.host', $settings['mail_host']);
            Config::set('mail.mailers.smtp.port', $settings['mail_port']);
            Config::set('mail.mailers.smtp.username', $settings['mail_username']);
            Config::set('mail.mailers.smtp.password', $settings['mail_password']);
            Config::set('mail.mailers.smtp.encryption', $settings['mail_encryption']);
            Config::set('mail.from.address', $settings['mail_from_address']);
            Config::set('mail.from.name', $settings['mail_from_name']);

            Mail::mailer('smtp')->raw('Hello! This is a test email from your Multi-Tenant SaaS ERP system. Your dynamic SMTP configuration is working perfectly!', function ($message) {
                $message->to('test@example.com')
                        ->subject('SaaS ERP - SMTP Test Successful');
            });

            return '✅ Success! Test email sent successfully over SMTP using dynamic database configuration.';
        } catch (\Exception $e) {
            return '❌ Failed: ' . $e->getMessage();
        }
    });

});
