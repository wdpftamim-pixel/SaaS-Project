<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Branch;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Support\Facades\Hash;

class UserRoleController extends Controller
{
    // ==========================================
    // 1. ROLES & PERMISSIONS MANAGEMENT
    // ==========================================
    public function getRoles()
    {
        $roles = Role::with('permissions')->get();
        $permissions = Permission::all()->groupBy(function($data) {
            // Permission  sales.create -> sales)
            return explode('.', $data->name)[0];
        });

        return response()->json([
            'success' => true,
            'roles' => $roles,
            'permissions' => $permissions
        ]);
    }

    public function updateRolePermissions(Request $request, $id)
    {
        $request->validate([
            'permissions' => 'array'
        ]);

        $role = Role::findOrFail($id);

        // Super Admin
        if ($role->name === 'Super Admin') {
            return response()->json(['success' => false, 'message' => 'Super Admin permissions cannot be changed.'], 403);
        }

        $role->syncPermissions($request->permissions);

        return response()->json(['success' => true, 'message' => 'Role permissions updated successfully!']);
    }


    // 2. USER / STAFF MANAGEMENT
    public function getUsers()
    {

        $users = User::with(['branch', 'roles'])->orderBy('created_at', 'desc')->get();
        $branches = Branch::where('is_active', 1)->get();
        $roles = Role::all();

        return response()->json([
            'success' => true,
            'users' => $users,
            'branches' => $branches,
            'roles' => $roles
        ]);
    }

    public function storeUser(Request $request)
    {
        $request->validate([
            'name' => 'required|string|min:2|max:100',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:8|confirmed',
            'role' => 'required|exists:roles,name',
            'phone' => 'nullable|string|min:10|max:15',
            'branch_id' => 'required|exists:branches,id',
            'avatar' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048'
        ]);

        //  AVATAR UPLOAD
        $avatarPath = null;
        if ($request->hasFile('avatar')) {
            $file = $request->file('avatar');
            $filename = time() . '_' . preg_replace('/\s+/', '_', $file->getClientOriginalName());
            $file->move(public_path('uploads/avatars'), $filename);
            $avatarPath = '/uploads/avatars/' . $filename;
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'password' => \Illuminate\Support\Facades\Hash::make($request->password),
            'branch_id' => $request->branch_id,
            'is_active' => $request->is_active ?? 1,
            'avatar' => $avatarPath,
        ]);

        $user->assignRole($request->role);

        return response()->json(['success' => true, 'message' => 'User created successfully!']);
    }

    public function updateUser(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'name' => 'required|string|min:2|max:100',
            'email' => 'required|email|unique:users,email,'.$id,
            'role' => 'required|exists:roles,name',
            'phone' => 'nullable|string|min:10|max:15',
            'branch_id' => 'required|exists:branches,id',
            'avatar' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048'
        ]);


        if ($request->hasFile('avatar')) {
            $file = $request->file('avatar');
            $filename = time() . '_' . preg_replace('/\s+/', '_', $file->getClientOriginalName());
            $file->move(public_path('uploads/avatars'), $filename);
            $user->avatar = '/uploads/avatars/' . $filename;
        }

        $user->name = $request->name;
        $user->email = $request->email;
        $user->phone = $request->phone;
        $user->branch_id = $request->branch_id;
        $user->is_active = $request->is_active ?? 1;

        if ($request->filled('password')) {
            $request->validate(['password' => 'required|min:8|confirmed']);
            $user->password = \Illuminate\Support\Facades\Hash::make($request->password);
        }

        $user->save();
        $user->syncRoles([$request->role]);

        return response()->json(['success' => true, 'message' => 'User updated successfully!']);
    }
}
