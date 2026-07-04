<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SaleReturn extends Model
{
    use SoftDeletes;

    protected $guarded = []; 

    public function sale() { return $this->belongsTo(Sale::class); }
    public function items() { return $this->hasMany(SaleReturnItem::class, 'return_id'); }
    public function customer() { return $this->belongsTo(Customer::class); }
    public function user() { return $this->belongsTo(User::class); }
}
