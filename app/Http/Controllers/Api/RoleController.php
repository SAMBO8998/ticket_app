<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RoleController extends Controller
{
    private const BUILT_IN = ['Admin', 'Organizer', 'Check-in Staff'];

    public function index()
    {
        return Role::with('permissions:id,name')->withCount('users')->orderBy('id')->get();
    }

    public function permissions()
    {
        return Permission::orderBy('name')->get(['id', 'name']);
    }

    public function store(Request $request)
    {
        return response()->json($this->save($request, new Role), 201);
    }

    public function show(Role $role)
    {
        return $role->load('permissions:id,name');
    }

    public function update(Request $request, Role $role)
    {
        abort_if($role->name === 'Admin', 422, 'The Admin role cannot be changed.');

        return $this->save($request, $role);
    }

    public function destroy(Role $role)
    {
        abort_if(in_array($role->name, self::BUILT_IN), 422,
            'Built-in roles cannot be deleted.');
        abort_if($role->users()->exists(), 422,
            'This role still has users.');

        $role->delete();

        return response()->noContent();
    }

    private function save(Request $request, Role $role): Role
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255',
                Rule::unique('roles')->ignore($role->id)],
            'permissions' => ['present', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        // The code finds built-in roles by name, so they keep their names
        abort_if(
            in_array($role->name, self::BUILT_IN) && $data['name'] !== $role->name,
            422,
            'Built-in roles cannot be renamed.'
        );

        $role->fill(['name' => $data['name']])->save();
        $role->permissions()->sync(
            Permission::whereIn('name', $data['permissions'])->pluck('id')
        );

        return $role->load('permissions:id,name');
    }
}