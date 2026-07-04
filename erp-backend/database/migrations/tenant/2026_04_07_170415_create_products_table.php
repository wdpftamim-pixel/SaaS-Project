<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
   public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name', 255);
            $table->string('slug', 255)->unique();
            $table->string('sku', 100)->nullable()->unique();
            $table->string('barcode', 100)->nullable()->unique();

            // Foreign Keys
            $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
            $table->foreignId('brand_id')->nullable()->constrained('brands')->nullOnDelete();
            $table->foreignId('unit_id')->constrained('units')->cascadeOnDelete();

            // Pricing & Stock
            $table->decimal('cost_price', 15, 4)->default(0);
            $table->decimal('selling_price', 15, 4)->default(0);
            $table->decimal('wholesale_price', 15, 4)->nullable();
            $table->decimal('stock_qty', 15, 4)->default(0);
            $table->decimal('alert_qty', 15, 4)->default(10);

            // Flags
            $table->boolean('has_variants')->default(false);
            $table->boolean('allow_negative_stock')->default(false);
            $table->boolean('track_serial')->default(false);
            $table->boolean('is_service')->default(false);

            // Details
            $table->string('featured_image', 255)->nullable();
            $table->longText('description')->nullable();
            $table->text('note')->nullable();
            $table->boolean('is_active')->default(true);
            $table->date('expiry_date')->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
