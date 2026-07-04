<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::dropIfExists('sales');
        Schema::create('sales', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_no', 100)->unique();
            $table->foreignId('customer_id')->nullable()->constrained('customers')->onDelete('set null');
            $table->foreignId('branch_id')->nullable()->constrained('branches')->onDelete('set null');
            $table->foreignId('user_id')->constrained('users');

            // FIX: Removed strict constraints because these tables will be created in future modules
            $table->unsignedBigInteger('cash_register_id')->nullable();
            $table->unsignedBigInteger('coupon_id')->nullable();

            $table->date('sale_date');
            $table->decimal('subtotal', 15, 2);
            $table->decimal('item_discount', 15, 2)->default(0);
            $table->decimal('cart_discount', 15, 2)->default(0);
            $table->decimal('coupon_discount', 15, 2)->default(0);

            $table->decimal('taxable_amount', 15, 2);
            $table->decimal('tax_amount', 15, 2)->default(0);
            $table->decimal('total_amount', 15, 2);

            $table->decimal('paid_amount', 15, 2)->default(0);
            $table->decimal('due_amount', 15, 2)->default(0);
            $table->decimal('change_amount', 15, 2)->default(0);
            $table->decimal('profit', 15, 2)->default(0);

            $table->enum('status', ['completed', 'held', 'cancelled', 'returned'])->default('completed');
            $table->enum('payment_status', ['paid', 'partial', 'unpaid'])->default('unpaid');

            $table->text('note')->nullable();
            $table->text('shipping_address')->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void { Schema::dropIfExists('sales'); }
};
