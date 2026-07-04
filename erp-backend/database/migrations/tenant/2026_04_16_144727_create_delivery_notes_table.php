<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('delivery_notes', function (Blueprint $table) {
            $table->id();
            $table->string('delivery_no', 100)->unique();
            $table->foreignId('sale_id')->nullable()->constrained('sales')->onDelete('set null'); // যদি ইনভয়েস থেকে চালান হয়
            $table->foreignId('customer_id')->constrained('customers')->onDelete('cascade');
            $table->foreignId('user_id')->constrained('users');
            $table->date('delivery_date');
            $table->enum('status', ['pending', 'delivered', 'cancelled'])->default('pending');
            $table->text('shipping_address')->nullable();
            $table->text('note')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }
    public function down(): void { Schema::dropIfExists('delivery_notes'); }
};
