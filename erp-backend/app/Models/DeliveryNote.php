<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class DeliveryNote extends Model
{
    use SoftDeletes;
    protected $guarded = [];

    public function customer() { return $this->belongsTo(Customer::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function sale() { return $this->belongsTo(Sale::class); }
    public function items() { return $this->hasMany(DeliveryNoteItem::class, 'delivery_note_id'); }
}
