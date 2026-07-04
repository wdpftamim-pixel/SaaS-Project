<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SaasAdmin;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * SaaS Admin Login API (For Central System Owners)
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required'
        ]);

        $admin = SaasAdmin::where('email', $request->email)->first();

        if (!$admin || !Hash::check($request->password, $admin->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid SaaS Admin credentials'
            ], 401);
        }

        $token = $admin->createToken('saas_admin_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'data' => [
                'token' => $token,
                'tenant_id' => null, // SaaS Admin
                'user' => [
                    'id' => $admin->id,
                    'name' => $admin->name,
                    'email' => $admin->email,
                    'avatar' => $admin->avatar,
                    'roles' => [['name' => 'Super Admin']]
                ]
            ]
        ]);
    }

    /**
     * SaaS Admin Logout API
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Successfully logged out'
        ]);
    }
}
