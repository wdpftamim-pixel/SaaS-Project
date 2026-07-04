<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Category extends Model
{
    use HasFactory, SoftDeletes;

    protected $guarded = ['id'];

    // Parent category relation
    public function parent()
    {
        return $this->belongsTo(Category::class, 'parent_id');
    }

    // Sub-categories relation
    public function children()
    {
        return $this->hasMany(Category::class, 'parent_id');
    }
}
