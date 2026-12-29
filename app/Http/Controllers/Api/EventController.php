<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Venue;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        return Event::with(['venue', 'organizer.user:id,name'])
            ->when($user->role->name === 'Organizer',
                fn ($query) => $query->where('organizer_id', $user->staff?->id))
            ->orderBy('starts_at')
            ->paginate(10);
    }

    public function store(Request $request)
    {
        $event = Event::create($this->validated($request));

        return response()->json($event, 201);
    }

    public function show(Request $request, Event $event)
    {
        $this->checkOwner($request, $event);

        return $event->load(['venue', 'organizer.user:id,name', 'ticketTypes']);
    }

    public function update(Request $request, Event $event)
    {
        $this->checkOwner($request, $event);

        $event->update($this->validated($request, $event));

        return $event;
    }

    public function destroy(Request $request, Event $event)
    {
        $this->checkOwner($request, $event);

        abort_if(
            $event->ticketTypes()->exists(),
            422,
            'This event has ticket types and cannot be deleted.'
        );

        $event->delete();

        return response()->noContent();
    }

    private function checkOwner(Request $request, Event $event): void
    {
        $user = $request->user();

        abort_if(
            $user->role->name === 'Organizer' && $event->organizer_id !== $user->staff?->id,
            403,
            'You can only manage your own events.'
        );
    }

    private function validated(Request $request, ?Event $event = null): array
    {
        $data = $request->validate([
            'venue_id' => ['required', 'integer', 'exists:venues,id'],
            'organizer_id' => ['sometimes', 'integer', 'exists:staff,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'status' => ['required', 'in:draft,published,cancelled'],
        ]);

        $user = $request->user();

        // Organizers always own the events they save
        if ($user->role->name === 'Organizer') {
            $data['organizer_id'] = $user->staff->id;
        } elseif (! $event) {
            $data['organizer_id'] ??= $user->staff->id;
        }

        $venue = Venue::findOrFail($data['venue_id']);

        abort_if(
            $event && $event->totalTicketCapacity() > $venue->capacity,
            422,
            'This venue is too small for the tickets already set up.'
        );

        return $data;
    }
}