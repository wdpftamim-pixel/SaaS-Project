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
        Schema::create('stock_adjustments', function (Blueprint $table) {
            $table->id();
            $table->string('reference_no', 100)->unique(); // e.g., ADJ-2024-001
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('variant_id')->nullable()->constrained('product_variants')->nullOnDelete();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();

            $table->enum('type', ['addition', 'deduction']); // Add or Deduct
            $table->decimal('quantity', 15, 4);
            $table->decimal('quantity_before', 15, 4)->default(0); // Snapshot
            $table->decimal('quantity_after', 15, 4)->default(0);  // Snapshot

            $table->text('reason'); // e.g., Damaged, Found, Opening Stock
            $table->foreignId('user_id')->constrained('users'); // Who made it

            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_adjustments');
    }
};
