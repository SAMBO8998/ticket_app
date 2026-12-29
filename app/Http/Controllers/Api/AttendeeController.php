<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendee;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AttendeeController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->string('search')->toString();

        return Attendee::query()
            ->when($search, fn ($query) => $query->where(fn ($q) => $q
                ->where('name', 'ilike', "%{$search}%")
                ->orWhere('email', 'ilike', "%{$search}%")))
            ->orderBy('name')
            ->paginate(10);
    }

    public function store(Request $request)
    {
        return response()->json(Attendee::create($this->validated($request)), 201);
    }

    public function show(Attendee $attendee)
    {
        return $attendee;
    }

    public function update(Request $request, Attendee $attendee)
    {
        $user = $request->user();

        // Organizers cannot edit attendees who also joined other organizers' events
        abort_if(
            $user->role->name === 'Organizer' && $attendee->registrations()
                ->whereHas('ticketType.event',
                    fn ($q) => $q->where('organizer_id', '!=', $user->staff?->id))
                ->exists(),
            403,
            'This attendee also belongs to another organizer.'
        );

        $attendee->update($this->validated($request, $attendee));

        return $attendee;
    }

    public function destroy(Attendee $attendee)
    {
        abort_if(
            $attendee->registrations()->exists(),
            422,
            'This attendee has registrations and cannot be deleted.'
        );

        $attendee->delete();

        return response()->noContent();
    }

    private function validated(Request $request, ?Attendee $attendee = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255',
                Rule::unique('attendees')->ignore($attendee?->id)],
            'phone' => ['nullable', 'string', 'max:30'],
        ]);
    }
}