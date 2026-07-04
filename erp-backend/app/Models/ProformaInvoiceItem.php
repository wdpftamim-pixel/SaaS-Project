<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProformaInvoiceItem extends Model
{
    protected $guarded = [];

    public function proformaInvoice() { return $this->belongsTo(ProformaInvoice::class, 'proforma_id'); }
    public function product() { return $this->belongsTo(Product::class); }
    public function variant() { return $this->belongsTo(ProductVariant::class); }
}
