<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class ProfileController extends Controller
{
    public function update(Request $request)
    {
        $admin = $request->user();

        $request->validate([
            'name' => 'required|string|max:255',
            'avatar' => 'nullable|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $admin->name = $request->name;

        //  Avatar Upload Logic
        if ($request->hasFile('avatar')) {
            if ($admin->avatar && File::exists(public_path($admin->avatar))) {
                File::delete(public_path($admin->avatar));
            }

            $file = $request->file('avatar');
            $filename = time() . '_saas_' . $file->getClientOriginalName();
            $file->move(public_path('uploads/avatars'), $filename);

            $admin->avatar = '/uploads/avatars/' . $filename;
        }

        $admin->save();

        return response()->json([
            'success' => true,
            'message' => 'SaaS Admin profile updated successfully',
            'user' => [
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
                'avatar' => $admin->avatar,
                'roles' => [['name' => 'Super Admin']]
            ]
        ]);
    }
}
