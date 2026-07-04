<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\StockAdjustment;
use App\Observers\Tenant\StockAdjustmentObserver;
use App\Models\StockTransfer;
use App\Observers\Tenant\StockTransferObserver;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        StockAdjustment::observe(StockAdjustmentObserver::class);
        StockTransfer::observe(StockTransferObserver::class);
    }
}
