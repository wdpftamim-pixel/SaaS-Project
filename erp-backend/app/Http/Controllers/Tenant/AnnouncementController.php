<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    /**
     * Fetch active announcements for the Tenant Dashboard
     */
    public function index()
    {
        try {
            $announcements = Announcement::orderBy('created_at', 'desc')
                                       ->take(3)
                                       ->get()
                                       ->map(function($announcement) {
                                            return [
                                                'id' => $announcement->id,
                                                'title' => $announcement->title,
                                                'message' => $announcement->message,
                                                'date' => $announcement->created_at->format('d M, Y')
                                            ];
                                       });

            return response()->json([
                'success' => true,
                'data' => $announcements
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
