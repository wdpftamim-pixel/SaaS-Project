<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('cash_register_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('register_id')->constrained('cash_registers')->onDelete('cascade');
            $table->enum('type', ['sale_in', 'return_out', 'expense_out', 'cash_in', 'cash_out']);
            $table->decimal('amount', 15, 2);
            $table->unsignedBigInteger('reference_id')->nullable(); // sale_id or expense_id
            $table->string('description', 255);
            $table->timestamp('performed_at')->useCurrent();
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('cash_register_transactions'); }
};
