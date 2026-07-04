<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Ticket;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Models\Plan;
use Carbon\Carbon;

class DummyDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
 
        $tenant = Tenant::first();
        $plan = Plan::first();

        if (!$tenant) {
            $this->command->info('No tenant found. Please create a tenant first from the React Dashboard.');
            return;
        }

        // ==========================================
        // (Support Tickets)
        // ==========================================
        Ticket::create([
            'tenant_id' => $tenant->id,
            'subject' => 'My invoice printer is not working',
            'message' => 'I cannot print invoices from the POS screen. It shows a connection error. Please help.',
            'priority' => 'High',
            'status' => 'Open',
        ]);

        Ticket::create([
            'tenant_id' => $tenant->id,
            'subject' => 'How to add multiple branches?',
            'message' => 'I want to know the process of adding a new branch to my system.',
            'priority' => 'Medium',
            'status' => 'Resolved',
        ]);

        // ==========================================
        // (Billing & Payments)
        // ==========================================
        if ($plan) {
            Subscription::create([
                'tenant_id' => $tenant->id,
                'plan_id' => $plan->id,
                'starts_at' => Carbon::now(),
                'ends_at' => Carbon::now()->addMonth(),
                'amount_paid' => $plan->price ?? 299,
                'payment_method' => 'bKash',
                'transaction_id' => 'TRX' . rand(100000, 999999),
                'status' => 'active',
            ]);
        }

        $this->command->info('Success! Dummy Tickets and Billing records created.');
    }
}
