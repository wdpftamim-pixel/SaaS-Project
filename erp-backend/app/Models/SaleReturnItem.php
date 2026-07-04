<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SaleReturnItem extends Model
{
    use SoftDeletes;

    protected $guarded = [];

    public function saleReturn() { return $this->belongsTo(SaleReturn::class, 'return_id'); }
    public function saleItem() { return $this->belongsTo(SaleItem::class, 'sale_item_id'); }
    public function product() { return $this->belongsTo(Product::class); }
    public function variant() { return $this->belongsTo(ProductVariant::class); }
}
