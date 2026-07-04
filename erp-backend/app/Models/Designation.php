<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Designation extends Model
{
    use HasFactory, SoftDeletes;

    protected $guarded = [];

    // Designation  Department-
    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    // Designation- Employees
    public function employees()
    {
        return $this->hasMany(Employee::class);
    }
}
