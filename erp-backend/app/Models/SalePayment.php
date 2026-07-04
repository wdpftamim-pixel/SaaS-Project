<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SalePayment extends Model
{
    use SoftDeletes;
    protected $guarded = [];

    // [cite: 15]
    public function sale() { return $this->belongsTo(Sale::class); }
}
