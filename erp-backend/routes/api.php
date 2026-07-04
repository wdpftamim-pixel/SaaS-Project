<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Central Controllers
use App\Http\Controllers\Central\AuthController as CentralAuthController;
use App\Http\Controllers\Central\SaasDashboardController;
use App\Http\Controllers\Central\ProfileController as CentralProfileController;
use App\Http\Controllers\Central\TenantController;
use App\Http\Controllers\Central\PlanController;
use App\Http\Controllers\Central\BillingController;
use App\Http\Controllers\Central\DomainController;
use App\Http\Controllers\Central\TicketController;
use App\Http\Controllers\Central\AnnouncementController;
use App\Http\Controllers\Central\TenantBackupController;
use App\Http\Controllers\Central\AnalyticsController;
use App\Http\Controllers\Central\PaymentMethodController;


/*
|--------------------------------------------------------------------------
| API Routes (Central Database)
|--------------------------------------------------------------------------
*/

foreach (config('tenancy.central_domains') as $domain) {
    Route::domain($domain)->group(function () {

        // ==========================================
        //  SaaS Admin Authentication
        // ==========================================
        Route::post('/login', [CentralAuthController::class, 'login']);
        Route::post('/register-tenant', [TenantController::class, 'registerPublicTenant']);

        // ==========================================
        //  SaaS Protected Routes
        // ==========================================
        Route::middleware('auth:sanctum')->group(function () {

            // SaaS Logout
            Route::post('/logout', [CentralAuthController::class, 'logout']);
            Route::post('/profile/update', [CentralProfileController::class, 'update']);


            Route::get('/notifications', function () {
                return response()->json(['success' => true, 'data' => []]);
            });
            Route::post('/notifications/mark-all-read', function () {
                return response()->json(['success' => true]);
            });
            // Get Current SaaS Admin Info
            Route::get('/me', function (Request $request) {
                return response()->json([
                    'success' => true,
                    'user' => [
                        'id' => $request->user()->id,
                        'name' => $request->user()->name,
                        'email' => $request->user()->email,
                        'avatar' => $request->user()->avatar,
                        'roles' => [['name' => 'Super Admin']]
                    ]
                ]);
            });

            // SaaS Modules
            Route::prefix('saas')->group(function () {
                Route::get('/dashboard-stats', [SaasDashboardController::class, 'getDashboardStats']);
                // Route::apiResource('/tenants', TenantController::class);
                //  Tenants / Businesses
                Route::get('/tenants', [TenantController::class, 'index']);
                Route::post('/tenants', [TenantController::class, 'store']);
                Route::put('/tenants/{id}', [TenantController::class, 'update']);
                Route::patch('/tenants/{id}/toggle-status', [TenantController::class, 'toggleStatus']);
                //  Subscription Plans Routes
                Route::get('/plans', [PlanController::class, 'index']);
                Route::post('/plans', [PlanController::class, 'store']);
                Route::put('/plans/{id}', [PlanController::class, 'update']);
                Route::delete('/plans/{id}', [PlanController::class, 'destroy']);
                Route::patch('/plans/{id}/toggle-feature', [PlanController::class, 'toggleFeature']);
                //  Billing & Payments Route
                Route::get('/billing', [BillingController::class, 'index']);
                Route::get('/domains', [DomainController::class, 'index']);
                Route::patch('/billing/{id}/status', [BillingController::class, 'updateStatus']);
                //  Support Tickets Routes
                Route::get('/tickets', [TicketController::class, 'index']);
                Route::patch('/tickets/{id}/status', [TicketController::class, 'updateStatus']);
                //  System Announcements Routes
                Route::get('/announcements', [AnnouncementController::class, 'index']);
                Route::post('/announcements', [AnnouncementController::class, 'store']);
                Route::delete('/announcements/{id}', [AnnouncementController::class, 'destroy']);
                //  Tenant Backup Routes
                Route::get('/backups', [TenantBackupController::class, 'index']);
                Route::post('/backups/{id}/trigger', [TenantBackupController::class, 'triggerBackup']);
                Route::get('/analytics', [AnalyticsController::class, 'getUsageStats']);
                Route::get('/payment-methods', [PaymentMethodController::class, 'index']);
                Route::post('/payment-methods', [PaymentMethodController::class, 'store']);
                Route::delete('/payment-methods/{id}', [PaymentMethodController::class, 'destroy']);
            });
        });

    });
}
