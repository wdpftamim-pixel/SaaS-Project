<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveryNoteItem extends Model
{
    protected $guarded = [];

    public function deliveryNote() { return $this->belongsTo(DeliveryNote::class, 'delivery_note_id'); }
    public function product() { return $this->belongsTo(Product::class); }
    public function variant() { return $this->belongsTo(ProductVariant::class); }
}
