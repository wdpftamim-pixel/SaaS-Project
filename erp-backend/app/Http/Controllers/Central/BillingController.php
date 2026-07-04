<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Carbon\Carbon;

class BillingController extends Controller
{
    /**
     * Get all billing history with Pagination
     */
    public function index()
    {
        try {

            $billings = Subscription::with(['tenant', 'plan'])
                        ->orderBy('created_at', 'desc')
                        ->paginate(10);

            $formattedBillings = collect($billings->items())->map(function ($billing) {
                return [
                    'id' => $billing->id,
                    'tenant_name' => $billing->tenant ? $billing->tenant->name : 'Unknown Tenant',
                    'plan_name' => $billing->plan ? $billing->plan->name : 'Unknown Plan',
                    'amount_paid' => $billing->amount_paid,
                    'payment_method' => $billing->payment_method,
                    'transaction_id' => $billing->transaction_id ?? 'N/A',
                    'status' => $billing->status,
                    'starts_at' => $billing->starts_at ? Carbon::parse($billing->starts_at)->format('Y-m-d') : '-',
                    'ends_at' => $billing->ends_at ? Carbon::parse($billing->ends_at)->format('Y-m-d') : '-',
                    'created_at' => Carbon::parse($billing->created_at)->format('d M Y, h:i A')
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $formattedBillings,
                'pagination' => [
                    'current_page' => $billings->currentPage(),
                    'last_page' => $billings->lastPage(),
                    'total' => $billings->total()
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to fetch billing records: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Approve or Reject Payment
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:Approved,Rejected'
        ]);

        try {
            $subscription = Subscription::findOrFail($id);
            $subscription->status = $request->status;

            if ($request->status === 'Approved') {
                $subscription->starts_at = Carbon::now();
                $subscription->ends_at = Carbon::now()->addDays(30);
            }

            $subscription->save();

            return response()->json([
                'success' => true,
                'message' => 'Payment status updated to ' . $request->status . '!'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }
}
