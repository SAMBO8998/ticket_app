<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index()
    {
        return User::with(['role:id,name', 'staff'])->orderBy('name')->paginate(10);
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);

        $user = DB::transaction(function () use ($request, $data) {
            $user = User::create($data);

            // Every account belongs to a staff member
            $user->staff()->create($request->validate([
                'phone' => ['nullable', 'string', 'max:30'],
                'position' => ['required', 'string', 'max:255'],
            ]));

            return $user;
        });

        return response()->json($user->load(['role:id,name', 'staff']), 201);
    }

    public function show(User $user)
    {
        return $user->load(['role:id,name', 'staff']);
    }

    public function update(Request $request, User $user)
    {
        $data = $this->validated($request, $user);

        abort_if(
            $user->is($request->user()) && (int) $data['role_id'] !== (int) $user->role_id,
            422,
            'You cannot change your own role.'
        );

        $user->update($data);

        // A new password logs the user out everywhere
        if (isset($data['password'])) {
            $user->tokens()->delete();
        }

        return $user->load(['role:id,name', 'staff']);
    }

    public function destroy(Request $request, User $user)
    {
        abort_if($user->is($request->user()), 422, 'You cannot delete your own account.');
        abort_if($user->staff?->events()->exists(), 422,
            'This user organizes events and cannot be deleted.');

        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            $user->staff()->delete();
            $user->delete();
        });

        return response()->noContent();
    }

    private function validated(Request $request, ?User $user = null): array
    {
        $data = $request->validate([
            'role_id' => ['required', 'integer', 'exists:roles,id'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255',
                Rule::unique('users')->ignore($user?->id)],
            'password' => [$user ? 'nullable' : 'required', 'string', 'min:8'],
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        }

        return $data;
    }
}