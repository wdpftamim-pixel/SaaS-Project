<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Tenant User Login API (For Shop Owners / Staff)
     */
    public function login(Request $request)
    {
        // 1. Request validation
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // 2. Credential check from tenant database
        if (!Auth::attempt($request->only('email', 'password'))) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid email or password.',
            ], 401);
        }

        // 3. Find user
        $user = User::where('email', $request->email)->firstOrFail();
      
        $roles = $user->roles()->select('name')->get();

        if ($roles->isEmpty()) {
            $roles = [['name' => 'Cashier']];
        }

        // 4. Sanctum token generation
        $token = $user->createToken('tenant_auth_token')->plainTextToken;

        // 5. Sending response (Matching Login.tsx expectations)
        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data' => [
                'token' => $token,
                'tenant_id' => tenant('id'), // Which store login
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'roles' => $roles,
                ]
            ]
        ]);
    }

    /**
     * Tenant User Logout API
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
