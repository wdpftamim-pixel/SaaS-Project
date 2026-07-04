<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class ProductVariant extends Model
{
    // 2. Add LogsActivity to the use statement inside the class
    use HasFactory, SoftDeletes, LogsActivity;

    protected $guarded = ['id'];

    // 3. Define the logging options
   public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['*']) 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->setDescriptionForEvent(fn(string $eventName) => "Variant has been {$eventName}");
    }

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
