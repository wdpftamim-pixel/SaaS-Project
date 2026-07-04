<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Department extends Model
{
    use HasFactory, SoftDeletes;

    protected $guarded = [];

    // Department-Designations
    public function designations()
    {
        return $this->hasMany(Designation::class);
    }

    // Department-Employees
    public function employees()
    {
        return $this->hasMany(Employee::class);
    }
}
