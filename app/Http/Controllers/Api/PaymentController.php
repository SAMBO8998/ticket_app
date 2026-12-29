<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Registration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        return Payment::with('registration.attendee')
            ->when($user->role->name === 'Organizer', fn ($query) => $query
                ->whereRelation('registration.ticketType.event',
                    'organizer_id', $user->staff?->id))
            ->latest('id')
            ->paginate(10);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'registration_id' => ['required', 'exists:registrations,id'],
            'method' => ['required', 'in:cash,card,bank_transfer'],
            'status' => ['required', 'in:pending,paid,failed'],
        ]);

        $payment = DB::transaction(function () use ($request, $data) {
            // Lock the registration so it cannot be paid twice
            $registration = Registration::lockForUpdate()->findOrFail($data['registration_id']);
            $this->checkOwner($request, $registration);

            abort_if($registration->status !== 'active', 422,
                'Cannot pay for a cancelled registration.');
            abort_if($registration->ticket_price <= 0, 422,
                'A free ticket does not need a payment.');
            abort_if($registration->paymentStatus() === 'paid', 422,
                'This registration is already paid.');

            return $registration->payments()->create($data + [
                'amount' => $registration->ticket_price,
                'paid_at' => $data['status'] === 'paid' ? now() : null,
            ]);
        });

        return response()->json($payment, 201);
    }

    public function show(Request $request, Payment $payment)
    {
        $this->checkOwner($request, $payment->registration);

        return $payment->load('registration.attendee');
    }

    public function update(Request $request, Payment $payment)
    {
        $this->checkOwner($request, $payment->registration);

        $data = $request->validate([
            'method' => ['sometimes', 'in:cash,card,bank_transfer'],
            'status' => ['required', 'in:pending,paid,failed,refunded'],
        ]);

        return DB::transaction(function () use ($payment, $data) {
            $registration = Registration::lockForUpdate()->findOrFail($payment->registration_id);
            $payment->refresh();
            $status = $data['status'];

            abort_if($payment->status === 'refunded', 422,
                'A refunded payment cannot be changed.');
            abort_if($payment->status === 'paid' && ! in_array($status, ['paid', 'refunded']), 422,
                'A paid payment can only be refunded.');
            abort_if($payment->status !== 'paid' && $status === 'refunded', 422,
                'Only a paid payment can be refunded.');

            if ($payment->status !== 'paid' && $status === 'paid') {
                abort_if($registration->status !== 'active'
                    || $registration->paymentStatus() === 'paid', 422,
                    'This registration cannot be paid.');
                $data['paid_at'] = now();
            }

            $payment->update($data);

            return $payment;
        });
    }

    public function destroy(Request $request, Payment $payment)
    {
        $this->checkOwner($request, $payment->registration);

        abort_if(in_array($payment->status, ['paid', 'refunded']), 422,
            'Paid or refunded payments must be kept as records.');

        $payment->delete();

        return response()->noContent();
    }

    private function checkOwner(Request $request, Registration $registration): void
    {
        $user = $request->user();

        abort_if(
            $user->role->name === 'Organizer'
                && $registration->ticketType->event->organizer_id !== $user->staff?->id,
            403,
            'You can only manage your own events.'
        );
    }
}