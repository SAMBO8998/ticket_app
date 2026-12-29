<?php

namespace Database\Seeders;

use App\Models\Attendee;
use App\Models\Event;
use App\Models\Registration;
use App\Models\Role;
use App\Models\User;
use App\Models\Venue;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RolePermissionSeeder::class);

        $admin = $this->makeStaff('Admin User', 'admin@example.com', 'Admin');
        $org1 = $this->makeStaff('Organizer One', 'organizer1@example.com', 'Organizer');
        $org2 = $this->makeStaff('Organizer Two', 'organizer2@example.com', 'Organizer');
        $this->makeStaff('Checkin Staff', 'checkin@example.com', 'Check-in Staff');

        $venue = Venue::create([
            'name' => 'Koh Pich Hall',
            'address' => 'Phnom Penh',
            'capacity' => 500,
        ]);

        $tech = Event::create([
            'venue_id' => $venue->id,
            'organizer_id' => $org1->id,
            'title' => 'Tech Conference 2027',
            'starts_at' => '2027-02-10 08:00',
            'ends_at' => '2027-02-10 17:00',
            'status' => 'published',
        ]);

        $music = Event::create([
            'venue_id' => $venue->id,
            'organizer_id' => $org2->id,
            'title' => 'Music Night',
            'starts_at' => '2027-03-05 18:00',
            'ends_at' => '2027-03-05 22:00',
            'status' => 'published',
        ]);

        // Edge case: VIP has only 1 seat, so it becomes sold out
        $vip = $tech->ticketTypes()->create(['name' => 'VIP', 'price' => 50, 'capacity' => 1]);
        $standard = $tech->ticketTypes()->create(['name' => 'Standard', 'price' => 10, 'capacity' => 100]);
        $music->ticketTypes()->create(['name' => 'Standard', 'price' => 15, 'capacity' => 200]);

        $rows = [
            ['Dara', 'dara@example.com', $vip, 'active', 'paid'],
            ['Sophea', 'sophea@example.com', $standard, 'active', 'pending'],
            ['Vanna', 'vanna@example.com', $standard, 'cancelled', 'refunded'],
        ];

        foreach ($rows as [$name, $email, $ticket, $status, $payment]) {
            $attendee = Attendee::create(['name' => $name, 'email' => $email]);

            $registration = Registration::create([
                'attendee_id' => $attendee->id,
                'ticket_type_id' => $ticket->id,
                'ticket_price' => $ticket->price,
                'status' => $status,
            ]);

            $registration->payments()->create([
                'amount' => $ticket->price,
                'method' => 'cash',
                'status' => $payment,
                'paid_at' => $payment === 'pending' ? null : now(),
            ]);
        }
    }

    private function makeStaff(string $name, string $email, string $roleName)
    {
        $user = User::create([
            'role_id' => Role::where('name', $roleName)->value('id'),
            'name' => $name,
            'email' => $email,
            'password' => 'password',
        ]);

        return $user->staff()->create(['position' => $roleName]);
    }
}