<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PlanController extends Controller
{
    /**
     * Get all active and inactive plans for SaaS Admin
     */
    public function index()
    {
        try {
            $plans = Plan::orderBy('created_at', 'desc')->get();

            return response()->json([
                'success' => true,
                'data' => $plans
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch plans: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Create a new Subscription Plan
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100|unique:plans,name',
            'price' => 'required|numeric|min:0',
            'max_products' => 'required|integer',
            'max_users' => 'required|integer',
            'max_branches' => 'required|integer',
            'can_use_api' => 'boolean',
            'is_active' => 'boolean',
        ]);

        try {

            $validated['slug'] = Str::slug($validated['name']);

            $validated['can_use_api'] = $request->has('can_use_api') ? $request->can_use_api : false;
            $validated['is_active'] = $request->has('is_active') ? $request->is_active : true;

            $plan = Plan::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Plan created successfully!',
                'data' => $plan
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create plan: ' . $e->getMessage()
            ], 500);
        }
    }
    /**
     * Update an existing Subscription Plan
     */
    public function update(Request $request, $id)
    {
        $plan = Plan::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:100|unique:plans,name,' . $id,
            'price' => 'required|numeric|min:0',
            'max_products' => 'required|integer',
            'max_users' => 'required|integer',
            'max_branches' => 'required|integer',
            'can_use_api' => 'boolean',
            'is_active' => 'boolean',
        ]);

        try {
            $validated['can_use_api'] = $request->has('can_use_api') ? $request->can_use_api : $plan->can_use_api;
            $validated['is_active'] = $request->has('is_active') ? $request->is_active : $plan->is_active;

            $plan->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Plan updated successfully!'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Delete a Subscription Plan
     */
    public function destroy($id)
    {
        try {
            $plan = Plan::findOrFail($id);
            $plan->delete();
            return response()->json(['success' => true, 'message' => 'Plan deleted successfully!']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
    /**
     * Quick Toggle for Plan Features (Feature Toggles Module)
     */
    public function toggleFeature(Request $request, $id)
    {
        $request->validate([
            'feature' => 'required|string|in:can_use_api,can_export,is_active',
            'status' => 'required|boolean'
        ]);

        try {
            $plan = Plan::findOrFail($id);

            $plan->{$request->feature} = $request->status ? 1 : 0;
            $plan->save();

            return response()->json([
                'success' => true,
                'message' => 'Feature status updated successfully!'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
