<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CashRegisterTransaction extends Model
{
    protected $guarded = [];

    public function register() { return $this->belongsTo(CashRegister::class, 'register_id'); }
}
