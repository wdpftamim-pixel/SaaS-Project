<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SaasAdmin;
use Illuminate\Support\Facades\Hash;

class SaasAdminSeeder extends Seeder
{
    public function run(): void
    {
        SaasAdmin::create([
            'name' => 'Super Admin',
            'email' => 'admin@saas-erp.com',
            'password' => Hash::make('password123'), 
        ]);
    }
}
