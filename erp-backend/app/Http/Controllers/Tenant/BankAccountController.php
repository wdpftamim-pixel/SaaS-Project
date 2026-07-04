<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Setting;

class BankAccountController extends Controller
{
    public function index()
    {
        // Settings 
        $banks = Setting::where('group', 'banks')->get()->map(function($setting) {
            $data = json_decode($setting->value, true);
            $data['id'] = $setting->id;
            return $data;
        });
        return response()->json(['success' => true, 'data' => $banks]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'bank_name' => 'required|string',
            'account_name' => 'required|string',
            'account_number' => 'required|string'
        ]);

        $key = 'bank_' . uniqid();
        Setting::create([
            'key' => $key,
            'value' => json_encode($request->all()),
            'group' => 'banks',
            'type' => 'json'
        ]);

        return response()->json(['success' => true, 'message' => 'Bank Account added successfully!']);
    }

    public function update(Request $request, $id)
    {
        $setting = Setting::findOrFail($id);
        $setting->update([
            'value' => json_encode($request->except(['id']))
        ]);

        return response()->json(['success' => true, 'message' => 'Bank Account updated successfully!']);
    }

    public function destroy($id)
    {
        Setting::findOrFail($id)->delete();
        return response()->json(['success' => true, 'message' => 'Bank Account deleted successfully!']);
    }
}
