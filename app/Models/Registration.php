<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Registration extends Model
{
    protected $fillable = [
        'attendee_id',
        'ticket_type_id',
        'registration_date',
        'ticket_price',
        'status',
        'attendance_status',
    ];

    protected function casts(): array
    {
        return [
            'registration_date' => 'datetime',
            'ticket_price' => 'decimal:2',
        ];
    }

    public function attendee(): BelongsTo
    {
        return $this->belongsTo(Attendee::class);
    }

    public function ticketType(): BelongsTo
    {
        return $this->belongsTo(TicketType::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function cancel(): void
    {
        $this->update(['status' => 'cancelled']);
    }

    public function checkIn(): void
    {
        abort_if($this->status !== 'active', 422, 'This registration is cancelled.');

        $this->update(['attendance_status' => 'attended']);
    }

    public function paymentStatus(): string
    {
        if ($this->payments()->where('status', 'paid')->exists()) {
            return 'paid';
        }

        return $this->payments()->latest('id')->value('status') ?? 'unpaid';
    }
}