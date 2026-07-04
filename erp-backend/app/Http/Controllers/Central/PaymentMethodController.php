<?php

namespace App\Http\Controllers\Central;

use App\Http\Controllers\Controller;
use App\Models\PaymentMethod;
use Illuminate\Http\Request;

class PaymentMethodController extends Controller
{
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => PaymentMethod::all()
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'details' => 'required|string'
        ]);

        PaymentMethod::create($request->all());

        return response()->json(['success' => true, 'message' => 'Account added successfully!']);
    }

    public function destroy($id)
    {
        PaymentMethod::destroy($id);
        return response()->json(['success' => true, 'message' => 'Account removed!']);
    }
}
