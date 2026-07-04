<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class HeldOrder extends Model
{
    use SoftDeletes;
    protected $guarded = ['id'];

    public function items() { return $this->hasMany(HeldOrderItem::class); }
    public function customer() { return $this->belongsTo(Customer::class); }
    public function user() { return $this->belongsTo(User::class); }
}
