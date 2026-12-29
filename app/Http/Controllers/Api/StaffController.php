<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Staff;
use Illuminate\Http\Request;

class StaffController extends Controller
{
    public function index()
    {
        return Staff::with('user:id,name,email')->orderBy('id')->paginate(10);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'user_id' => ['required', 'exists:users,id', 'unique:staff,user_id'],
        ] + $this->rules());

        return response()->json(Staff::create($data), 201);
    }

    public function show(Staff $staff)
    {
        return $staff->load('user:id,name,email');
    }

    public function update(Request $request, Staff $staff)
    {
        $staff->update($request->validate($this->rules()));

        return $staff;
    }

    public function destroy(Staff $staff)
    {
        abort_if($staff->events()->exists(), 422,
            'This staff member organizes events and cannot be deleted.');
        abort_if($staff->user->role->name === 'Organizer', 422,
            'An organizer account needs a staff profile.');

        $staff->delete();

        return response()->noContent();
    }

    private function rules(): array
    {
        return [
            'phone' => ['nullable', 'string', 'max:30'],
            'position' => ['required', 'string', 'max:255'],
        ];
    }
}