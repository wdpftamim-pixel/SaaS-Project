<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('sale_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sale_id')->constrained('sales')->onDelete('cascade'); // [cite: 14]
            $table->foreignId('product_id')->constrained('products'); // [cite: 14]
            $table->foreignId('variant_id')->nullable()->constrained('product_variants'); // [cite: 14]

            $table->string('product_name'); // [cite: 14]
            $table->decimal('quantity', 15, 4); // [cite: 14]
            $table->decimal('unit_price', 15, 4); // [cite: 14]
            $table->decimal('cost_price', 15, 4); // [cite: 14]
            $table->decimal('discount', 15, 2)->default(0); // [cite: 14]
            $table->enum('discount_type', ['fixed', 'percentage'])->default('fixed'); // [cite: 14]

            $table->decimal('tax_rate', 8, 4)->default(0); // [cite: 14]
            $table->decimal('tax_amount', 15, 2)->default(0); // [cite: 14]
            $table->decimal('subtotal', 15, 2); // [cite: 14]
            $table->decimal('profit', 15, 2)->default(0); // [cite: 14]
            $table->string('serial_number')->nullable(); // [cite: 14]

            $table->timestamps(); // [cite: 14]
            $table->softDeletes(); // [cite: 14]
        });
    }

    public function down(): void { Schema::dropIfExists('sale_items'); }
};
