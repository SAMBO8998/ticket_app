<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Registration;
use App\Models\TicketType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RegistrationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        return Registration::with(['attendee', 'ticketType.event:id,title', 'payments'])
            ->when($user->role->name === 'Organizer', fn ($query) => $query
                ->whereRelation('ticketType.event', 'organizer_id', $user->staff?->id))
            ->latest('id')
            ->paginate(10);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'attendee_id' => ['required', 'exists:attendees,id'],
            'ticket_type_id' => ['required', 'exists:ticket_types,id'],
        ]);

        $registration = DB::transaction(function () use ($request, $data) {
            $ticket = $this->reserve($request, $data['ticket_type_id'], $data['attendee_id']);

            return Registration::create($data + ['ticket_price' => $ticket->price]);
        });

        return response()->json($registration->refresh(), 201);
    }

    public function show(Request $request, Registration $registration)
    {
        $this->checkOwner($request, $registration->ticketType->event);

        return $registration->load(['attendee', 'ticketType.event', 'payments']);
    }

    public function update(Request $request, Registration $registration)
    {
        $this->checkOwner($request, $registration->ticketType->event);

        $data = $request->validate([
            'ticket_type_id' => ['sometimes', 'exists:ticket_types,id'],
            'status' => ['sometimes', 'in:active,cancelled'],
            'attendance_status' => ['sometimes', 'in:not_checked_in,attended,absent'],
        ]);

        return DB::transaction(function () use ($request, $registration, $data) {
            $ticketId = (int) ($data['ticket_type_id'] ?? $registration->ticket_type_id);
            $status = $data['status'] ?? $registration->status;
            $changed = $ticketId !== (int) $registration->ticket_type_id;

            abort_if(
                $changed && $registration->payments()->where('status', 'paid')->exists(),
                422,
                'A paid registration cannot change ticket type.'
            );

            // Check seats again when changing ticket or reactivating
            if ($status === 'active' && ($changed || $registration->status !== 'active')) {
                $ticket = $this->reserve($request, $ticketId,
                    $registration->attendee_id, $registration->id);
            } else {
                $ticket = TicketType::findOrFail($ticketId);
                $this->checkOwner($request, $ticket->event);
            }

            if ($changed) {
                $data['ticket_price'] = $ticket->price;
            }

            $registration->update($data);

            return $registration;
        });
    }

    public function checkIn(Request $request, Registration $registration)
    {
        $this->checkOwner($request, $registration->ticketType->event);
        $registration->checkIn();

        return $registration->withoutRelations();
    }

    public function destroy(Request $request, Registration $registration)
    {
        $this->checkOwner($request, $registration->ticketType->event);

        abort_if(
            $registration->payments()->exists(),
            422,
            'This registration has payments. Cancel it instead.'
        );

        $registration->delete();

        return response()->noContent();
    }

    private function reserve(Request $request, $ticketId, $attendeeId, $ignoreId = null): TicketType
    {
        $ticket = TicketType::findOrFail($ticketId);

        // Lock the event so two people cannot take the last seat together
        $event = Event::lockForUpdate()->findOrFail($ticket->event_id);
        $ticket->refresh();
        $this->checkOwner($request, $event);

        abort_if($event->status !== 'published', 422, 'This event is not open for registration.');

        $taken = $ticket->registrations()
            ->where('status', 'active')
            ->whereKeyNot($ignoreId)
            ->count();

        abort_if($taken >= $ticket->capacity, 422, 'This ticket type is sold out.');

        $duplicate = Registration::where('attendee_id', $attendeeId)
            ->where('status', 'active')
            ->whereKeyNot($ignoreId)
            ->whereRelation('ticketType', 'event_id', $event->id)
            ->exists();

        abort_if($duplicate, 422, 'This attendee is already registered for this event.');

        return $ticket;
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