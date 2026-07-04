<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\Request;

class TicketController extends Controller
{
    /**
     * Fetch all support tickets for SaaS Admin
     */
   /**
     * Fetch all support tickets for SaaS Admin with Pagination
     */
    public function index(Request $request)
    {
        try {
            
            $tickets = Ticket::with('tenant')->orderBy('created_at', 'desc')->paginate(10);

            $formattedTickets = collect($tickets->items())->map(function($ticket) {
                return [
                    'id' => $ticket->id,
                    'tenant_name' => $ticket->tenant ? $ticket->tenant->name : 'Unknown',
                    'subject' => $ticket->subject,
                    'message' => $ticket->message,
                    'priority' => $ticket->priority,
                    'status' => $ticket->status,
                    'created_at' => $ticket->created_at->format('d M Y, h:i A')
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $formattedTickets,
                'pagination' => [
                    'current_page' => $tickets->currentPage(),
                    'last_page' => $tickets->lastPage(),
                    'total' => $tickets->total()
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to fetch tickets: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Update Ticket Status
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|string|in:Open,Pending,Resolved,Closed'
        ]);

        try {
            $ticket = Ticket::findOrFail($id);
            $ticket->status = $request->status;
            $ticket->save();

            return response()->json(['success' => true, 'message' => 'Ticket status updated successfully!']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }
}
