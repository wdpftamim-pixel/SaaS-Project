<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Ticket;

class SupportController extends Controller
{
    /**
     * Get tickets for the currently logged-in tenant
     */
   /**
     * Get tickets for the currently logged-in tenant with Pagination
     */
    public function index(Request $request)
    {
        try {
            $tenantId = tenant('id');

            $tickets = Ticket::where('tenant_id', $tenantId)
                             ->orderBy('created_at', 'desc')
                             ->paginate(5);

            return response()->json([
                'success' => true,
                'data' => $tickets->items(), 
                'pagination' => [
                    'current_page' => $tickets->currentPage(),
                    'last_page' => $tickets->lastPage(),
                    'total' => $tickets->total()
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Create a new support ticket
     */
    public function store(Request $request)
    {
        $request->validate([
            'subject' => 'required|string|max:255',
            'message' => 'required|string',
            'priority' => 'required|string|in:Low,Medium,High'
        ]);

        try {
            $ticket = Ticket::create([
                'tenant_id' => tenant('id'),
                'subject' => $request->subject,
                'message' => $request->message,
                'priority' => $request->priority,
                'status' => 'Open'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Support ticket created successfully!',
                'data' => $ticket
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
