<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Subscription;
use App\Models\Plan;
use App\Models\PaymentMethod;

class BillingController extends Controller
{
    public function index()
    {
        try {
            $tenant = tenant();
            $tenantId = $tenant->id;

            $currentPlan = Plan::find($tenant->plan_id);
            $currentSub = Subscription::where('tenant_id', $tenantId)
                            ->where('status', 'Approved') // Active or Approved
                            ->latest()
                            ->first();

            $availablePlans = Plan::where('is_active', true)->get()->map(function($plan) use ($tenant) {
                return [
                    'id' => $plan->id,
                    'name' => $plan->name,
                    'price' => $plan->price,
                    'features' => $plan->description ? explode(',', $plan->description) : ['Basic Features'],
                    'is_current' => $plan->id === $tenant->plan_id
                ];
            });

            $billingHistory = Subscription::where('tenant_id', $tenantId)
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function($sub) {
                    return [
                        'id' => $sub->transaction_id ?? 'INV-'.$sub->id,
                        'date' => \Carbon\Carbon::parse($sub->created_at)->format('d M Y'),
                        'amount' => $sub->amount_paid,
                        'method' => $sub->payment_method,
                        'status' => $sub->status // Pending, Approved, Rejected
                    ];
                });

           $paymentMethods = PaymentMethod::where('is_active', true)->get();
            return response()->json([
                'success' => true,
                'current_plan' => [
                    'name' => $currentPlan ? $currentPlan->name : 'Free Trial',
                    'price' => $currentPlan ? $currentPlan->price : 0,
                    'status' => $tenant->is_active ? 'Active' : 'Inactive',
                    'expires_at' => $currentSub ? \Carbon\Carbon::parse($currentSub->ends_at)->format('d M Y') : 'N/A',
                ],
                'available_plans' => $availablePlans,
                'billing_history' => $billingHistory,
                'payment_methods' => $paymentMethods
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }


    public function storePayment(Request $request)
    {
        $request->validate([
            'plan_id' => 'required|exists:mysql.plans,id',
            'method_id' => 'required|string',
            'sender_number' => 'required|string',
            'trx_id' => 'required|string'
        ]);

        try {
            $plan = Plan::find($request->plan_id);

            // Create Pending Subscription Request
            Subscription::create([
                'tenant_id' => tenant('id'),
                'plan_id' => $plan->id,
                'amount_paid' => $plan->price,
                'payment_method' => $request->method_id . ' (' . $request->sender_number . ')',
                'transaction_id' => $request->trx_id,
                'status' => 'Pending', // SaaS Admin has to approve this
                'starts_at' => null,
                'ends_at' => null,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Payment request submitted for approval.'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
