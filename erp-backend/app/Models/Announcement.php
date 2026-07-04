<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Announcement extends Model
{
    protected $connection = 'mysql';
    protected $fillable = ['title', 'message', 'type', 'is_active'];
}
