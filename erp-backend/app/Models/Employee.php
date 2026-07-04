<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use HasFactory, SoftDeletes;

    protected $guarded = [];

    // System Login Account
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Employee- Department
    public function department()
    {
        return $this->belongsTo(Department::class);
    }

    // Employee- Designation
    public function designation()
    {
        return $this->belongsTo(Designation::class);
    }

    // Employee Branch
    public function branch()
    {
        return $this->belongsTo(Branch::class);
    }

    // Employee- Attendance Record
    public function attendances()
    {
        return $this->hasMany(Attendance::class);
    }

    // Employee- Leave Record
    public function leaves()
    {
        return $this->hasMany(Leave::class);
    }

    // Employee- Payroll Record
    public function payrolls()
    {
        return $this->hasMany(Payroll::class);
    }
}
