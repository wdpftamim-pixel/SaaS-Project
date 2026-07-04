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
        if (!Schema::hasColumn('product_variants', 'wholesale_price')) {
            Schema::table('product_variants', function (Blueprint $table) {
                $table->decimal('wholesale_price', 15, 4)->nullable()->after('selling_price');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('product_variants', 'wholesale_price')) {
            Schema::table('product_variants', function (Blueprint $table) {
                $table->dropColumn('wholesale_price');
            });
        }
    }
};
