<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 255)->unique(); // e.g. 'company_name', 'currency'
            $table->longText('value')->nullable(); // e.g. 'ABC Corp', 'BDT'
            $table->string('group', 100)->default('general'); // e.g. 'general', 'invoice'
            $table->string('type', 50)->default('string'); // e.g. 'string', 'boolean'
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
