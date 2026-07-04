<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Support\Facades\Hash;

class TenantDatabaseSeeder extends Seeder
{
    public function run(): void
    {
       
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // 2. Default Permissions
        $permissions = [
            'sales.create', 'sales.view', 'sales.delete',
            'inventory.manage', 'reports.view', 'settings.manage'
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        // 3. Default Roles
        $superAdmin = Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);
        $manager = Role::firstOrCreate(['name' => 'Manager', 'guard_name' => 'web']);
        $cashier = Role::firstOrCreate(['name' => 'Cashier', 'guard_name' => 'web']);

        // 4. Role-এ Permission Assign করা
        $manager->syncPermissions(['sales.create', 'sales.view', 'inventory.manage', 'reports.view']);
        $cashier->syncPermissions(['sales.create', 'sales.view']);


        // 5. Default Admin User
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@shop1.com'], // email check
            [
                'name' => 'Admin User',
                'password' => Hash::make('password123'),
                'is_active' => 1, // SUSPENDED
            ]
        );

        // 6. User Super Admin
        $adminUser->assignRole($superAdmin);
    }
}
