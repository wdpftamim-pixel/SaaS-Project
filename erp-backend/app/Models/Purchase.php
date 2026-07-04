<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Purchase extends Model
{
    use HasFactory, SoftDeletes;

    protected $guarded = ['id'];

    // Supplier Relation
    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    //  Items Relation
    public function items()
    {
        return $this->hasMany(PurchaseItem::class);
    }

    //  User Relation
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Branch Relation
    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }
}
