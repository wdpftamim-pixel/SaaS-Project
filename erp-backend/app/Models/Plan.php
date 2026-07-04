<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Subscription;

class Plan extends Model
{
    use HasFactory, SoftDeletes;
    protected $connection = 'mysql';
    protected $fillable = [
        'name', 'slug', 'price', 'max_products', 'max_users',
        'max_branches', 'can_use_api', 'can_export', 'is_active',
        'sort_order', 'description'
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'can_use_api' => 'boolean',
        'can_export' => 'boolean',
        'is_active' => 'boolean',
    ];

    // Relations
    public function tenants()
    {
        return $this->hasMany(Tenant::class);
    }

    public function subscriptions()
    {
        return $this->hasMany(Subscription::class);
    }
}
