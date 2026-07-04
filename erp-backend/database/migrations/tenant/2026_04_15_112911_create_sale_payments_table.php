<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('sale_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sale_id')->constrained('sales')->onDelete('cascade'); // [cite: 14]
            $table->decimal('amount', 15, 2); // [cite: 14]
            $table->string('method', 50); // [cite: 14]
            $table->string('reference')->nullable(); // [cite: 14]
            $table->timestamp('paid_at'); // [cite: 14]
            $table->text('note')->nullable(); // [cite: 14]

            $table->timestamps(); // [cite: 14]
            $table->softDeletes(); // [cite: 14]
        });
    }

    public function down(): void { Schema::dropIfExists('sale_payments'); }
};
