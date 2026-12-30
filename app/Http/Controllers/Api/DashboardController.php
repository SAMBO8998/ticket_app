<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Payment;
use App\Models\Registration;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        // Organizers only get numbers from their own events
        $organizerId = $user->role->name === 'Organizer' ? $user->staff?->id : null;
        $owned = fn ($query) => $query->when($organizerId,
            fn ($q) => $q->where('organizer_id', $organizerId));

        $data = ['stats' => [], 'events' => []];

        if ($user->hasPermission('event.view')) {
            $data['stats']['events'] = $owned(Event::query())->count();

            $data['events'] = $owned(Event::query())
                ->with(['venue:id,name', 'ticketTypes' => fn ($q) => $q->withCount([
                    'registrations as sold' => fn ($r) => $r->where('status', 'active'),
                ])])
                ->where('status', 'published')
                ->where('ends_at', '>=', now())
                ->orderBy('starts_at')
                ->limit(5)
                ->get()
                ->map(fn ($event) => [
                    'id' => $event->id,
                    'title' => $event->title,
                    'venue' => $event->venue->name,
                    'starts_at' => $event->starts_at,
                    'sold' => (int) $event->ticketTypes->sum('sold'),
                    'capacity' => (int) $event->ticketTypes->sum('capacity'),
                ]);
        }

        if ($user->hasPermission('registration.view')) {
            $active = Registration::where('status', 'active')
                ->whereHas('ticketType.event', $owned);

            $data['stats']['registrations'] = (clone $active)->count();
            $data['stats']['checked_in'] = $active->where('attendance_status', 'attended')->count();
        }

        if ($user->hasPermission('payment.view')) {
            $data['stats']['revenue'] = (float) Payment::where('status', 'paid')
                ->whereHas('registration.ticketType.event', $owned)
                ->sum('amount');
        }

        return $data;
    }
}