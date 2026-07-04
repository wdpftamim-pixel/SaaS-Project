<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class PaymentMethod extends Model
{
    protected $connection = 'mysql'; 
    protected $fillable = ['name', 'details', 'is_active'];
}
