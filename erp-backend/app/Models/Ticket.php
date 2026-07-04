<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    protected $connection = 'mysql';

    protected $fillable = [
        'tenant_id', 'subject', 'message', 'priority', 'status'
    ];

    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }
}
