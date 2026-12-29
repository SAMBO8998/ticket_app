<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $resources = ['user', 'role', 'staff', 'venue', 'event',
            'ticket_type', 'attendee', 'registration', 'payment'];

        $all = ['registration.checkin'];

        foreach ($resources as $resource) {
            foreach (['view', 'create', 'update', 'delete'] as $action) {
                $all[] = "{$resource}.{$action}";
            }
        }

        foreach ($all as $name) {
            Permission::firstOrCreate(['name' => $name]);
        }

        $roles = [
            'Admin' => $all,
            'Organizer' => [
                'venue.view',
                'event.view', 'event.create', 'event.update', 'event.delete',
                'ticket_type.view', 'ticket_type.create', 'ticket_type.update', 'ticket_type.delete',
                'attendee.view', 'attendee.create', 'attendee.update',
                'registration.view', 'registration.create', 'registration.update',
                'registration.delete', 'registration.checkin',
                'payment.view', 'payment.create', 'payment.update',
            ],
            'Check-in Staff' => [
                'event.view', 'ticket_type.view', 'attendee.view',
                'registration.view', 'registration.checkin',
            ],
        ];

        foreach ($roles as $roleName => $permissionNames) {
            $role = Role::firstOrCreate(['name' => $roleName]);

            $role->permissions()->sync(
                Permission::whereIn('name', $permissionNames)->pluck('id')
            );
        }
    }
}