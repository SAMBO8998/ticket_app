<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Venue;
use Illuminate\Http\Request;

class VenueController extends Controller
{
    public function index()
    {
        return Venue::orderBy('name')->paginate(10);
    }

    public function store(Request $request)
    {
        $venue = Venue::create($this->validated($request));

        return response()->json($venue, 201);
    }

    public function show(Venue $venue)
    {
        return $venue;
    }

    public function update(Request $request, Venue $venue)
    {
        $data = $this->validated($request);

        $needed = $venue->events->max(fn ($event) => $event->totalTicketCapacity()) ?? 0;

        abort_if(
            $data['capacity'] < $needed,
            422,
            "Capacity cannot be lower than {$needed} tickets already set up."
        );

        $venue->update($data);

        return $venue;
    }

    public function destroy(Venue $venue)
    {
        abort_if(
            $venue->events()->exists(),
            422,
            'This venue has events and cannot be deleted.'
        );

        $venue->delete();

        return response()->noContent();
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:255'],
            'capacity' => ['required', 'integer', 'min:1', 'max:1000000'],
        ]);
    }
}