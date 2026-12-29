<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\TicketType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class TicketTypeController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        return TicketType::with('event:id,title')
            ->when($user->role->name === 'Organizer', fn ($query) => $query
                ->whereRelation('event', 'organizer_id', $user->staff?->id))
            ->orderBy('event_id')
            ->paginate(10);
    }

    public function store(Request $request)
    {
        return response()->json($this->save($request, new TicketType), 201);
    }

    public function show(Request $request, TicketType $ticketType)
    {
        $this->checkOwner($request, $ticketType->event);

        return $ticketType->load('event:id,title');
    }

    public function update(Request $request, TicketType $ticketType)
    {
        $this->checkOwner($request, $ticketType->event);

        return $this->save($request, $ticketType);
    }

    public function destroy(Request $request, TicketType $ticketType)
    {
        $this->checkOwner($request, $ticketType->event);

        abort_if(
            $ticketType->registrations()->exists(),
            422,
            'This ticket type has registrations and cannot be deleted.'
        );

        $ticketType->delete();

        return response()->noContent();
    }

    private function save(Request $request, TicketType $ticketType): TicketType
    {
        $eventId = $ticketType->event_id ?? $request->integer('event_id');

        $data = $request->validate([
            'event_id' => [$ticketType->exists ? 'prohibited' : 'required', 'exists:events,id'],
            'name' => ['required', 'string', 'max:255',
                Rule::unique('ticket_types')->where('event_id', $eventId)->ignore($ticketType->id)],
            'price' => ['required', 'numeric', 'min:0', 'max:99999999'],
            'capacity' => ['required', 'integer', 'min:1'],
        ]);

        return DB::transaction(function () use ($request, $ticketType, $data, $eventId) {
            // Lock the event so two requests cannot pass the check together
            $event = Event::lockForUpdate()->findOrFail($eventId);
            $this->checkOwner($request, $event);

            $others = $event->ticketTypes()->whereKeyNot($ticketType->id)->sum('capacity');

            abort_if(
                $others + $data['capacity'] > $event->venue->capacity,
                422,
                'Total ticket capacity is larger than the venue capacity.'
            );

            $sold = $ticketType->exists
                ? $ticketType->registrations()->where('status', 'active')->count()
                : 0;

            abort_if(
                $data['capacity'] < $sold,
                422,
                "Capacity cannot be lower than {$sold} active registrations."
            );

            $ticketType->fill($data)->save();

            return $ticketType;
        });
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
}