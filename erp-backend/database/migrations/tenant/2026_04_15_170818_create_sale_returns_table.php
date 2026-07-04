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
    Schema::create('sale_returns', function (Blueprint $table) {
        $table->id();
        $table->string('reference_no', 100)->unique();
        $table->foreignId('sale_id')->constrained('sales')->onDelete('cascade');
        $table->foreignId('customer_id')->nullable()->constrained('customers')->onDelete('set null');
        $table->foreignId('user_id')->constrained('users');
        $table->date('return_date');
        $table->decimal('total_amount', 15, 2);
        $table->string('refund_method', 50); // cash, credit
        $table->enum('status', ['pending', 'completed'])->default('completed');
        $table->text('reason')->nullable();
        $table->timestamps();
        $table->softDeletes();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sale_returns');
    }
};
